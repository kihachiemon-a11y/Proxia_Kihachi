import type { ConfidenceLevel } from '../../data/activists';

interface ConfidenceBadgeProps {
  level: ConfidenceLevel;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

const config = {
  A: {
    label: '確度A',
    mark: '◎',
    desc: '複数ソースで裏取り済',
    classes: 'bg-ishare-teal-light text-ishare-teal border-transparent',
  },
  B: {
    label: '確度B',
    mark: '○',
    desc: '単一ソースまたは解釈',
    classes: 'bg-ishare-bg text-ishare-muted border-ishare-border dark:bg-dark-bg dark:text-dark-muted dark:border-dark-border',
  },
  C: {
    label: '確度C',
    mark: '△',
    desc: '要追加調査',
    classes: 'bg-ishare-orange-light text-ishare-orange border-transparent',
  },
};

export default function ConfidenceBadge({ level, showLabel = true, size = 'sm' }: ConfidenceBadgeProps) {
  const c = config[level];
  return (
    <span
      className={`inline-flex items-center gap-1 border rounded-full font-sans ${c.classes} ${
        size === 'sm' ? 'text-xs px-2.5 py-0.5' : 'text-xs px-3 py-1'
      }`}
      title={c.desc}
    >
      <span>{c.mark}</span>
      {showLabel && <span>{c.label}</span>}
    </span>
  );
}
