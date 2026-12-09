import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Backpack, Calendar, Sparkles, Zap } from 'lucide-react';
import {
  MONTH_MISSIONS,
  STAT_META,
  TRAINING_ACTIONS,
} from '../../data/training';
import { GameRunState, StatKey } from '../../types/game';

interface SchedulePanelProps {
  run: GameRunState;
  lastFeedback: string | null;
  onTrain: (actionId: string) => void;
}

export const SchedulePanel: React.FC<SchedulePanelProps> = ({
  run,
  lastFeedback,
  onTrain,
}) => {
  const mission = MONTH_MISSIONS[run.month];
  const moodTag =
    run.mood >= 70
      ? { label: '灵感迸发（主修+2）', cls: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15' }
      : run.mood < 25
        ? { label: '身心俱疲（训练-3）', cls: 'text-rose-300 border-rose-500/40 bg-rose-500/15' }
        : { label: '状态平稳', cls: 'text-amber-200 border-amber-500/30 bg-amber-500/10' };

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-3 py-4 sm:px-5 lg:grid-cols-12">
      {/* Left Column: Mission, Stats, Items */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        {/* Monthly Mission Card */}
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-zinc-900 to-zinc-950 p-4 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Calendar className="h-4 w-4" />
              {mission.title}
            </span>
            <span className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-[11px] text-zinc-300">
              第 {run.week} / 3 周训练
            </span>
          </div>
          <p className="mt-2 text-sm text-zinc-200 leading-relaxed">
            {mission.target}
          </p>
          <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/10 p-2 text-xs text-amber-200/90">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>{mission.warning}</span>
          </p>
        </div>

        {/* 5D Music Stats & Mood */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-100">音乐天赋面板</h3>
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${moodTag.cls}`}>
              心态 {run.mood}/100 · {moodTag.label}
            </span>
          </div>

          <div className="space-y-3">
            {(Object.keys(STAT_META) as StatKey[]).map((key) => {
              const info = STAT_META[key];
              const val = run.stats[key];
              return (
                <div key={key}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <span>{info.icon}</span>
                      <span className="font-medium">{info.label}</span>
                    </span>
                    <span className={`font-bold tabular-nums ${info.color}`}>
                      {val} / 100
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                    <motion.div
                      initial={false}
                      animate={{ width: `${Math.min(100, val)}%` }}
                      transition={{ duration: 0.35 }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3 text-xs text-zinc-400">
            <span>全网热度 Fame：<strong className="text-sky-300">{run.fame}</strong></span>
            <span>本周训练后将推进日程</span>
          </div>
        </div>

        {/* Key Items */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
            <Backpack className="h-3.5 w-3.5 text-amber-400" />
            人脉与关键证物（影响蝴蝶效应）
          </h3>
          {run.items.length === 0 && !run.flags.directorBacking ? (
            <p className="text-xs text-zinc-500">
              暂无特殊证物（周间偶遇多留意人脉与制作工具）
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {run.items.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-200"
                >
                  ✨ {item}
                </span>
              ))}
              {run.flags.directorBacking && (
                <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-200">
                  🎬 名导护航承诺
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Weekly AP & Training Cards */}
      <div className="flex flex-col gap-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/90 px-4 py-3">
          <div>
            <h2 className="text-base font-bold text-zinc-100">
              本周限时日程安排（每周学习限额）
            </h2>
            <p className="text-xs text-zinc-400">
              合理规划 5 维属性路线，切忌平均主义导致月底神曲门槛不达标
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5">
            <Zap className="h-4 w-4 text-amber-400" />
            <span className="text-xs font-bold text-amber-200">
              本周剩余精力：{run.apLeft} / 3
            </span>
          </div>
        </div>

        {lastFeedback && (
          <motion.div
            key={lastFeedback}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>已完成：{lastFeedback}</span>
          </motion.div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {TRAINING_ACTIONS.map((action) => {
            const statBadges = (
              Object.entries(action.statChanges) as Array<[StatKey, number]>
            ).map(([k, v]) => `${STAT_META[k].short} +${v}`);

            return (
              <motion.button
                key={action.id}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                disabled={run.apLeft <= 0}
                onClick={() => onTrain(action.id)}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/95 p-4 text-left transition hover:border-amber-500/50 hover:bg-zinc-900 disabled:opacity-50"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{action.icon}</span>
                    <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                      消耗 1 AP
                    </span>
                  </div>
                  <h4 className="mt-2 text-sm font-bold text-zinc-100">
                    {action.name}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {action.subtitle}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-zinc-800/80 pt-2.5 text-[11px]">
                  {statBadges.map((b) => (
                    <span
                      key={b}
                      className="rounded bg-amber-500/15 px-1.5 py-0.5 font-medium text-amber-200"
                    >
                      {b}
                    </span>
                  ))}
                  <span
                    className={`rounded px-1.5 py-0.5 font-medium ${
                      action.moodChange >= 0
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    心态 {action.moodChange >= 0 ? `+${action.moodChange}` : action.moodChange}
                  </span>
                  {action.fameChange > 0 && (
                    <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-medium text-sky-300">
                      热度 +{action.fameChange}
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Recent Schedule Log */}
        {run.scheduleLog.length > 0 && (
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/70 p-3.5">
            <h4 className="mb-1.5 text-xs font-semibold text-zinc-400">
              最近训练日志
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {run.scheduleLog.slice(0, 6).map((item, idx) => (
                <span
                  key={idx}
                  className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-400"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
