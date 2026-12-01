import { Box, Clock, Play, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { Instance, ModLoader } from '../../shared/types';

interface InstancesPageProps {
  instances: Instance[];
  activeInstanceId: string;
  runningInstanceId: string | null;
  onSelect: (id: string) => void;
  onLaunch: (id: string) => void;
  onCreate: (data: Partial<Instance>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function InstancesPage({
  instances,
  activeInstanceId,
  runningInstanceId,
  onSelect,
  onLaunch,
  onCreate,
  onDelete,
}: InstancesPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [version, setVersion] = useState('26.3');
  const [loader, setLoader] = useState<ModLoader>('horizon-native');
  const [ramMb, setRamMb] = useState(4096);
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onCreate({ name: name.trim(), version, loader, ramMb });
      setName('');
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Instances</h1>
          <p className="text-sm text-zinc-400">
            Isolated offline profiles with their own RAM, loader, and settings.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Instance
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {instances.map((inst) => {
          const isActive = inst.id === activeInstanceId;
          const isRunning = inst.id === runningInstanceId;
          return (
            <div
              key={inst.id}
              onClick={() => onSelect(inst.id)}
              className={`glass-panel rounded-2xl p-5 transition cursor-pointer ${
                isActive ? 'ring-1 ring-emerald-400/50 bg-emerald-500/[0.04]' : 'hover:bg-white/[0.04]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500/20 to-indigo-500/20 border border-white/10 flex items-center justify-center shrink-0">
                    <Box className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">{inst.name}</div>
                    <div className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                      <span>MC {inst.version}</span>
                      <span>•</span>
                      <span className="capitalize">{inst.loader}</span>
                      <span>•</span>
                      <span>{(inst.ramMb / 1024).toFixed(1)} GB</span>
                    </div>
                  </div>
                </div>

                {isActive && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 shrink-0">
                    Active
                  </span>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-white/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{inst.playtimeMinutes} min played</span>
                </div>

                <div className="flex items-center gap-2">
                  {instances.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(inst.id);
                      }}
                      className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                      title="Delete instance"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onLaunch(inst.id);
                    }}
                    disabled={isRunning}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {isRunning ? 'Running' : 'Launch'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Instance Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="glass-panel rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Create Offline Instance</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Instance Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Survival World"
                  className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-emerald-400/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Version</label>
                  <select
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                  >
                    <option value="26.3" className="bg-[#101522]">26.3 (Horizon)</option>
                    <option value="1.21.4" className="bg-[#101522]">1.21.4</option>
                    <option value="1.20.4" className="bg-[#101522]">1.20.4</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Loader</label>
                  <select
                    value={loader}
                    onChange={(e) => setLoader(e.target.value as ModLoader)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                  >
                    <option value="horizon-native" className="bg-[#101522]">Horizon Native</option>
                    <option value="vanilla" className="bg-[#101522]">Vanilla</option>
                    <option value="fabric" className="bg-[#101522]">Fabric</option>
                    <option value="quilt" className="bg-[#101522]">Quilt</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-zinc-400 mb-1">
                  <span>Allocated RAM</span>
                  <span className="text-zinc-200 font-medium">{(ramMb / 1024).toFixed(1)} GB</span>
                </div>
                <input
                  type="range"
                  min={1024}
                  max={16384}
                  step={512}
                  value={ramMb}
                  onChange={(e) => setRamMb(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.06] text-xs font-medium text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Creating...' : 'Create Instance'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
