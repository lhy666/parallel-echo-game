import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Disc3, Flame, Music2, Radio, RotateCw, Sparkles } from 'lucide-react';
import { SONGS } from '../../data/songs';
import { audioEngine } from '../../engine/audioSynth';
import { getAssetUrl } from '../../engine/assetUrls';
import { GameRunState } from '../../types/game';

interface LivePerformanceStageProps {
  run: GameRunState;
  onFinish: () => void;
}

export const LivePerformanceStage: React.FC<LivePerformanceStageProps> = ({
  run,
  onFinish,
}) => {
  const song = run.activeSongId ? SONGS[run.activeSongId] : null;
  const passed = Boolean(run.activeSongPassed);
  const [beatIdx, setBeatIdx] = useState(0);

  const beats = song
    ? passed || song.failBeats.length === 0
      ? song.successBeats
      : song.failBeats
    : [];

  useEffect(() => {
    setBeatIdx(0);
    if (!song) return;
    if (!audioEngine.isPlayingSongKey(song.id, run.stats, !passed)) {
      audioEngine.playSongPerformance(song, run.stats, !passed);
    }
    return () => {
      audioEngine.stopPerformance();
    };
  }, [song?.id, passed]);

  if (!song || beats.length === 0) return null;

  const currentBeat = beats[Math.min(beatIdx, beats.length - 1)];
  const totalHype = Math.max(
    5,
    Math.min(
      100,
      35 +
        beats
          .slice(0, beatIdx + 1)
          .reduce((acc, b) => acc + b.hypeDelta, 0),
    ),
  );
  const isLastBeat = beatIdx >= beats.length - 1;
  const bgKey =
    song.month === 1
      ? 'livehouse'
      : song.month === 2
        ? 'agency_office'
        : 'grand_stage';

  const hasCustomMp3 = audioEngine.hasCustomAudio(song.id);

  return (
    <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-5">
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/35 bg-zinc-950 shadow-2xl">
        {/* Stage Backdrop */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url('${getAssetUrl(`./assets/bg/${bgKey}.jpg`)}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/75 via-zinc-950/60 to-zinc-950/95" />

        <div className="relative z-10 p-5 sm:p-8">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-amber-400/60 bg-zinc-900 animate-spin-slow">
                <Disc3 className="h-9 w-9 text-amber-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-2 py-0.5 text-[11px] font-bold text-rose-300">
                    <Radio className="h-3 w-3 animate-pulse" />
                    LIVE 现场演出中
                  </span>
                  <span className="text-xs text-zinc-400">
                    {hasCustomMp3
                      ? '🎧 本地真曲原声播放中'
                      : `🎵 实况音频合成（编曲 ${run.stats.arrangement} / 钢琴 ${run.stats.piano}）`}
                  </span>
                  <button
                    type="button"
                    onClick={() => audioEngine.playSongPerformance(song, run.stats, !passed)}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/30"
                  >
                    <RotateCw className="h-3 w-3" />
                    重播本曲
                  </button>
                </div>
                <h2 className="mt-1 text-2xl font-black text-amber-200">
                  {song.title}{' '}
                  <span className="text-sm font-normal text-zinc-400">
                    — 致敬 {song.originalArtist}
                  </span>
                </h2>
              </div>
            </div>

            {/* Hype Meter */}
            <div className="w-full sm:w-64">
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 font-semibold text-amber-300">
                  <Flame className="h-3.5 w-3.5 text-amber-400" />
                  全场震撼度
                </span>
                <span className="font-bold tabular-nums text-white">
                  {totalHype}%
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-zinc-800">
                <motion.div
                  animate={{ width: `${totalHype}%` }}
                  transition={{ duration: 0.45 }}
                  className={`h-full rounded-full ${
                    totalHype >= 60
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                      : totalHype >= 30
                        ? 'bg-sky-400'
                        : 'bg-rose-500'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Equalizer Bars + Live Narrative */}
          <div className="my-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <motion.div
                key={beatIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-white/10 bg-zinc-900/80 p-5 backdrop-blur-md"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
                    <Music2 className="h-3.5 w-3.5" />
                    {currentBeat.stageLabel}
                  </span>
                  <span className="text-xs text-zinc-400">
                    演出阶段 {beatIdx + 1} / {beats.length}
                  </span>
                </div>

                {/* Animated Equalizer */}
                <div className="mb-4 flex h-10 items-end gap-1.5">
                  {Array.from({ length: 24 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        height: passed
                          ? ['20%', `${35 + ((i * 19) % 65)}%`, '25%']
                          : ['15%', `${20 + ((i * 11) % 35)}%`, '10%'],
                      }}
                      transition={{
                        duration: 0.55 + (i % 4) * 0.15,
                        repeat: Infinity,
                        repeatType: 'reverse',
                      }}
                      className={`flex-1 rounded-t ${
                        passed
                          ? 'bg-gradient-to-t from-amber-500/60 to-yellow-300'
                          : 'bg-rose-500/60'
                      }`}
                    />
                  ))}
                </div>

                <p className="text-base leading-relaxed text-zinc-100 sm:text-lg">
                  {currentBeat.narrative}
                </p>

                <p className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                  <strong className="text-sky-300">现场反应：</strong>
                  {currentBeat.crowdReaction}
                </p>
              </motion.div>
            </div>

            {/* Live Danmaku Barrage Box */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-zinc-950/80 p-4 lg:col-span-4">
              <div>
                <h4 className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  实时观众热议弹幕
                </h4>
                <div className="space-y-2.5">
                  {currentBeat.danmaku.map((line, i) => (
                    <motion.div
                      key={`${beatIdx}-${i}`}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.12 }}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                        passed
                          ? 'border-amber-500/25 bg-amber-500/10 text-amber-100'
                          : 'border-rose-500/25 bg-rose-500/10 text-rose-200'
                      }`}
                    >
                      💬 {line}
                    </motion.div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  audioEngine.playClick();
                  if (!isLastBeat) {
                    setBeatIdx((b) => b + 1);
                  } else {
                    audioEngine.stopPerformance();
                    if (passed) {
                      audioEngine.playSuccessChord();
                    } else {
                      audioEngine.playVinylScratch();
                    }
                    onFinish();
                  }
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-5 py-3 text-sm font-black text-zinc-950 shadow-lg transition hover:brightness-110"
              >
                <span>{isLastBeat ? '揭晓舞台最终裁定' : '推进下一演出高潮'}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
