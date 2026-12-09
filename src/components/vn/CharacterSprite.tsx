import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getAssetUrl } from '../../engine/assetUrls';
import { CharacterId } from '../../types/game';

interface CharacterSpriteProps {
  char: CharacterId;
  position: 'left' | 'center' | 'right';
  active?: boolean;
}

const CHAR_LABELS: Record<CharacterId, string> = {
  protagonist: '主角',
  producer_chen: '老陈',
  vp_zhao: '赵副总',
  diva_su: '苏晚',
  rival_kris: 'Kris',
};

// Module-level cache of chroma-keyed transparent PNG data URLs
const transparentCache = new Map<string, string>();

/**
 * Flood-fills from the four edges/borders of the sprite image to remove
 * uniform near-white background pixels cleanly without touching interior eyes/shirts.
 */
function chromaKeyWhiteBackground(img: HTMLImageElement): string {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return img.src;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  const isBgWhite = (idx: number) => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
    return r >= 228 && g >= 228 && b >= 228 && maxDiff <= 24;
  };

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    const pos = y * w + x;
    if (visited[pos]) return;
    const idx = pos * 4;
    if (!isBgWhite(idx)) return;
    visited[pos] = 1;
    queue[tail++] = pos;
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const idx = pos * 4;
    data[idx + 3] = 0;

    const x = pos % w;
    const y = (pos - x) / w;

    if (x > 0) enqueue(x - 1, y);
    if (x < w - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < h - 1) enqueue(x, y + 1);
  }

  // Soft 1px feathering around removed background edge pixels
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const pos = y * w + x;
      if (visited[pos]) continue;
      const touchesBg =
        visited[pos - 1] ||
        visited[pos + 1] ||
        visited[pos - w] ||
        visited[pos + w];
      if (touchesBg) {
        const idx = pos * 4;
        const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
        if (brightness > 205) {
          data[idx + 3] = Math.min(data[idx + 3], 110);
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export const CharacterSprite: React.FC<CharacterSpriteProps> = ({
  char,
  position,
  active = true,
}) => {
  const srcPath = getAssetUrl(`./assets/chars/${char}.jpg`);
  const [cutoutSrc, setCutoutSrc] = useState<string | null>(
    transparentCache.get(srcPath) ?? null,
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const cached = transparentCache.get(srcPath);
    if (cached) {
      setCutoutSrc(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    if (!srcPath.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (cancelled) return;
      try {
        const processed = chromaKeyWhiteBackground(img);
        transparentCache.set(srcPath, processed);
        setCutoutSrc(processed);
      } catch {
        setCutoutSrc(srcPath);
      }
    };
    img.onerror = () => {
      if (!cancelled) setFailed(true);
    };
    img.src = srcPath;

    return () => {
      cancelled = true;
    };
  }, [srcPath]);

  const positionClass =
    position === 'left'
      ? 'left-[4%] sm:left-[8%]'
      : position === 'right'
        ? 'right-[4%] sm:right-[8%]'
        : 'left-1/2 -translate-x-1/2';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{
        opacity: active ? 1 : 0.72,
        y: [0, -3, 0],
        scale: active ? 1.03 : 0.96,
      }}
      transition={{
        opacity: { duration: 0.25 },
        scale: { duration: 0.25 },
        y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
      }}
      className={`pointer-events-none absolute bottom-0 ${positionClass} flex h-[76%] w-[44%] max-w-[360px] items-end justify-center select-none ${
        active ? 'z-10' : 'z-0'
      }`}
      style={{
        filter: active
          ? 'drop-shadow(0 10px 24px rgba(0,0,0,0.65))'
          : 'brightness(0.55) drop-shadow(0 8px 18px rgba(0,0,0,0.5))',
      }}
    >
      {failed ? (
        <div className="mb-14 flex h-56 w-40 flex-col items-center justify-center rounded-t-3xl border border-amber-400/40 bg-zinc-900/80 text-xs text-amber-200">
          <span className="text-3xl mb-2">🎭</span>
          <span>{CHAR_LABELS[char]}</span>
        </div>
      ) : (
        <img
          src={cutoutSrc ?? srcPath}
          alt={CHAR_LABELS[char]}
          className="max-h-full w-auto object-contain object-bottom"
        />
      )}
    </motion.div>
  );
};
