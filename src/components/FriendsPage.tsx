import { Check, Copy, Link2, Play, Radio, RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface FriendsPageProps {
  inviteCode: string | null;
  lanEnabled: boolean;
  onGenerateInvite: () => Promise<void>;
  onToggleLan: (enabled: boolean) => Promise<void>;
  onJoinInvite: (code: string) => void;
}

export function FriendsPage({
  inviteCode,
  lanEnabled,
  onGenerateInvite,
  onToggleLan,
  onJoinInvite,
}: FriendsPageProps) {
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!inviteCode) return;
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Play with Friends</h1>
        <p className="text-sm text-zinc-400">
          Host a world with an invite code or play over LAN — no Microsoft account needed.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Host via Invite Code */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-white font-semibold">
            <Link2 className="w-5 h-5 text-emerald-400" />
            <span>Your Invite Code</span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Share this code with friends so they can join your active singleplayer world directly.
          </p>

          <div className="flex items-center gap-2">
            <div className="flex-1 px-4 py-3 rounded-xl bg-black/40 border border-white/10 font-mono text-sm text-emerald-300 tracking-wider">
              {inviteCode ?? 'No code generated yet'}
            </div>
            {inviteCode && (
              <button
                onClick={handleCopy}
                className="p-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 transition cursor-pointer"
                title="Copy invite code"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>

          <button
            onClick={onGenerateInvite}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {inviteCode ? 'Regenerate Invite Code' : 'Generate Invite Code'}
          </button>
        </div>

        {/* Join via Invite Code */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-white font-semibold">
            <Play className="w-5 h-5 text-indigo-400" />
            <span>Join a Friend</span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Paste a friend&apos;s Horizon invite code (e.g. <span className="font-mono text-zinc-300">HRZ-A1B2-C3D4</span>) to launch and connect immediately.
          </p>

          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="HRZ-XXXX-XXXX"
            className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 font-mono text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400/60"
          />

          <button
            onClick={() => joinCode.trim() && onJoinInvite(joinCode.trim())}
            disabled={!joinCode.trim()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-40"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Launch &amp; Connect
          </button>
        </div>
      </div>

      {/* LAN Discovery */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/20 flex items-center justify-center">
            <Radio className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="font-semibold text-white text-sm">LAN World Broadcast</div>
            <div className="text-xs text-zinc-400">
              Automatically discover and announce offline worlds on your local network.
            </div>
          </div>
        </div>
        <button
          onClick={() => onToggleLan(!lanEnabled)}
          className={`w-12 h-6 rounded-full transition relative cursor-pointer ${
            lanEnabled ? 'bg-emerald-500' : 'bg-white/15'
          }`}
        >
          <span
            className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
              lanEnabled ? 'left-6.5' : 'left-0.5'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
