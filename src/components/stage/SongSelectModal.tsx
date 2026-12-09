import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Disc3, Play, Sparkles } from 'lucide-react';
import { getSongsByMonth } from '../../data/songs';
import { STAT_META } from '../../data/training';
import { checkSongPassed } from '../../engine/gameStore';
import { audioEngine } from '../../engine/audioSynth';
import { GameRunState, StatKey } from '../../types/game';

interface SongSelectModalProps {
  run: GameRunState;
  onSelectSong: (songId: string) => void;
}

export const SongSelectModal: React.FC<SongSelectModalProps> = ({
  run,
  onSelectSong,
}) => {
  const songs = getSongsByMonth(run.month);

  return (
    <div className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-5">
      <div className="mb-5 rounded-2xl border border-amber-500/35 bg-gradient-to-r from-zinc-900 via-zinc-900 to-amber-950/30 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              第 {run.month} 月月底大考 · 地球金曲降维搬运
            </span>
            <h2 className="mt-1 text-xl font-black text-zinc-100 sm:text-2xl">
              请从记忆黑胶架中选择今晚登台的曲目
            </h2>
            <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
              不同选歌将导向截然不同的路线与结局；若属性未达门槛强行挑战，极可能当场翻车触发 Bad Ending！
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(Object.keys(STAT_META) as StatKey[]).map((k) => (
              <span
                key={k}
                className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-zinc-300"
              >
                {STAT_META[k].icon} {STAT_META[k].short}{' '}
                <strong className={STAT_META[k].color}>{run.stats[k]}</strong>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {songs.map((song, idx) => {
          const canPass = checkSongPassed(song, run);
          const isTrap = Boolean(song.isTrapMeme);

          return (
            <motion.div
              key={song.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                isTrap
                  ? 'border-fuchsia-500/35 bg-zinc-900/95 hover:border-fuchsia-400'
                  : canPass
                    ? 'border-emerald-500/35 bg-zinc-900/95 hover:border-emerald-400'
                    : 'border-rose-500/35 bg-zinc-900/90 hover:border-rose-400'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-amber-400/40 bg-zinc-950">
                      <Disc3 className="h-7 w-7 text-amber-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-zinc-100">
                        {song.title}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        地球原唱致敬：{song.originalArtist} ·{' '}
                        <span className="text-amber-300">{song.styleTag}</span>
                      </p>
                    </div>
                  </div>

                  {isTrap ? (
                    <span className="shrink-0 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-2.5 py-1 text-[11px] font-bold text-fuchsia-300">
                      高危整活曲
                    </span>
                  ) : canPass ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      能力可驾驭
                    </span>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5" />
                      能力未达标（强唱极易翻车）
                    </span>
                  )}
                </div>

                <p className="mt-3 rounded-lg bg-zinc-950/75 px-3 py-2 text-xs text-zinc-300">
                  <strong className="text-amber-300">舞台契合：</strong>
                  {song.occasionFit}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {song.hintText}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3">
                <span className="text-xs font-semibold text-zinc-300">
                  {song.difficultyHint}
                </span>
                <button
                  onClick={() => {
                    audioEngine.playClick();
                    onSelectSong(song.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    isTrap
                      ? 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                      : canPass
                        ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                        : 'border border-rose-500/50 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                  }`}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{canPass || isTrap ? '选定此曲登台' : '硬着头皮登台'}</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
