import { Copy, Square, Terminal, Trash2, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { GameProcessState } from '../../shared/types';

interface ConsoleDrawerProps {
  open: boolean;
  processState: GameProcessState;
  onClose: () => void;
  onClear: () => void;
  onStop: () => void;
}

export function ConsoleDrawer({
  open,
  processState,
  onClose,
  onClear,
  onStop,
}: ConsoleDrawerProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, processState.logs.length]);

  if (!open) return null;

  const copyAll = () => {
    const text = processState.logs
      .map((l) => `[${l.timestamp}] [${l.level}] ${l.message}`)
      .join('\n');
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="h-60 shrink-0 border-t border-white/[0.08] bg-[#080a10]/95 backdrop-blur-xl flex flex-col">
      <div className="h-10 px-4 flex items-center justify-between border-b border-white/[0.06] text-xs">
        <div className="flex items-center gap-2 text-zinc-300 font-medium">
          <Terminal className="w-3.5 h-3.5 text-emerald-400" />
          <span>Game Console</span>
          {processState.running && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px]">
              PID {processState.pid} • {processState.mode}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {processState.running && (
            <button
              onClick={onStop}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 transition cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
              Stop
            </button>
          )}
          <button
            onClick={copyAll}
            className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
            title="Copy logs"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClear}
            className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
            title="Clear logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
            title="Close console"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-1">
        {processState.logs.length === 0 ? (
          <div className="text-zinc-600 italic">No logs yet. Press Play to launch Minecraft offline.</div>
        ) : (
          processState.logs.map((entry) => (
            <div key={entry.id} className="flex gap-2 leading-relaxed">
              <span className="text-zinc-600 shrink-0">[{entry.timestamp}]</span>
              <span
                className={`shrink-0 font-semibold ${
                  entry.level === 'ERROR'
                    ? 'text-rose-400'
                    : entry.level === 'WARN'
                      ? 'text-amber-400'
                      : entry.level === 'SYSTEM'
                        ? 'text-cyan-400'
                        : 'text-emerald-400'
                }`}
              >
                [{entry.level}]
              </span>
              <span className="text-zinc-300 break-all">{entry.message}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
