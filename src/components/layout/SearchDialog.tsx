import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Building2, Users, Tag } from 'lucide-react';
import { searchAll } from '../../api';
import type { SearchHit } from '../../domain/types';

export const KIND_META: Record<SearchHit['kind'], { label: string; icon: typeof Search }> = {
  company: { label: '発行体', icon: Building2 },
  activist: { label: 'アクティビスト', icon: Users },
  demand: { label: '要求類型', icon: Tag },
};

export function SearchResults({ hits, activeIndex, onPick }: { hits: SearchHit[]; activeIndex: number; onPick: (h: SearchHit) => void }) {
  let idx = -1;
  const kinds = (['company', 'activist', 'demand'] as SearchHit['kind'][]).filter((k) => hits.some((h) => h.kind === k));
  return (
    <div>
      {kinds.map((k) => {
        const Icon = KIND_META[k].icon;
        return (
          <div key={k} className="py-1">
            <p className="px-3 py-1 text-[11px] text-px-ink3">{KIND_META[k].label}</p>
            {hits
              .filter((h) => h.kind === k)
              .map((h) => {
                idx++;
                const active = idx === activeIndex;
                return (
                  <button
                    key={`${h.kind}-${h.id}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onPick(h)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left ${active ? 'bg-px-brand-wash' : 'hover:bg-px-ground'}`}
                  >
                    <Icon size={15} className="shrink-0 text-px-ink3" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-px-ink">{h.title}</span>
                      <span className="block truncate text-xs text-px-ink3">{h.subtitle}</span>
                    </span>
                  </button>
                );
              })}
          </div>
        );
      })}
    </div>
  );
}

/** Inline search box with suggestions (used on Home hero and the search page). */
export function SearchBox({ autoFocus, size = 'md', placeholder = '発行体名・証券コード・アクティビスト・要求で検索（例：サッポロ、2501）' }: { autoFocus?: boolean; size?: 'md' | 'lg'; placeholder?: string }) {
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const hits = useMemo(() => searchAll(q, 4), [q]);
  const pick = (h: SearchHit) => {
    setQ('');
    navigate(h.href);
  };
  return (
    <div className="relative">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (hits[active]) pick(hits[active]);
          else if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <Search size={size === 'lg' ? 18 : 16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-px-ink3" />
        <input
          autoFocus={autoFocus}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, hits.length - 1));
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            }
          }}
          aria-label="横断検索"
          placeholder={placeholder}
          className={`w-full rounded-lg bg-px-fill pl-10 pr-3 text-px-ink placeholder:text-px-ink3 focus:border-px-brand focus:outline-none focus:ring-2 focus:ring-px-brand/25 ${
            size === 'lg' ? 'h-12 text-[15px]' : 'h-10 text-sm'
          }`}
        />
      </form>
      {focus && q.trim() && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-[60vh] overflow-auto rounded-lg bg-px-fill shadow-lg">
          {hits.length ? (
            <SearchResults hits={hits} activeIndex={active} onPick={pick} />
          ) : (
            <p className="px-3 py-3 text-sm text-px-ink3">「{q}」に一致する発行体・アクティビストはありません。証券コードや別表記でもお試しください。</p>
          )}
          {hits.length > 0 && (
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => navigate(`/search?q=${encodeURIComponent(q.trim())}`)}
              className="block w-full border-t border-px-line px-3 py-2 text-left text-xs text-px-brand hover:bg-px-ground"
            >
              「{q}」の検索結果をすべて見る
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Global ⌘K / Ctrl+K dialog. */
export default function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-px-ink/30 px-4 pt-[12vh]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal aria-label="横断検索" className="mx-auto max-w-2xl rounded-xl bg-white p-3 shadow-2xl">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-xs text-px-ink3">発行体・アクティビスト・要求類型を横断検索</span>
          <button onClick={onClose} aria-label="閉じる" className="rounded p-1 text-px-ink3 hover:bg-px-ground">
            <X size={16} />
          </button>
        </div>
        <SearchBox autoFocus size="lg" />
      </div>
    </div>
  );
}
