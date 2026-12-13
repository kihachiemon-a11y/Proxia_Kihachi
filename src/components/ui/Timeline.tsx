import { ExternalLink } from 'lucide-react';
import type { TimelineEvent } from '../../data/cases';

interface TimelineProps {
  events: TimelineEvent[];
}

const typeConfig: Record<TimelineEvent['type'], { label: string; color: string; bg: string }> = {
  '5%報告': { label: '5%報告', color: 'text-blue-700', bg: 'bg-blue-50' },
  '公開書簡': { label: '公開書簡', color: 'text-ishare-orange', bg: 'bg-ishare-orange-light' },
  'プレゼン': { label: 'プレゼン', color: 'text-ishare-teal', bg: 'bg-ishare-teal-light' },
  '会社側声明': { label: '会社側声明', color: 'text-gray-700', bg: 'bg-gray-100' },
  'TOB': { label: 'TOB', color: 'text-emerald-700', bg: 'bg-emerald-50' },
  'AGM': { label: 'AGM', color: 'text-blue-700', bg: 'bg-blue-50' },
  'EGM': { label: 'EGM', color: 'text-ishare-orange', bg: 'bg-ishare-orange-light' },
  '訴訟': { label: '訴訟', color: 'text-red-700', bg: 'bg-red-50' },
  '報道': { label: '報道', color: 'text-gray-500', bg: 'bg-gray-100' },
  '合意': { label: '合意', color: 'text-emerald-700', bg: 'bg-emerald-50' },
};

export default function Timeline({ events }: TimelineProps) {
  return (
    <div className="relative">
      <div className="absolute left-[8px] top-0 bottom-0 w-px bg-ishare-border dark:bg-dark-border" />
      <div className="space-y-5">
        {events.map((event, i) => {
          const config = typeConfig[event.type] || typeConfig['報道'];
          return (
            <div key={i} className="relative flex gap-5 pl-9">
              {/* Dot */}
              <div
                className={`absolute left-0 top-1.5 w-4 h-4 rounded-full border-2 flex-shrink-0 ${
                  event.importance === 'major'
                    ? 'border-ishare-teal bg-ishare-teal'
                    : 'border-ishare-border dark:border-dark-border bg-white dark:bg-dark-bg'
                }`}
              />
              {/* Content */}
              <div className="flex-1 min-w-0 bg-white dark:bg-dark-card rounded-ishare border border-ishare-border dark:border-dark-border p-3">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="text-xs font-mono text-ishare-muted dark:text-dark-muted">{event.date}</span>
                  <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${config.bg} ${config.color}`}>
                    {config.label}
                  </span>
                </div>
                <p className="text-sm text-ishare-text dark:text-dark-text leading-relaxed">
                  {event.summary}
                </p>
                {event.sourceUrl && event.sourceUrl !== '#' && (
                  <a
                    href={event.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-ishare-teal hover:underline mt-1"
                  >
                    ソース <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
