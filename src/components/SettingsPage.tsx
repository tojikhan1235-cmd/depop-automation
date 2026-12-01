import { Check, Cpu, Info, ShieldCheck, Trash2, Upload, User } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ArmModel, LauncherSettings, PlayerAccount } from '../../shared/types';

interface SettingsPageProps {
  account: PlayerAccount;
  settings: LauncherSettings;
  systemInfo: {
    platform: string;
    arch: string;
    dataDir: string;
    javaDetected: boolean;
  };
  onUpdateAccount: (data: { username?: string; skinModel?: ArmModel }) => Promise<void>;
  onUploadSkin: (file: File) => Promise<void>;
  onDeleteSkin: () => Promise<void>;
  onUploadCape: (file: File) => Promise<void>;
  onDeleteCape: () => Promise<void>;
  onUpdateSettings: (data: Partial<LauncherSettings>) => Promise<void>;
}

export function SettingsPage({
  account,
  settings,
  systemInfo,
  onUpdateAccount,
  onUploadSkin,
  onDeleteSkin,
  onUploadCape,
  onDeleteCape,
  onUpdateSettings,
}: SettingsPageProps) {
  const [tab, setTab] = useState<'account' | 'game' | 'about'>('account');
  const [username, setUsername] = useState(account.username);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const skinRef = useRef<HTMLInputElement>(null);
  const capeRef = useRef<HTMLInputElement>(null);

  const saveName = async () => {
    setError(null);
    try {
      await onUpdateAccount({ username });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-zinc-400">
          Configure your offline identity, skin &amp; cape, Java runtime, and launcher preferences.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 border-b border-white/[0.08] pb-3">
        {(
          [
            ['account', 'Account & Skin', User],
            ['game', 'Game & Java', Cpu],
            ['about', 'Updates & About', Info],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              tab === id
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/25'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Account Tab */}
      {tab === 'account' && (
        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-white text-sm">Offline Player Profile</h2>
                <p className="text-xs text-zinc-400">
                  No Microsoft sign-in. Your offline UUID is deterministically derived from your name.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-medium">
                Offline Account
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={16}
                className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-emerald-400/60"
                placeholder="Steve"
              />
              <button
                onClick={saveName}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                {savedNotice ? 'Saved!' : 'Save Name'}
              </button>
            </div>
            {error && <div className="text-xs text-rose-400">{error}</div>}
            <div className="text-xs text-zinc-500 font-mono">Offline UUID: {account.uuid}</div>
          </div>

          {/* Skin & Cape */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Skin */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white text-sm">Local Skin PNG</h3>
                <div className="flex rounded-lg bg-black/40 p-0.5 border border-white/10 text-[11px]">
                  {(['classic', 'slim'] as const).map((model) => (
                    <button
                      key={model}
                      onClick={() => onUpdateAccount({ skinModel: model })}
                      className={`px-2.5 py-1 rounded-md capitalize transition cursor-pointer ${
                        account.skinModel === model
                          ? 'bg-emerald-500/25 text-emerald-300 font-semibold'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {model}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-36 rounded-xl bg-black/40 border border-white/[0.08] flex items-center justify-center overflow-hidden">
                {account.skinUrl ? (
                  <img
                    src={account.skinUrl}
                    alt="Skin preview"
                    className="h-28 w-auto object-contain pixelated"
                  />
                ) : (
                  <div className="text-xs text-zinc-500">Default Steve/Alex skin</div>
                )}
              </div>

              <input
                ref={skinRef}
                type="file"
                accept="image/png"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUploadSkin(f);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => skinRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-zinc-200 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  Pick Skin PNG
                </button>
                {account.skinUrl && (
                  <button
                    onClick={onDeleteSkin}
                    className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                    title="Remove skin"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Cape */}
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-white text-sm">Local Cape PNG</h3>
              <div className="h-36 rounded-xl bg-black/40 border border-white/[0.08] flex items-center justify-center overflow-hidden">
                {account.capeUrl ? (
                  <img
                    src={account.capeUrl}
                    alt="Cape preview"
                    className="h-28 w-auto object-contain pixelated"
                  />
                ) : (
                  <div className="text-xs text-zinc-500">No cape equipped</div>
                )}
              </div>

              <input
                ref={capeRef}
                type="file"
                accept="image/png"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUploadCape(f);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => capeRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-zinc-200 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-indigo-400" />
                  Pick Cape PNG
                </button>
                {account.capeUrl && (
                  <button
                    onClick={onDeleteCape}
                    className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                    title="Remove cape"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Game & Java Tab */}
      {tab === 'game' && (
        <div className="glass-panel rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-white text-sm">Java Runtime</div>
              <div className="text-xs text-zinc-400">
                Status:{' '}
                <span className={systemInfo.javaDetected ? 'text-emerald-400' : 'text-amber-400'}>
                  {systemInfo.javaDetected
                    ? 'Java detected on system'
                    : 'Java not detected (offline preview mode active)'}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Java Executable Path (or &quot;auto&quot;)
            </label>
            <input
              value={settings.javaPath}
              onChange={(e) => onUpdateSettings({ javaPath: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm font-mono text-white"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-zinc-400 mb-1.5">
              <span>Default Memory Allocation</span>
              <span className="text-zinc-200 font-semibold">
                {(settings.defaultRamMb / 1024).toFixed(1)} GB ({settings.defaultRamMb} MB)
              </span>
            </div>
            <input
              type="range"
              min={1024}
              max={16384}
              step={512}
              value={settings.defaultRamMb}
              onChange={(e) => onUpdateSettings({ defaultRamMb: Number(e.target.value) })}
              className="w-full accent-emerald-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Default JVM Arguments
            </label>
            <input
              value={settings.defaultJvmArgs}
              onChange={(e) => onUpdateSettings({ defaultJvmArgs: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-zinc-200"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/[0.07]">
            <div>
              <div className="text-sm font-medium text-white">Show Console on Launch</div>
              <div className="text-xs text-zinc-400">
                Automatically open the live game log drawer when pressing Play.
              </div>
            </div>
            <button
              onClick={() =>
                onUpdateSettings({ showConsoleOnLaunch: !settings.showConsoleOnLaunch })
              }
              className={`w-11 h-6 rounded-full transition relative cursor-pointer ${
                settings.showConsoleOnLaunch ? 'bg-emerald-500' : 'bg-white/15'
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                  settings.showConsoleOnLaunch ? 'left-5.5' : 'left-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* About Tab */}
      {tab === 'about' && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <div>
              <h2 className="font-bold text-white">Horizon Offline Launcher v1.0.0</h2>
              <p className="text-xs text-zinc-400">
                Fork-only updates • Signed releases • Zero Microsoft account requirement
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-black/30 border border-white/[0.06]">
              <div className="text-zinc-500">Platform</div>
              <div className="text-zinc-200 font-mono mt-0.5">
                {systemInfo.platform} ({systemInfo.arch})
              </div>
            </div>
            <div className="p-3 rounded-xl bg-black/30 border border-white/[0.06]">
              <div className="text-zinc-500">Data Directory</div>
              <div className="text-zinc-200 font-mono mt-0.5 truncate" title={systemInfo.dataDir}>
                {systemInfo.dataDir}
              </div>
            </div>
          </div>

          <p className="text-xs text-zinc-500 leading-relaxed">
            Unofficial offline Minecraft launcher inspired by Horizon Offline Launcher. Not
            affiliated with Mojang, Microsoft, or the Horizon authors. No copyrighted Minecraft
            files are bundled — bring your own Minecraft client jar.
          </p>
        </div>
      )}
    </div>
  );
}
