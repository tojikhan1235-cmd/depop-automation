import {
  CheckCircle2,
  ChevronRight,
  Cpu,
  FolderOpen,
  HardDrive,
  Loader2,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type {
  ContentItem,
  DetectedLauncher,
  GameProcessState,
  Instance,
  Language,
  PlayerAccount,
  ResourcesState,
} from '../../shared/types';
import { api } from '../api';
import { t } from '../i18n';

interface HomePageProps {
  account: PlayerAccount;
  resources: ResourcesState;
  instances: Instance[];
  activeInstance: Instance | undefined;
  content: ContentItem[];
  processState: GameProcessState;
  language: Language;
  onSelectInstance: (id: string) => void;
  onPrepare: () => void;
  onUploadJar: (file: File) => Promise<void>;
  onSelectJarPath: (jarPath: string, source: string) => Promise<void>;
  onLaunch: () => void;
  onStop: () => void;
}

export function HomePage({
  account,
  resources,
  instances,
  activeInstance,
  content,
  processState,
  language,
  onSelectInstance,
  onPrepare,
  onUploadJar,
  onSelectJarPath,
  onLaunch,
  onStop,
}: HomePageProps) {
  const dict = t(language);
  const jarInputRef = useRef<HTMLInputElement>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [detected, setDetected] = useState<DetectedLauncher[]>([]);
  const [jarError, setJarError] = useState<string | null>(null);
  const [hudModules, setHudModules] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('horizon-hud-modules');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      fpsBoost: true,
      keystrokes: true,
      toggleSprint: true,
      fullbright: false,
      freelook: true,
      coordinates: true,
    };
  });

  const toggleHud = (key: string) => {
    setHudModules((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('horizon-hud-modules', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const activeIndex = Math.max(
    0,
    instances.findIndex((i) => i.id === activeInstance?.id)
  );
  const indexLabel = String(activeIndex + 1).padStart(2, '0');

  const enabledMods = content.filter((c) => c.category === 'mod' && c.installed && c.enabled).length;
  const enabledShaders = content.filter(
    (c) => c.category === 'shader' && c.installed && c.enabled
  ).length;
  const enabledPacks = content.filter(
    (c) => c.category === 'resourcepack' && c.installed && c.enabled
  ).length;

  const handleScan = async () => {
    setScanOpen(true);
    setScanning(true);
    try {
      const res = await api.scanLaunchers();
      setDetected(res.launchers);
    } finally {
      setScanning(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setJarError(null);
    try {
      await onUploadJar(file);
    } catch (err) {
      setJarError((err as Error).message);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      {/* Cinematic Glass Hero Stage (inspired by editorial glassmorphism reference) */}
      <section className="relative rounded-[28px] glass-panel overflow-visible">
        {/* Background Artwork + Gradient Scrim */}
        <div className="absolute inset-0 rounded-[28px] overflow-hidden">
          <img
            src="/hero-art.png"
            alt="Horizon Minecraft Key Art"
            className="w-full h-full object-cover object-center scale-[1.02] opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0b1018]/90 via-[#0d141d]/45 to-[#0b1018]/90" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090d14]/85 via-transparent to-[#090d14]/35" />

          {/* Subtle concentric editorial rings */}
          <div className="pointer-events-none absolute left-[28%] top-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] rounded-full border border-white/[0.12]" />
          <div className="pointer-events-none absolute left-[28%] top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full border border-white/[0.06]" />
        </div>

        {/* Floating Left-Edge Circular Play / Stop Button */}
        <button
          onClick={processState.running ? onStop : onLaunch}
          title={processState.running ? dict.stop : dict.play}
          className={`hidden md:flex items-center justify-center w-16 h-16 rounded-full absolute -left-7 top-1/2 -translate-y-1/2 z-30 shadow-2xl transition-all duration-200 cursor-pointer border ${
            processState.running
              ? 'bg-rose-500/90 hover:bg-rose-400 border-rose-300/50 text-white shadow-rose-500/40'
              : 'bg-[#0b0e14]/90 hover:bg-emerald-500 border-white/25 hover:border-emerald-300/60 text-white hover:text-zinc-950 hover:scale-105 shadow-black/60'
          }`}
        >
          {processState.running ? (
            <Square className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current ml-0.5" />
          )}
        </button>

        {/* Hero Foreground Grid */}
        <div className="relative z-20 p-7 md:p-10 min-h-[390px] flex flex-col justify-between gap-8">
          {/* Top Row: Wordmark + Minimal Glass Square Badges */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-black tracking-[0.22em] text-white/95 uppercase">
                HORIZON
              </span>
              <span className="h-3.5 w-[1px] bg-white/20" />
              <span className="text-[11px] font-medium tracking-wider text-emerald-300/90 uppercase">
                {account.type === 'microsoft' ? 'Microsoft MSA' : 'Offline Edition'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1.5 rounded-lg glass-btn text-[11px] font-bold tracking-wider text-white/90">
                {activeInstance?.version ?? '26.3'}
              </span>
              <span className="px-2.5 py-1.5 rounded-lg glass-btn text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
                {activeInstance?.loader ?? 'native'}
              </span>
              <span className="px-2.5 py-1.5 rounded-lg glass-btn text-[11px] font-bold tracking-wider text-white/80">
                {((activeInstance?.ramMb ?? 4096) / 1024).toFixed(0)}GB
              </span>
            </div>
          </div>

          {/* Middle Row: Editorial Title + Right-Side Numbered Instance Stack */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4 md:pl-4">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white uppercase leading-[0.95] drop-shadow-lg">
                {activeInstance?.name ?? 'HORIZON 26.3'}
              </h1>
              <p className="text-sm text-zinc-200/85 max-w-md leading-relaxed">
                {account.type === 'microsoft'
                  ? `Signed in as ${account.username} via Microsoft. Ready for Hypixel, Realms, and modded singleplayer.`
                  : dict.noAccountNotice}
              </p>

              {/* Glass Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {processState.running ? (
                  <button
                    onClick={onStop}
                    className="inline-flex items-center gap-2.5 px-7 py-3 rounded-2xl bg-rose-500/85 hover:bg-rose-400 border border-rose-300/40 backdrop-blur-xl text-white font-bold text-sm shadow-xl shadow-rose-500/25 transition cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    <span>{dict.stop}</span>
                  </button>
                ) : (
                  <button
                    onClick={onLaunch}
                    className="inline-flex items-center gap-2.5 px-8 py-3 rounded-2xl glass-btn-primary text-zinc-950 font-bold text-sm cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{dict.play}</span>
                  </button>
                )}

                <button
                  onClick={onPrepare}
                  disabled={resources.preparing}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl glass-btn text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  {resources.preparing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-300" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-300" />
                  )}
                  <span>{resources.prepared ? 'Resources Ready' : dict.prepare}</span>
                </button>
              </div>
            </div>

            {/* Right-Side Numbered Instance Stack (01, 02, 03...) */}
            <div className="lg:col-span-5 flex flex-col gap-2.5 lg:-mr-6">
              {instances.slice(0, 4).map((inst, idx) => {
                const isActive = inst.id === activeInstance?.id;
                const num = String(idx + 1).padStart(2, '0');
                return (
                  <button
                    key={inst.id}
                    onClick={() => onSelectInstance(inst.id)}
                    className={`group flex items-center justify-end gap-3.5 text-right transition-all cursor-pointer ${
                      isActive ? 'translate-x-[-4px]' : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold tracking-wider text-white/95">{num}</div>
                      <div className="text-xs font-medium text-zinc-300 truncate max-w-[150px]">
                        {inst.name}
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        MC {inst.version} • {inst.loader}
                      </div>
                    </div>
                    <div
                      className={`w-28 h-14 rounded-xl overflow-hidden shrink-0 border transition-all relative ${
                        isActive
                          ? 'border-emerald-400/70 shadow-lg shadow-emerald-500/20 scale-[1.03]'
                          : 'border-white/15 group-hover:border-white/35'
                      }`}
                    >
                      <img
                        src="/hero-art.png"
                        alt={inst.name}
                        className="w-full h-full object-cover opacity-75 group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#090d14]/80 via-transparent to-emerald-500/20" />
                      {inst.badge && (
                        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/65 backdrop-blur-md text-[9px] font-bold text-emerald-300 uppercase tracking-wider">
                          {inst.badge}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Row: Editorial Index Number + Status */}
          <div className="flex items-end justify-between pt-2 md:pl-4">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-black tracking-tighter text-white leading-none">
                {indexLabel}
              </span>
              <span className="text-xs font-bold tracking-[0.18em] text-zinc-300 uppercase flex items-center gap-1">
                MC {activeInstance?.version ?? '26.3'} • {activeInstance?.playtimeMinutes ?? 0}M PLAYED
                <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-[11px] text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{enabledMods} Mods • {enabledShaders} Shader • {enabledPacks} Pack</span>
            </div>
          </div>
        </div>
      </section>

      {/* Glass Resources & Jar Bar */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                resources.prepared
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                  : 'bg-white/[0.06] text-zinc-300 border border-white/15'
              }`}
            >
              {resources.prepared ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <HardDrive className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-white text-sm">{dict.resources}</h2>
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${
                    resources.prepared
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/25'
                      : resources.preparing
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : 'bg-white/[0.08] text-zinc-300'
                  }`}
                >
                  {resources.prepared
                    ? dict.prepared
                    : resources.preparing
                      ? dict.preparing
                      : resources.stage}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                {resources.jar ? (
                  <>
                    Using <span className="text-zinc-200 font-mono">{resources.jar.filename}</span>{' '}
                    ({resources.jar.source}) • SHA-256:{' '}
                    <span className="font-mono text-zinc-500">
                      {resources.jar.sha256.slice(0, 12)}…
                    </span>
                  </>
                ) : (
                  'Auto-detects your Minecraft jar across Official, TLauncher, Prism, MultiMC, Modrinth, Dawn & SKLauncher.'
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={jarInputRef}
              type="file"
              accept=".jar"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={handleScan}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-btn text-xs font-medium text-zinc-100 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-emerald-300" />
              {dict.scanLaunchers}
            </button>
            <button
              onClick={() => jarInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-btn text-xs font-medium text-zinc-100 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-cyan-300" />
              {dict.chooseJar}
            </button>
            <button
              onClick={onPrepare}
              disabled={resources.preparing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl glass-btn-primary text-xs font-bold text-zinc-950 cursor-pointer disabled:opacity-50"
            >
              {resources.preparing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              {resources.preparing ? dict.preparing : dict.prepare}
            </button>
          </div>
        </div>

        {jarError && <div className="text-xs text-rose-400">{jarError}</div>}

        {(resources.preparing || (resources.progress > 0 && resources.progress < 100)) && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-zinc-300">
              <span>{resources.stage}</span>
              <span className="font-mono">{resources.progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
                style={{ width: `${resources.progress}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Compact Glass Telemetry Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 mb-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>Runtime &amp; Memory</span>
          </div>
          <div className="text-xl font-bold text-white">
            {((activeInstance?.ramMb ?? 4096) / 1024).toFixed(1)} GB RAM
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {activeInstance?.resolutionWidth ?? 1280}×{activeInstance?.resolutionHeight ?? 720} •{' '}
            {activeInstance?.loader ?? 'horizon-native'}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 mb-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Active Add-ons</span>
          </div>
          <div className="text-xl font-bold text-white">
            {enabledMods} Mods • {enabledShaders} Shader
          </div>
          <div className="text-xs text-zinc-400 mt-1">
            {enabledPacks} Resource pack{enabledPacks === 1 ? '' : 's'} enabled
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 mb-2">
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span>Active Account</span>
          </div>
          <div className="text-xl font-bold text-white truncate">{account.username}</div>
          <div className="text-xs text-zinc-400 mt-1 font-mono truncate" title={account.uuid}>
            {account.type === 'microsoft' ? 'Microsoft MSA' : 'Offline'} • {account.uuid.slice(0, 12)}…
          </div>
        </div>
      </section>

      {/* Client HUD & Performance Modules (Lunar / Dawn style) */}
      <section className="glass-panel rounded-2xl p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-white text-sm">Client HUD &amp; FPS Modules</h2>
            <p className="text-xs text-zinc-400">
              Built-in Lunar / Dawn-style overlays and performance tweaks applied on launch.
            </p>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
            {Object.values(hudModules).filter(Boolean).length} Active
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {(
            [
              ['fpsBoost', 'FPS Boost'],
              ['keystrokes', 'Keystrokes'],
              ['toggleSprint', 'Toggle Sprint'],
              ['fullbright', 'Fullbright'],
              ['freelook', 'Freelook'],
              ['coordinates', 'Coordinates'],
            ] as const
          ).map(([key, label]) => {
            const on = Boolean(hudModules[key]);
            return (
              <button
                key={key}
                onClick={() => toggleHud(key)}
                className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  on
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 shadow-sm shadow-emerald-500/15'
                    : 'bg-white/[0.03] border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.06]'
                }`}
              >
                <span className="truncate">{label}</span>
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    on ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-zinc-600'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Auto-Detect Launchers Modal */}
      {scanOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl w-full max-w-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Auto-Detect Minecraft Jars</h3>
                <p className="text-xs text-zinc-400">
                  Scanning Official, TLauncher, Prism, MultiMC, Modrinth, AstralRinth, ATLauncher,
                  GDLauncher, Dawn &amp; SKLauncher
                </p>
              </div>
              <button
                onClick={() => setScanOpen(false)}
                className="p-2 rounded-xl glass-btn text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {scanning ? (
              <div className="py-10 flex flex-col items-center gap-2 text-zinc-400 text-sm">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                <span>Scanning local launcher directories...</span>
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                {detected.map((item) => (
                  <div
                    key={item.name}
                    className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100">{item.name}</div>
                      <div className="text-[11px] text-zinc-500 font-mono truncate">{item.path}</div>
                    </div>
                    {item.jarsFound.length > 0 ? (
                      <button
                        onClick={async () => {
                          await onSelectJarPath(item.jarsFound[0], item.name);
                          setScanOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-lg glass-btn-primary text-zinc-950 text-xs font-bold cursor-pointer shrink-0"
                      >
                        Use Jar
                      </button>
                    ) : (
                      <span className="text-[11px] text-zinc-500 shrink-0">
                        {item.found ? 'No jars' : 'Not found'}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-white/[0.08]">
              <button
                onClick={() => {
                  setScanOpen(false);
                  jarInputRef.current?.click();
                }}
                className="px-4 py-2 rounded-xl glass-btn text-xs font-medium text-zinc-100 cursor-pointer"
              >
                Pick custom .jar file…
              </button>
              <button
                onClick={() => setScanOpen(false)}
                className="px-4 py-2 rounded-xl glass-btn-primary text-zinc-950 text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
