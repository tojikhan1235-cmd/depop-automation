import { Copy, Play, Plus, Server, Trash2, Wifi, X } from 'lucide-react';
import { useState } from 'react';
import type { ServerEntry } from '../../shared/types';

interface ServersPageProps {
  servers: ServerEntry[];
  onAdd: (data: { name: string; address: string; port: number }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onJoin: (address: string) => void;
}

export function ServersPage({ servers, onAdd, onDelete, onJoin }: ServersPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [port, setPort] = useState(25565);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) return;
    await onAdd({ name: name.trim() || address.trim(), address: address.trim(), port });
    setName('');
    setAddress('');
    setPort(25565);
    setModalOpen(false);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Offline Servers</h1>
          <p className="text-sm text-zinc-400">
            Connect to any <code className="text-emerald-300">online-mode=false</code> or LAN
            Minecraft 26.3 server without a Microsoft account.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Server
        </button>
      </div>

      <div className="space-y-3">
        {servers.map((srv) => {
          const fullAddr = srv.port === 25565 ? srv.address : `${srv.address}:${srv.port}`;
          return (
            <div
              key={srv.id}
              className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-400/20 flex items-center justify-center shrink-0">
                  <Server className="w-5 h-5 text-indigo-400" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-white">{srv.name}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                      offline-mode
                    </span>
                    <span className="text-[11px] text-zinc-500 font-mono">{fullAddr}</span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">{srv.motd}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-[11px] text-zinc-500">
                    <span>
                      {srv.playersOnline}/{srv.playersMax} players
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <Wifi className="w-3 h-3" />
                      {srv.pingMs} ms
                    </span>
                    <span>•</span>
                    <span>MC {srv.version}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => navigator.clipboard.writeText(fullAddr)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                  title="Copy address"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(srv.id)}
                  className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                  title="Remove server"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onJoin(fullAddr)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Join
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAdd}
            className="glass-panel rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Add Offline Server</h3>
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
                <label className="block text-xs font-medium text-zinc-400 mb-1">Server Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Offline SMP"
                  className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Address / IP</label>
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="play.example.com"
                    className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">Port</label>
                  <input
                    type="number"
                    value={port}
                    onChange={(e) => setPort(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                  />
                </div>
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
                className="px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 text-xs font-semibold cursor-pointer"
              >
                Add Server
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
