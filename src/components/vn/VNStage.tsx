import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Clock, Flame, Lock, Play, Sparkles } from 'lucide-react';
import { audioEngine } from '../../engine/audioSynth';
import { getAssetUrl } from '../../engine/assetUrls';
import { GameRunState, StoryNode } from '../../types/game';
import { CharacterSprite } from './CharacterSprite';

interface VNStageProps {
  node: StoryNode;
  runState: GameRunState;
  onAdvance: () => void;
  onChoose: (index: number) => void;
}

export const VNStage: React.FC<VNStageProps> = ({
  node,
  runState,
  onAdvance,
  onChoose,
}) => {
  const [visibleChars, setVisibleChars] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(
    node.timerSeconds ?? null,
  );

  const fullText = node.text;
  const isTypingDone = visibleChars >= fullText.length;
  const hasChoices = Boolean(node.choices && node.choices.length > 0);

  // Reset typewriter and timer when node changes
  useEffect(() => {
    setVisibleChars(0);
    setSecondsLeft(node.timerSeconds ?? null);
  }, [node.id, node.timerSeconds]);

  // Typewriter effect
  useEffect(() => {
    if (visibleChars >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setVisibleChars((c) => Math.min(fullText.length, c + 2));
    }, 20);
    return () => window.clearTimeout(timer);
  }, [visibleChars, fullText]);

  // Auto-play advance (when no choices)
  useEffect(() => {
    if (!autoPlay || !isTypingDone || hasChoices) return;
    const t = window.setTimeout(() => {
      onAdvance();
    }, 1800);
    return () => window.clearTimeout(t);
  }, [autoPlay, isTypingDone, hasChoices, onAdvance]);

  // Burning-incense / Stage Countdown Timer
  useEffect(() => {
    if (!node.timerSeconds || !isTypingDone || !hasChoices) return;
    if (secondsLeft === null) return;

    if (secondsLeft <= 0) {
      const timeoutIdx =
        node.timeoutChoiceIndex ?? (node.choices?.length ?? 1) - 1;
      onChoose(timeoutIdx);
      return;
    }

    const interval = window.setInterval(() => {
      audioEngine.playTick();
      setSecondsLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    node.timerSeconds,
    node.timeoutChoiceIndex,
    node.choices,
    isTypingDone,
    hasChoices,
    secondsLeft,
    onChoose,
  ]);

  // Space / Enter shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if (hasChoices && isTypingDone) return;
        e.preventDefault();
        if (!isTypingDone) {
          setVisibleChars(fullText.length);
        } else {
          onAdvance();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [hasChoices, isTypingDone, fullText.length, onAdvance]);

  const handleStageClick = () => {
    if (!isTypingDone) {
      setVisibleChars(fullText.length);
      return;
    }
    if (!hasChoices) {
      audioEngine.playClick();
      onAdvance();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 py-4 sm:px-5">
      {/* 16:9 Visual Novel Frame */}
      <div
        onClick={handleStageClick}
        className="relative aspect-[16/10] min-h-[430px] w-full cursor-pointer overflow-hidden rounded-2xl border border-amber-500/25 bg-zinc-900 shadow-[0_20px_60px_rgba(0,0,0,0.75)] sm:min-h-0 sm:aspect-[16/9]"
      >
        {/* Background Layer with Smooth Crossfade */}
        <AnimatePresence mode="wait">
          <motion.img
            key={node.bg}
            src={getAssetUrl(`./assets/bg/${node.bg}.jpg`)}
            alt={node.bg}
            initial={{ opacity: 0.35, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>

        {/* Subtle Vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/15 to-zinc-950/40" />

        {/* Chapter Milestone Badge */}
        <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-2 rounded-full border border-white/15 bg-zinc-950/65 px-3 py-1 text-[11px] text-zinc-200 backdrop-blur-md">
          <Sparkles className="h-3 w-3 text-amber-400" />
          <span>{node.treeTitle}</span>
        </div>

        {/* Auto Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setAutoPlay((v) => !v);
          }}
          className={`absolute top-3 right-3 z-20 flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md transition ${
            autoPlay
              ? 'border-amber-400 bg-amber-500/25 text-amber-200'
              : 'border-white/15 bg-zinc-950/65 text-zinc-300 hover:text-white'
          }`}
        >
          <Play className="h-3 w-3" />
          <span>{autoPlay ? '自动播放中' : '自动'}</span>
        </button>

        {/* Right-Side Burning Incense / Stage Countdown Bar */}
        {node.timerSeconds && secondsLeft !== null && isTypingDone && (
          <div className="pointer-events-none absolute top-14 right-4 z-30 flex flex-col items-center gap-1.5 rounded-xl border border-rose-500/50 bg-zinc-950/85 px-2.5 py-3 backdrop-blur-md">
            <Flame className="h-4 w-4 text-rose-400 animate-bounce" />
            <div className="relative h-24 w-2 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="absolute bottom-0 w-full rounded-full bg-gradient-to-t from-rose-600 to-amber-400 transition-all duration-1000"
                style={{
                  height: `${Math.max(
                    0,
                    (secondsLeft / node.timerSeconds) * 100,
                  )}%`,
                }}
              />
            </div>
            <span className="flex items-center gap-0.5 text-xs font-bold tabular-nums text-rose-300">
              <Clock className="h-3 w-3" />
              {secondsLeft}s
            </span>
          </div>
        )}

        {/* Character Standing Sprites */}
        {node.portraits?.map((slot) => (
          <CharacterSprite
            key={`${slot.char}-${slot.position}`}
            char={slot.char}
            position={slot.position}
            active={slot.active}
          />
        ))}

        {/* Choice Overlay (《盛世天下》-style dramatic options) */}
        {hasChoices && isTypingDone && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-0 top-12 bottom-[36%] z-30 flex flex-col items-center justify-center gap-2.5 px-4 sm:px-12"
          >
            {node.choices!.map((choice, idx) => {
              const unlocked = choice.condition
                ? choice.condition(runState)
                : true;
              return (
                <motion.button
                  key={idx}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  disabled={!unlocked}
                  onClick={() => {
                    audioEngine.playClick();
                    onChoose(idx);
                  }}
                  className={`w-full max-w-xl rounded-xl border px-4 py-3 text-left backdrop-blur-md transition ${
                    unlocked
                      ? 'border-amber-400/50 bg-zinc-950/90 text-zinc-100 shadow-lg hover:border-amber-300 hover:bg-amber-950/70'
                      : 'cursor-not-allowed border-zinc-700/70 bg-zinc-950/75 text-zinc-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold sm:text-base">
                      {unlocked ? `▸ ${choice.label}` : choice.label}
                    </span>
                    {!unlocked && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-rose-300">
                        <Lock className="h-3 w-3" />
                        未解锁
                      </span>
                    )}
                  </div>
                  {(choice.sublabel || (!unlocked && choice.lockedReason)) && (
                    <p
                      className={`mt-1 text-xs ${
                        unlocked ? 'text-amber-300/80' : 'text-rose-300/80'
                      }`}
                    >
                      {!unlocked && choice.lockedReason
                        ? `条件不足：${choice.lockedReason}`
                        : choice.sublabel}
                    </p>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}

        {/* Bottom Glassmorphic Dialogue Box */}
        <div className="absolute inset-x-3 bottom-3 z-20 rounded-xl border border-white/15 bg-zinc-950/85 p-4 backdrop-blur-md sm:inset-x-5 sm:bottom-4 sm:p-5">
          <div className="mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-amber-500/40 bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-300 sm:text-sm">
                {node.speaker || '旁白'}
              </span>
              {node.speakerRole && (
                <span className="text-xs text-zinc-400">{node.speakerRole}</span>
              )}
            </div>
            {!hasChoices && (
              <span className="flex items-center gap-1 text-xs text-amber-300/80">
                {node.enterSchedule
                  ? '进入日程养成'
                  : node.openSongSelect
                    ? '进入登台选歌'
                    : node.endingId
                      ? '查看结局回响'
                      : '点击或按空格继续'}
                <ChevronRight className="h-3.5 w-3.5 animate-pulse" />
              </span>
            )}
          </div>

          <p className="min-h-[3.2rem] text-sm leading-relaxed text-zinc-100 sm:text-base">
            {fullText.slice(0, visibleChars)}
            {!isTypingDone && (
              <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-amber-400 align-middle" />
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
