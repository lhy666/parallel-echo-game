import React from 'react';
import {
  CheckCircle2,
  GitBranch,
  Lock,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import { ENDINGS } from '../../data/endings';
import { STORY_NODES } from '../../data/storyNodes';
import { MetaProgress } from '../../types/game';

interface StoryTreeModalProps {
  meta: MetaProgress;
  onClose: () => void;
  onRewind: (nodeId: string) => void;
}

export const StoryTreeModal: React.FC<StoryTreeModalProps> = ({
  meta,
  onClose,
  onRewind,
}) => {
  const milestones = Object.values(STORY_NODES)
    .filter((n) => n.isTreeMilestone)
    .sort((a, b) => (a.treeOrder ?? 0) - (b.treeOrder ?? 0));

  const allEndings = Object.values(ENDINGS);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-amber-500/35 bg-zinc-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <GitBranch className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-lg font-black text-zinc-100">
                平行时空剧情树 · 快照回溯系统
              </h2>
              <p className="text-xs text-zinc-400">
                点击任意已走过的关键节点即可带回当时属性快照重新分叉，轻松收集全结局（已解锁{' '}
                <strong className="text-amber-300">
                  {meta.unlockedEndings.length} / {allEndings.length}
                </strong>{' '}
                个结局）
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 scrollbar-thin space-y-6">
          {/* 3-Month Milestone Columns */}
          <div className="grid gap-4 lg:grid-cols-3">
            {([1, 2, 3] as const).map((m) => {
              const monthNodes = milestones.filter((n) => n.month === m);
              const monthName =
                m === 1
                  ? '第一月 · 地下微光'
                  : m === 2
                    ? '第二月 · 暗流博弈'
                    : '第三月 · 巅峰封神';

              return (
                <div
                  key={m}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"
                >
                  <h3 className="mb-3 border-b border-zinc-800 pb-2 text-sm font-bold text-amber-300">
                    {monthName}
                  </h3>
                  <div className="space-y-2.5">
                    {monthNodes.map((node) => {
                      const visited = meta.visitedNodeIds.includes(node.id);
                      const snap = meta.snapshots[node.id];

                      return (
                        <div
                          key={node.id}
                          className={`rounded-xl border p-3 transition ${
                            visited
                              ? 'border-amber-500/35 bg-zinc-950/90'
                              : 'border-zinc-800/70 bg-zinc-950/40 opacity-60'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-100">
                                {visited ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <Lock className="h-3.5 w-3.5 text-zinc-500" />
                                )}
                                <span>
                                  {visited ? node.treeTitle : '？？？未探索节点'}
                                </span>
                              </div>
                              {visited && node.treeSubtitle && (
                                <p className="mt-1 text-[11px] text-zinc-400">
                                  {node.treeSubtitle}
                                </p>
                              )}
                            </div>

                            {snap && (
                              <button
                                onClick={() => onRewind(node.id)}
                                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30"
                              >
                                <RotateCcw className="h-3 w-3" />
                                回溯
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 13 Endings Gallery */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-zinc-200">
              <Trophy className="h-4 w-4 text-amber-400" />
              全结局图鉴矩阵（{meta.unlockedEndings.length} / {allEndings.length}）
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {allEndings.map((end) => {
                const unlocked = meta.unlockedEndings.includes(end.id);
                const badgeCls =
                  end.category === 'TE'
                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                    : end.category === 'HE'
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                      : end.category === 'SPECIAL'
                        ? 'border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-300'
                        : 'border-rose-400/40 bg-rose-500/15 text-rose-300';

                return (
                  <div
                    key={end.id}
                    className={`rounded-xl border p-3.5 ${
                      unlocked
                        ? 'border-zinc-700 bg-zinc-900/90'
                        : 'border-zinc-800/70 bg-zinc-950/60 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${badgeCls}`}
                      >
                        {end.code}
                      </span>
                      <span className="text-[11px] text-zinc-500">
                        第 {end.month} 月
                      </span>
                    </div>
                    <h4 className="mt-2 text-sm font-bold text-zinc-100">
                      {unlocked ? end.title : `？？？ (${end.id})`}
                    </h4>
                    <p className="mt-1 text-xs text-zinc-400">
                      {unlocked ? end.subtitle : end.breakthroughHint}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
