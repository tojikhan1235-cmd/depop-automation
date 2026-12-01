import { ChevronDown, Globe, Terminal, User } from 'lucide-react';
import type { Instance, Language, PlayerAccount } from '../../shared/types';
import { t } from '../i18n';

interface TopBarProps {
  account: PlayerAccount;
  activeInstance: Instance | undefined;
  language: Language;
  consoleOpen: boolean;
  onToggleConsole: () => void;
  onChangeLanguage: (lang: Language) => void;
  onOpenAccounts: () => void;
}

export function TopBar({
  account,
  activeInstance,
  language,
  consoleOpen,
  onToggleConsole,
  onChangeLanguage,
  onOpenAccounts,
}: TopBarProps) {
  const dict = t(language);
  const isMsa = account.type === 'microsoft';

  return (
    <header className="h-14 shrink-0 px-6 flex items-center justify-between border-b border-white/[0.06] bg-white/[0.015] backdrop-blur-md relative z-30">
      {/* Active Instance Pill */}
      <div className="flex items-center gap-3 min-w-0">
        {activeInstance && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="font-medium text-zinc-200 truncate max-w-[200px]">
              {activeInstance.name}
            </span>
            <span className="text-zinc-500">•</span>
            <span className="text-zinc-400">{activeInstance.version}</span>
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => onChangeLanguage(language === 'en' ? 'ru' : 'en')}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] transition cursor-pointer"
          title="Switch language"
        >
          <Globe className="w-3.5 h-3.5 text-zinc-400" />
          <span>{language.toUpperCase()}</span>
        </button>

        <button
          onClick={onToggleConsole}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
            consoleOpen
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
              : 'text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07]'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>{dict.console}</span>
        </button>

        {/* Lunar/Dawn-style Account Switcher Button */}
        <button
          onClick={onOpenAccounts}
          className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.1] transition cursor-pointer"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500/40 to-indigo-500/40 border border-white/15 flex items-center justify-center overflow-hidden">
            {account.skinUrl ? (
              <img
                src={account.skinUrl}
                alt={account.username}
                className="w-full h-full object-cover pixelated"
              />
            ) : (
              <User className="w-4 h-4 text-emerald-300" />
            )}
          </div>
          <div className="text-left leading-tight">
            <div className="text-xs font-semibold text-white">{account.username}</div>
            <div className={`text-[10px] font-medium ${isMsa ? 'text-sky-400' : 'text-emerald-400'}`}>
              {isMsa ? 'Microsoft' : 'Offline'}
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-400 ml-0.5" />
        </button>
      </div>
    </header>
  );
}
