import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Disc3,
  GitBranch,
  Lightbulb,
  MessageSquareQuote,
  RotateCcw,
} from 'lucide-react';
import { buildPersonalityReport, ENDINGS } from '../../data/endings';
import { SONGS } from '../../data/songs';
import { GameRunState } from '../../types/game';

interface EndingModalProps {
  run: GameRunState;
  onOpenTree: () => void;
  onRestart: () => void;
}

export const EndingModal: React.FC<EndingModalProps> = ({
  run,
  onOpenTree,
  onRestart,
}) => {
  const ending = run.activeEndingId ? ENDINGS[run.activeEndingId] : null;
  if (!ending) return null;

  const isBe = ending.category === 'BE';
  const report = !isBe ? buildPersonalityReport(run) : null;

  const themeRing =
    ending.category === 'TE'
      ? 'border-amber-400/60 from-amber-500/20 via-zinc-950 to-zinc-950'
      : ending.category === 'HE'
        ? 'border-emerald-400/50 from-emerald-500/15 via-zinc-950 to-zinc-950'
        : ending.category === 'SPECIAL'
          ? 'border-fuchsia-400/50 from-fuchsia-500/15 via-zinc-950 to-zinc-950'
          : 'border-rose-500/50 from-rose-500/15 via-zinc-950 to-zinc-950';

  return (
    <div className="mx-auto w-full max-w-4xl px-3 py-6 sm:px-5">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`rounded-3xl border bg-gradient-to-b p-6 shadow-2xl sm:p-8 ${themeRing}`}
      >
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-400/50 bg-zinc-900">
            <Disc3 className="h-12 w-12 text-amber-300" />
          </div>

          <span className="rounded-full border border-white/15 bg-zinc-900 px-3 py-1 text-xs font-bold text-amber-300">
            {ending.code}
          </span>
          <h1 className="mt-3 text-2xl font-black text-white sm:text-3xl">
            {ending.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">{ending.subtitle}</p>
        </div>

        <p className="mt-6 rounded-2xl border border-white/10 bg-zinc-900/75 p-4 text-sm leading-relaxed text-zinc-200 sm:text-base">
          {ending.description}
        </p>

        {/* 《盛世天下》-style Ending Echo Quote */}
        <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <MessageSquareQuote className="h-4 w-4" />
            <span>结局回响 · {ending.echoSpeaker}</span>
          </div>
          <p className="mt-1.5 text-sm italic leading-relaxed text-amber-100">
            {ending.echoQuote}
          </p>
        </div>

        {/* Breakthrough Hint */}
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs leading-relaxed text-sky-100 sm:text-sm">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          <div>
            <strong className="text-sky-300">破局与探索线索：</strong>
            {ending.breakthroughHint}
          </div>
        </div>

        {/* Personality Report for通关/Special Endings */}
        {report && (
          <div className="mt-5 rounded-2xl border border-amber-400/40 bg-zinc-900/90 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Award className="h-4 w-4" />
                平行世界音乐人人格测试报告
              </span>
              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                {report.tag}
              </span>
            </div>
            <h3 className="mt-3 text-xl font-black text-amber-200">
              专属称号：【{report.archetype}】
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              {report.summary}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-zinc-400">
              <span className="rounded bg-zinc-950 px-2.5 py-1">
                最强专精：<strong className="text-zinc-100">{report.strongestStatLabel}</strong>
              </span>
              <span className="rounded bg-zinc-950 px-2.5 py-1">
                最终热度：<strong className="text-sky-300">{run.fame}</strong>
              </span>
              {run.historySongIds.length > 0 && (
                <span className="rounded bg-zinc-950 px-2.5 py-1">
                  本轮代表作：
                  <strong className="text-amber-300">
                    {run.historySongIds
                      .map((id) => SONGS[id]?.title ?? id)
                      .join(' · ')}
                  </strong>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onOpenTree}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-3 text-sm font-black text-zinc-950 shadow-lg hover:brightness-110"
          >
            <GitBranch className="h-4 w-4" />
            <span>打开剧情树 · 一键回溯改命</span>
          </button>

          <button
            onClick={onRestart}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 text-sm font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>返回标题重开周目</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
