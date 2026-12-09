import React, { useState } from 'react';
import { Disc3, Lock, Music, Play, Square, Upload, X } from 'lucide-react';
import { SONGS } from '../data/songs';
import { audioEngine } from '../engine/audioSynth';
import { MetaProgress, MusicStats } from '../types/game';

interface AudioLibraryModalProps {
  meta: MetaProgress;
  currentStats: MusicStats;
  onClose: () => void;
}

export const AudioLibraryModal: React.FC<AudioLibraryModalProps> = ({
  meta,
  currentStats,
  onClose,
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [, setTick] = useState(0);
  const allSongs = Object.values(SONGS);

  const handleTogglePlay = (songId: string) => {
    const song = SONGS[songId];
    if (!song) return;
    if (playingId === songId) {
      audioEngine.stopPerformance();
      setPlayingId(null);
      return;
    }
    setPlayingId(songId);
    audioEngine.playSongPerformance(song, currentStats, false);
  };

  const handleFileBind = (
    songId: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    audioEngine.bindCustomAudio(songId, file);
    setTick((t) => t + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-sky-500/35 bg-zinc-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Music className="h-5 w-5 text-sky-400" />
            <div>
              <h2 className="text-lg font-black text-zinc-100">
                跨时空金曲库 & 本地 MP3 挂载面板
              </h2>
              <p className="text-xs text-zinc-400">
                支持直接试听内置 WebAudio 动态旋律；也可为你喜欢的歌绑定本地 MP3/WAV 文件，登台演出时将无缝播放真实原曲！
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              audioEngine.stopPerformance();
              onClose();
            }}
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3 overflow-y-auto p-5 scrollbar-thin sm:grid-cols-2">
          {allSongs.map((song) => {
            const unlocked = meta.unlockedSongs.includes(song.id);
            const hasCustom = audioEngine.hasCustomAudio(song.id);
            const isPlaying = playingId === song.id;

            return (
              <div
                key={song.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/80 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Disc3
                      className={`h-8 w-8 ${
                        isPlaying
                          ? 'animate-spin text-amber-400'
                          : 'text-zinc-500'
                      }`}
                    />
                    <div>
                      <h3 className="text-sm font-bold text-zinc-100">
                        {song.title}{' '}
                        <span className="text-xs font-normal text-zinc-400">
                          · {song.originalArtist}
                        </span>
                      </h3>
                      <p className="text-[11px] text-zinc-400">
                        第 {song.month} 月曲目 · {song.styleTag}
                      </p>
                    </div>
                  </div>
                  {unlocked ? (
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      已演绎
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400">
                      <Lock className="h-2.5 w-2.5" />
                      未登台
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/80 pt-3">
                  <button
                    onClick={() => handleTogglePlay(song.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      isPlaying
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'bg-sky-500/15 text-sky-200 border border-sky-500/35 hover:bg-sky-500/25'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        停止试听
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        {hasCustom ? '试听本地原曲' : '试听合成旋律'}
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-[11px] text-zinc-300 hover:border-amber-400/50 hover:text-amber-200">
                      <Upload className="h-3 w-3" />
                      <span>{hasCustom ? '更换本地MP3' : '绑定本地MP3'}</span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleFileBind(song.id, e)}
                        className="hidden"
                      />
                    </label>
                    {hasCustom && (
                      <button
                        onClick={() => {
                          audioEngine.clearCustomAudio(song.id);
                          setTick((t) => t + 1);
                        }}
                        className="rounded-lg border border-zinc-800 px-2 py-1.5 text-[11px] text-zinc-400 hover:text-rose-300"
                      >
                        清除
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
