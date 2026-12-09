import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Disc3, GitBranch, Music, Play, Sparkles, Trophy, Volume2, VolumeX } from 'lucide-react';
import { ENDINGS } from '../data/endings';
import { SONGS } from '../data/songs';
import { audioEngine } from '../engine/audioSynth';
import { getAssetUrl } from '../engine/assetUrls';
import { MetaProgress } from '../types/game';

interface TitleScreenProps {
  meta: MetaProgress;
  hasSavedRun: boolean;
  onStartNew: (ngPlusBonus: number) => void;
  onContinue: () => void;
  onOpenTree: () => void;
  onOpenLibrary: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  meta,
  hasSavedRun,
  onStartNew,
  onContinue,
  onOpenTree,
  onOpenLibrary,
}) => {
  const totalEndings = Object.keys(ENDINGS).length;
  const totalSongs = Object.keys(SONGS).length;
  const ngPlusBonus = Math.min(18, meta.unlockedEndings.length * 3);
  const [useNgPlus, setUseNgPlus] = useState(ngPlusBonus > 0);
  const [audioUnlocked, setAudioUnlocked] = useState(() => audioEngine.isUnlocked());
  const [audioMuted, setAudioMuted] = useState(() => audioEngine.getMuted());

  useEffect(() => {
    return audioEngine.subscribe(() => {
      setAudioUnlocked(audioEngine.isUnlocked());
      setAudioMuted(audioEngine.getMuted());
    });
  }, []);

  const handleEnableSound = () => {
    audioEngine.setMuted(false);
    audioEngine.unlockFromGesture();
    audioEngine.setPhaseBgm('TITLE');
    audioEngine.playTrainDing();
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-zinc-950 px-4 py-10">
      {/* Background Stage Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25 blur-[2px] scale-105"
        style={{ backgroundImage: `url('${getAssetUrl('./assets/bg/grand_stage.jpg')}')` }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-zinc-950/70 via-zinc-950/65 to-zinc-950" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 flex w-full max-w-3xl flex-col items-center text-center"
      >
        {/* Spinning Gold Vinyl Emblem */}
        <div className="relative mb-6 flex items-center justify-center">
          <div className="absolute h-36 w-36 rounded-full bg-amber-500/20 blur-2xl" />
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-amber-400/50 bg-zinc-900 shadow-[0_0_50px_rgba(245,158,11,0.25)] animate-spin-slow">
            <Disc3 className="h-20 w-20 text-amber-400/90" />
            <div className="absolute h-6 w-6 rounded-full border-2 border-amber-200 bg-zinc-950" />
          </div>
        </div>

        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3.5 py-1 text-xs font-medium tracking-widest text-amber-300 uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          平行世界音乐养成 · 互动剧情树单机版
        </span>

        <button
          type="button"
          onClick={handleEnableSound}
          className={`mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition active:scale-95 ${
            audioUnlocked && !audioMuted
              ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200'
              : 'border-amber-400/60 bg-amber-500/20 text-amber-100 shadow-md shadow-amber-500/10 animate-pulse'
          }`}
        >
          {audioMuted ? (
            <VolumeX className="h-3.5 w-3.5 text-rose-300" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
          )}
          <span>
            {audioMuted
              ? '🔇 已静音 · 点此恢复音乐与音效'
              : audioUnlocked
                ? '🎵 背景音乐已开启（支持手机外放）'
                : '🔊 点此开启琴房背景音乐（手机端若无声请调高媒体音量）'}
          </span>
        </button>

        <h1 className="bg-gradient-to-r from-amber-100 via-amber-300 to-yellow-500 bg-clip-text text-4xl font-black tracking-tight text-transparent sm:text-5xl">
          平行回响：华语金曲降维录
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
          穿越到华语乐坛出现断层的「蓝星 2026」，身负 50 万违约金只剩{' '}
          <strong className="text-amber-300">1 个季度</strong>。
          脑海里装满地球经典神曲，可有限的日程精力下——你是苦练唱功、钢琴还是编曲？
          <span className="block mt-1 text-zinc-400 text-xs sm:text-sm">
            选对歌一战封神，选错曲或硬撑高音当场社死，随时打开《盛世天下》式剧情树回溯改命！
          </span>
        </p>

        {/* Collection Stats */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3.5 py-1.5 text-zinc-300">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            已解锁结局：
            <strong className="text-amber-300">
              {meta.unlockedEndings.length} / {totalEndings}
            </strong>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3.5 py-1.5 text-zinc-300">
            <Music className="h-3.5 w-3.5 text-sky-400" />
            已演绎金曲：
            <strong className="text-sky-300">
              {meta.unlockedSongs.length} / {totalSongs}
            </strong>
          </div>
        </div>

        {/* NG+ Bonus Toggle if unlocked any ending */}
        {ngPlusBonus > 0 && (
          <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
            <input
              type="checkbox"
              checked={useNgPlus}
              onChange={(e) => setUseNgPlus(e.target.checked)}
              className="h-4 w-4 accent-amber-400"
            />
            <span>
              启用「跨时空记忆残响」二周目加成（开局五维全属性{' '}
              <strong>+{ngPlusBonus}</strong>）
            </span>
          </label>
        )}

        {/* Primary Action Buttons */}
        <div className="mt-7 flex w-full max-w-md flex-col gap-3">
          <button
            onClick={() => onStartNew(useNgPlus ? ngPlusBonus : 0)}
            className="group flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-6 py-3.5 text-base font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 active:scale-[0.99]"
          >
            <Play className="h-5 w-5 fill-zinc-950" />
            <span>开始穿越（新周目）</span>
          </button>

          {hasSavedRun && (
            <button
              onClick={onContinue}
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-6 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
            >
              继续上次进行中的存档
            </button>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onOpenTree}
              className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/90 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-200"
            >
              <GitBranch className="h-4 w-4 text-amber-400" />
              <span>平行时空剧情树</span>
            </button>

            <button
              onClick={onOpenLibrary}
              className="flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/90 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-sky-400/50 hover:text-sky-200"
            >
              <Music className="h-4 w-4 text-sky-400" />
              <span>金曲库 & 本地MP3</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
