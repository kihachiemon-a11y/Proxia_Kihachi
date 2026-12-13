import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { Case } from '../../data/cases';
import ConfidenceBadge from './ConfidenceBadge';

interface CaseCardProps {
  c: Case;
  variant?: 'default' | 'compact';
}

const tagColorMap: Record<string, string> = {
  BUYBACK: 'bg-blue-50 text-blue-700',
  CAPEFF: 'bg-ishare-teal-light text-ishare-teal',
  BOARD: 'bg-emerald-50 text-emerald-700',
  PRIVATIZE: 'bg-gray-100 text-gray-700 dark:bg-dark-border dark:text-dark-muted',
  DIVEST: 'bg-ishare-orange-light text-ishare-orange',
  ESG: 'bg-green-50 text-green-700',
  MEDIA: 'bg-ishare-teal-light text-ishare-teal',
  SPINOFF: 'bg-blue-50 text-blue-700',
};

const outcomeConfig: Record<string, { color: string; bg: string }> = {
  '継続中': { color: 'text-ishare-teal', bg: 'bg-ishare-teal-light' },
  'TOB成立': { color: 'text-emerald-700', bg: 'bg-emerald-50' },
  '撤退': { color: 'text-gray-500', bg: 'bg-gray-100' },
  '合意': { color: 'text-emerald-700', bg: 'bg-emerald-50' },
  '係争中': { color: 'text-ishare-orange', bg: 'bg-ishare-orange-light' },
};

// Deterministic thumbnail accent colors per typology
const typologyAccents: Record<string, string> = {
  '変革型': 'from-ishare-teal to-ishare-teal-dark',
  '金融工学型': 'from-blue-700 to-blue-900',
  '象徴型': 'from-ishare-teal to-ishare-teal-mid',
  'イベントドリブン型': 'from-ishare-orange to-orange-700',
  'ガバナンス型': 'from-emerald-600 to-emerald-800',
  '親子上場解消型': 'from-slate-600 to-slate-800',
  'MBO誘発型': 'from-gray-600 to-gray-800',
};

function CardThumbnail({ c }: { c: Case }) {
  const accent = typologyAccents[c.typology[0]] || 'from-ishare-teal to-ishare-teal-dark';
  const outcome = outcomeConfig[c.outcome] || outcomeConfig['継続中'];
  return (
    <div className={`relative h-32 bg-gradient-to-br ${accent} flex items-end p-3 overflow-hidden`}>
      {/* Decorative geometric shapes (Ishare style) */}
      <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
      <div className="absolute top-2 right-6 w-12 h-12 bg-white/10 rounded-full" />
      {/* Category label */}
      <span className="relative z-10 text-xs font-bold text-white/90 bg-black/20 rounded px-2 py-0.5">
        {c.typology[0]}
      </span>
      {/* Outcome badge top-right */}
      <span className={`absolute top-3 right-3 text-xs font-medium px-2.5 py-0.5 rounded-full ${outcome.bg} ${outcome.color}`}>
        {c.outcome}
      </span>
    </div>
  );
}

export default function CaseCard({ c, variant = 'default' }: CaseCardProps) {
  const outcome = outcomeConfig[c.outcome] || outcomeConfig['継続中'];

  if (variant === 'compact') {
    return (
      <Link to={`/cases/${c.slug}`} className="flex items-start gap-3 p-4 bg-white dark:bg-dark-card rounded-card border border-ishare-border dark:border-dark-border hover:border-ishare-teal dark:hover:border-ishare-teal transition-all duration-200 group">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-xs font-medium text-ishare-muted uppercase">{c.activistId}</span>
            <span className="text-ishare-border">×</span>
            <span className="text-xs font-semibold text-ishare-text dark:text-dark-text">{c.targetName}</span>
          </div>
          <p className="text-sm font-medium text-ishare-text dark:text-dark-text line-clamp-2 group-hover:text-ishare-teal transition-colors">
            {c.title}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${outcome.bg} ${outcome.color}`}>
              {c.outcome}
            </span>
            <span className="text-xs text-ishare-muted">{c.publishedAt}</span>
          </div>
        </div>
        <ConfidenceBadge level={c.confidence} showLabel={false} />
      </Link>
    );
  }

  return (
    <Link to={`/cases/${c.slug}`} className="block ishare-card group">
      {/* Thumbnail */}
      <CardThumbnail c={c} />

      {/* Body */}
      <div className="p-4">
        {/* Activist label */}
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-xs font-medium text-ishare-muted uppercase tracking-wide">{c.activistId}</span>
          <span className="text-ishare-border dark:text-dark-border">×</span>
          <span className="text-xs font-semibold text-ishare-text dark:text-dark-text">{c.targetName}</span>
          <span className="text-xs text-ishare-muted">({c.targetTicker})</span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-ishare-text dark:text-dark-text leading-snug mb-3 line-clamp-2 group-hover:text-ishare-teal transition-colors">
          {c.title}
        </h3>

        {/* Tags — Ishare pill style */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {c.tags.slice(0, 3).map((tag) => (
            <span key={tag} className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${tagColorMap[tag] || 'bg-gray-100 text-gray-600'}`}>
              {tag}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-ishare-border dark:border-dark-border">
          <div className="flex items-center gap-2">
            <ConfidenceBadge level={c.confidence} />
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs text-ishare-muted">
              <Heart size={11} /> 0
            </span>
            <span className="text-xs text-ishare-muted">{c.publishedAt}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
