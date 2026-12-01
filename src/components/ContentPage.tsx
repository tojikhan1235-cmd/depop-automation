import { Download, Search, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ContentItem } from '../../shared/types';

interface ContentPageProps {
  category: 'mod' | 'resourcepack' | 'shader';
  title: string;
  subtitle: string;
  items: ContentItem[];
  onToggle: (id: string, data: { enabled?: boolean; installed?: boolean }) => Promise<void>;
  onUpload: (file: File, category: 'mod' | 'resourcepack' | 'shader') => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ContentPage({
  category,
  title,
  subtitle,
  items,
  onToggle,
  onUpload,
  onDelete,
}: ContentPageProps) {
  const [query, setQuery] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = items
    .filter((i) => i.category === category)
    .filter(
      (i) =>
        i.name.toLowerCase().includes(query.toLowerCase()) ||
        i.description.toLowerCase().includes(query.toLowerCase())
    );

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await onUpload(file, category);
    e.target.value = '';
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="text-sm text-zinc-400">{subtitle}</p>
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept={category === 'mod' ? '.jar,.zip' : '.zip'}
            onChange={handleFile}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 text-zinc-100 font-medium text-sm transition cursor-pointer"
          >
            <Upload className="w-4 h-4 text-emerald-400" />
            Import Local File
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${title.toLowerCase()}...`}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400/50"
        />
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="font-semibold text-white text-sm">{item.name}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/[0.06] text-zinc-400 font-mono">
                  v{item.version}
                </span>
                <span className="text-[11px] text-zinc-500">by {item.author}</span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">{item.description}</p>
              <div className="text-[11px] text-zinc-600 font-mono mt-1">
                {item.filename} • {item.sizeKb >= 1024 ? `${(item.sizeKb / 1024).toFixed(1)} MB` : `${item.sizeKb} KB`}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {item.installed ? (
                <>
                  <button
                    onClick={() => onToggle(item.id, { enabled: !item.enabled })}
                    className={`w-11 h-6 rounded-full transition relative cursor-pointer ${
                      item.enabled ? 'bg-emerald-500' : 'bg-white/15'
                    }`}
                    title={item.enabled ? 'Disable' : 'Enable'}
                  >
                    <span
                      className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                        item.enabled ? 'left-5.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onToggle(item.id, { installed: true, enabled: true })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Install
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
