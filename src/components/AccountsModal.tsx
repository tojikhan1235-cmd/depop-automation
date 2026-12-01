import { Check, Copy, ExternalLink, Loader2, Plus, ShieldCheck, Trash2, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { DeviceCodeSession, PlayerAccount } from '../../shared/types';
import { api } from '../api';

interface AccountsModalProps {
  open: boolean;
  account: PlayerAccount;
  accounts: PlayerAccount[];
  msClientId: string;
  onClose: () => void;
  onAccountsChanged: (account: PlayerAccount, accounts: PlayerAccount[]) => void;
}

export function AccountsModal({
  open,
  account,
  accounts,
  msClientId,
  onClose,
  onAccountsChanged,
}: AccountsModalProps) {
  const [mode, setMode] = useState<'list' | 'microsoft' | 'offline'>('list');
  const [offlineName, setOfflineName] = useState('');
  const [clientIdInput, setClientIdInput] = useState(msClientId);
  const [deviceSession, setDeviceSession] = useState<DeviceCodeSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setClientIdInput(msClientId);
  }, [msClientId]);

  // Poll Microsoft device login while active
  useEffect(() => {
    if (!open || mode !== 'microsoft' || !deviceSession) return;
    const id = setInterval(async () => {
      try {
        const res = await api.pollMicrosoftLogin();
        if (res.status === 'complete') {
          onAccountsChanged(res.account, res.accounts);
          setDeviceSession(null);
          setMode('list');
        }
      } catch (err) {
        setError((err as Error).message);
        setDeviceSession(null);
      }
    }, (deviceSession.interval || 5) * 1000);
    return () => clearInterval(id);
  }, [open, mode, deviceSession, onAccountsChanged]);

  if (!open) return null;

  const startMsLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const session = await api.startMicrosoftLogin(clientIdInput);
      setDeviceSession(session);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const addOffline = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.addOfflineAccount(offlineName);
      onAccountsChanged(res.account, res.accounts);
      setOfflineName('');
      setMode('list');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-panel rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl border border-white/15">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Accounts</h2>
            <p className="text-xs text-zinc-400">
              Sign in with Microsoft for online servers (Hypixel, Realms) or play Offline.
            </p>
          </div>
          <button
            onClick={() => {
              setDeviceSession(null);
              setMode('list');
              onClose();
            }}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-black/40 border border-white/[0.07]">
          <button
            onClick={() => {
              setError(null);
              setMode('list');
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === 'list' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Saved ({accounts.length})
          </button>
          <button
            onClick={() => {
              setError(null);
              setMode('microsoft');
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === 'microsoft'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Microsoft Login
          </button>
          <button
            onClick={() => {
              setError(null);
              setMode('offline');
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === 'offline'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            + Offline Account
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200">
            {error}
          </div>
        )}

        {/* Saved Accounts List */}
        {mode === 'list' && (
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {accounts.map((acc) => {
              const active = acc.id === account.id;
              return (
                <div
                  key={acc.id}
                  onClick={async () => {
                    const res = await api.selectAccount(acc.id);
                    onAccountsChanged(res.account, res.accounts);
                  }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition cursor-pointer ${
                    active
                      ? 'bg-emerald-500/10 border-emerald-400/40'
                      : 'bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/30 to-indigo-500/30 border border-white/15 flex items-center justify-center overflow-hidden shrink-0">
                      {acc.skinUrl ? (
                        <img
                          src={acc.skinUrl}
                          alt={acc.username}
                          className="w-full h-full object-cover pixelated"
                        />
                      ) : (
                        <User className="w-5 h-5 text-emerald-300" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-white truncate">
                          {acc.username}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            acc.type === 'microsoft'
                              ? 'bg-sky-500/20 text-sky-300'
                              : 'bg-zinc-700/70 text-zinc-300'
                          }`}
                        >
                          {acc.type === 'microsoft' ? 'Microsoft' : 'Offline'}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-zinc-500 truncate">{acc.uuid}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {active && <Check className="w-4 h-4 text-emerald-400" />}
                    {accounts.length > 1 && (
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          const res = await api.deleteAccount(acc.id);
                          onAccountsChanged(res.account, res.accounts);
                        }}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Microsoft OAuth Device Code Login */}
        {mode === 'microsoft' && (
          <div className="space-y-4">
            {!deviceSession ? (
              <>
                <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-400/20 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-sky-200">
                    <ShieldCheck className="w-4 h-4 text-sky-400" />
                    <span>Microsoft Account Sign-In (Xbox Live / MSA)</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Uses Microsoft&apos;s official OAuth2 Device Code flow (same as Prism, Lunar,
                    and Dawn). Sign in with your Microsoft account that owns Minecraft: Java Edition
                    to play on online servers like Hypixel.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Azure App Client ID (optional if MS_CLIENT_ID is set)
                  </label>
                  <input
                    value={clientIdInput}
                    onChange={(e) => setClientIdInput(e.target.value)}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-sky-400/60"
                  />
                </div>

                <button
                  onClick={startMsLogin}
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Sign in with Microsoft</span>
                </button>
              </>
            ) : (
              <div className="p-5 rounded-2xl bg-black/40 border border-sky-400/30 text-center space-y-4">
                <div className="text-xs text-zinc-400">Enter this code at Microsoft:</div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl font-mono font-bold tracking-widest text-sky-300">
                    {deviceSession.userCode}
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(deviceSession.userCode);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <a
                  href={deviceSession.verificationUri}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-semibold text-xs"
                >
                  Open {deviceSession.verificationUri}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <div className="flex items-center justify-center gap-2 text-xs text-zinc-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
                  <span>Waiting for Microsoft authorization...</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add Offline Account */}
        {mode === 'offline' && (
          <form onSubmit={addOffline} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Offline Username (3–16 characters)
              </label>
              <input
                required
                value={offlineName}
                onChange={(e) => setOfflineName(e.target.value)}
                maxLength={16}
                placeholder="PlayerName"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white focus:outline-none focus:border-emerald-400/60"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>Add Offline Account</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
