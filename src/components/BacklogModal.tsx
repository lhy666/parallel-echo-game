import React from 'react';
import { History, X } from 'lucide-react';
import { BacklogEntry } from '../types/game';

interface BacklogModalProps {
  entries: BacklogEntry[];
  onClose: () => void;
}

export const BacklogModal: React.FC<BacklogModalProps> = ({
  entries,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-100">
            <History className="h-4 w-4 text-amber-400" />
            <span>剧情对话记录 (Backlog)</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto p-5 scrollbar-thin">
          {entries.length === 0 ? (
            <p className="text-center text-xs text-zinc-500">暂无对话历史</p>
          ) : (
            entries.map((entry, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-zinc-800/80 bg-zinc-900/70 p-3"
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-300">
                    {entry.speaker}
                  </span>
                  <span className="text-[11px] text-zinc-500">
                    第{entry.month}月·第{entry.week}周
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-200 sm:text-sm">
                  {entry.text}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
