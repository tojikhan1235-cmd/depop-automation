import {
  Blocks,
  Box,
  Home,
  Image,
  Server,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import type { Language } from '../../shared/types';
import { t } from '../i18n';

export type NavTab =
  | 'home'
  | 'instances'
  | 'mods'
  | 'resourcepacks'
  | 'shaders'
  | 'servers'
  | 'friends'
  | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  language: Language;
  running: boolean;
}

const NAV_ITEMS: Array<{ id: NavTab; icon: typeof Home }> = [
  { id: 'home', icon: Home },
  { id: 'instances', icon: Box },
  { id: 'mods', icon: Blocks },
  { id: 'resourcepacks', icon: Image },
  { id: 'shaders', icon: Sparkles },
  { id: 'servers', icon: Server },
  { id: 'friends', icon: Users },
  { id: 'settings', icon: Settings },
];

export function Sidebar({ activeTab, onSelect, language, running }: SidebarProps) {
  const dict = t(language);

  return (
    <aside className="w-60 shrink-0 flex flex-col bg-white/[0.03] backdrop-blur-2xl border-r border-white/[0.08] select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-indigo-600 p-[1px] shadow-lg shadow-emerald-500/20">
          <div className="w-full h-full rounded-[11px] bg-[#0e131f] flex items-center justify-center">
            <div className="w-5 h-5 rounded-sm bg-gradient-to-tr from-emerald-400 to-cyan-300 rotate-45 shadow-inner" />
          </div>
        </div>
        <div className="min-w-0">
          <div className="font-bold text-[15px] tracking-tight text-white leading-tight">
            Horizon
          </div>
          <div className="text-[11px] font-medium text-emerald-400/90 tracking-wide">
            {dict.brandSubtitle}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onSelect(id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05] border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-emerald-400' : 'text-zinc-500'}`} />
              <span>{dict.nav[id]}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Status */}
      <div className="p-4 border-t border-white/[0.06]">
        <div className="flex items-center justify-between text-xs">
          <span className="text-zinc-500">MC Java 26.3</span>
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-medium ${
              running
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-white/[0.06] text-zinc-400'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                running ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'
              }`}
            />
            {running ? dict.playing : dict.ready}
          </span>
        </div>
      </div>
    </aside>
  );
}
