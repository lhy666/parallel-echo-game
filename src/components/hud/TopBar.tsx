import React from 'react';
import {
  GitBranch,
  History,
  Music,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ENDINGS } from '../../data/endings';
import { SONGS } from '../../data/songs';
import { STAT_META } from '../../data/training';
import { GameRunState, MetaProgress, StatKey } from '../../types/game';

interface TopBarProps {
  run: GameRunState;
  meta: MetaProgress;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenTree: () => void;
  onOpenLibrary: () => void;
  onOpenBacklog: () => void;
  onReturnTitle: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  run,
  meta,
  isMuted,
  onToggleMute,
  onOpenTree,
  onOpenLibrary,
  onOpenBacklog,
  onReturnTitle,
}) => {
  const totalEndings = Object.keys(ENDINGS).length;
  const totalSongs = Object.keys(SONGS).length;

  return (
    <header className="sticky top-0 z-30 border-b border-amber-500/20 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
        {/* Left: Time & KPI status */}
        <div className="flex items-center gap-3">
          <button
            onClick={onReturnTitle}
            title="返回标题界面"
            className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-amber-500/40 hover:text-amber-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">标题</span>
          </button>

          <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-bold tracking-wide text-amber-200 sm:text-sm">
              第 {run.month} 月 · 第 {run.week} 周
            </span>
            <span className="hidden text-[11px] text-amber-300/75 md:inline">
              {run.week < 4 ? `（距月考剩 ${4 - run.week} 周）` : '（月底考核周）'}
            </span>
          </div>

          <div className="hidden items-center gap-2 text-xs lg:flex">
            <span className="rounded bg-zinc-900 px-2 py-1 text-zinc-300 border border-zinc-800">
              心态{' '}
              <strong
                className={
                  run.mood < 25
                    ? 'text-rose-400'
                    : run.mood >= 70
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                }
              >
                {run.mood}
              </strong>
            </span>
            <span className="rounded bg-zinc-900 px-2 py-1 text-zinc-300 border border-zinc-800">
              热度 <strong className="text-sky-300">{run.fame}</strong>
            </span>
          </div>
        </div>

        {/* Center: Compact 5 Music Stats */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(Object.keys(STAT_META) as StatKey[]).map((key) => {
            const info = STAT_META[key];
            return (
              <div
                key={key}
                title={`${info.label}: ${run.stats[key]} — ${info.desc}`}
                className="flex items-center gap-1 rounded-md border border-zinc-800/90 bg-zinc-900/80 px-2 py-1 text-xs"
              >
                <span>{info.icon}</span>
                <span className="hidden text-zinc-400 sm:inline">{info.short}</span>
                <span className={`font-bold tabular-nums ${info.color}`}>
                  {run.stats[key]}
                </span>
              </div>
            );
          })}
        </div>

        {/* Right: Quick Modals */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenTree}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            <GitBranch className="h-3.5 w-3.5 text-amber-400" />
            <span>剧情树</span>
            <span className="rounded bg-zinc-950/70 px-1.5 py-0.5 text-[10px] text-amber-300">
              {meta.unlockedEndings.length}/{totalEndings}
            </span>
          </button>

          <button
            onClick={onOpenLibrary}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-sky-400/50 hover:text-sky-200"
          >
            <Music className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden md:inline">曲库/音频</span>
            <span className="rounded bg-zinc-950/70 px-1.5 py-0.5 text-[10px] text-sky-300">
              {meta.unlockedSongs.length}/{totalSongs}
            </span>
          </button>

          <button
            onClick={onOpenBacklog}
            title="剧情对话记录"
            className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-xs text-zinc-300 transition hover:border-zinc-600 hover:text-white"
          >
            <History className="h-4 w-4" />
          </button>

          <button
            onClick={onToggleMute}
            title={isMuted ? '取消静音' : '静音'}
            className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-xs text-zinc-300 transition hover:border-zinc-600 hover:text-white"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4 text-rose-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-400" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
