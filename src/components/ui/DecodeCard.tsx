import { Link } from 'react-router-dom';
import { Clock, Heart } from 'lucide-react';
import type { DecodeArticle } from '../../data/decodes';
import ConfidenceBadge from './ConfidenceBadge';

interface DecodeCardProps {
  article: DecodeArticle;
  featured?: boolean;
}

const iqConfig: Record<string, { label: string; color: string; bg: string; gradient: string }> = {
  Beginner: { label: '入門', color: 'text-ishare-teal', bg: 'bg-ishare-teal-light', gradient: 'from-ishare-teal to-ishare-teal-mid' },
  Intermediate: { label: '中級', color: 'text-blue-700', bg: 'bg-blue-50', gradient: 'from-blue-700 to-blue-900' },
  Advanced: { label: '上級', color: 'text-ishare-orange', bg: 'bg-ishare-orange-light', gradient: 'from-ishare-orange to-orange-700' },
};

function ArticleThumbnail({ article }: { article: DecodeArticle }) {
  const iq = iqConfig[article.iqLevel] || iqConfig['Intermediate'];
  return (
    <div className={`relative h-28 bg-gradient-to-br ${iq.gradient} flex items-end p-3 overflow-hidden`}>
      <div className="absolute -top-6 -right-6 w-20 h-20 bg-white/10 rounded-full" />
      <div className="absolute top-3 right-4 w-10 h-10 bg-white/10 rounded-full" />
      <span className="relative z-10 text-xs font-bold text-white/90 bg-black/20 rounded px-2 py-0.5">
        Decode
      </span>
    </div>
  );
}

export default function DecodeCard({ article, featured = false }: DecodeCardProps) {
  const iq = iqConfig[article.iqLevel] || iqConfig['Intermediate'];

  if (featured) {
    return (
      <Link to={`/decode/${article.slug}`} className="block ishare-card group flex flex-col h-full">
        <ArticleThumbnail article={article} />
        <div className="p-4 flex flex-col flex-1">
          {/* Tags */}
          <div className="flex items-center gap-1.5 mb-2.5">
            <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${iq.bg} ${iq.color}`}>
              {iq.label}
            </span>
            <ConfidenceBadge level={article.confidence} />
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-ishare-text dark:text-dark-text leading-snug mb-2 line-clamp-2 group-hover:text-ishare-teal transition-colors flex-1">
            {article.title}
          </h3>

          {/* Excerpt */}
          <p className="text-xs text-ishare-muted dark:text-dark-muted line-clamp-2 mb-3 leading-relaxed">
            {article.excerpt}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-ishare-border dark:border-dark-border mt-auto">
            <div className="flex items-center gap-2 text-xs text-ishare-muted dark:text-dark-muted">
              <span>{article.author}</span>
              <span className="flex items-center gap-0.5">
                <Clock size={10} />
                {article.readingTime}分
              </span>
            </div>
            <span className="flex items-center gap-1 text-xs text-ishare-muted">
              <Heart size={11} /> 0
            </span>
          </div>
        </div>
      </Link>
    );
  }

  // List variant (Ishare media article row style)
  return (
    <Link
      to={`/decode/${article.slug}`}
      className="flex items-start gap-3 py-4 border-b border-ishare-border dark:border-dark-border last:border-0 group"
    >
      {/* Thumbnail (small) */}
      <div className={`flex-shrink-0 w-20 h-14 rounded-ishare bg-gradient-to-br ${iq.gradient} relative overflow-hidden`}>
        <div className="absolute -top-2 -right-2 w-8 h-8 bg-white/10 rounded-full" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
          <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${iq.bg} ${iq.color}`}>
            {iq.label}
          </span>
          <span className="text-xs text-ishare-muted dark:text-dark-muted">{article.publishedAt}</span>
        </div>
        <h3 className="text-sm font-semibold text-ishare-text dark:text-dark-text leading-snug line-clamp-2 group-hover:text-ishare-teal transition-colors mb-1">
          {article.title}
        </h3>
        <div className="flex items-center gap-3">
          {article.tags.slice(0, 2).map((t) => (
            <span key={t} className="ishare-tag text-xs">{t}</span>
          ))}
        </div>
      </div>

      <div className="flex-shrink-0 flex flex-col items-end gap-2 mt-1">
        <ConfidenceBadge level={article.confidence} showLabel={false} />
        <span className="flex items-center gap-1 text-xs text-ishare-muted">
          <Heart size={10} /> 0
        </span>
      </div>
    </Link>
  );
}
