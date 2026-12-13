import { Link } from 'react-router-dom';
import { ArrowRight, FileText } from 'lucide-react';
import type { Activist } from '../../data/activists';
import ConfidenceBadge from './ConfidenceBadge';

interface ActivistCardProps {
  activist: Activist;
  variant?: 'default' | 'compact';
}

const hostilityConfig: Record<string, { label: string; color: string; bg: string }> = {
  'Very High': { label: 'Very High', color: 'text-red-700', bg: 'bg-red-50' },
  'High': { label: 'High', color: 'text-ishare-orange', bg: 'bg-ishare-orange-light' },
  'Medium': { label: 'Medium', color: 'text-ishare-teal', bg: 'bg-ishare-teal-light' },
  'Low': { label: 'Low', color: 'text-gray-600', bg: 'bg-gray-100' },
};

const strategyColors: Record<string, string> = {
  'Pure Activist': 'bg-ishare-teal-light text-ishare-teal',
  'Engagement': 'bg-blue-50 text-blue-700',
  'Event-Driven': 'bg-ishare-orange-light text-ishare-orange',
  'Activist Short': 'bg-red-50 text-red-700',
  'PE-adjacent': 'bg-gray-100 text-gray-700',
};

export default function ActivistCard({ activist, variant = 'default' }: ActivistCardProps) {
  const hostility = hostilityConfig[activist.hostility] || hostilityConfig['Medium'];

  if (variant === 'compact') {
    return (
      <Link to={`/activists/${activist.id}`} className="flex items-center gap-3 py-2 group">
        <div className="w-8 h-8 bg-ishare-teal-light rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-ishare-teal uppercase">
            {activist.nameEn.charAt(0)}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-ishare-text dark:text-dark-text truncate group-hover:text-ishare-teal transition-colors">
            {activist.nameEn}
          </p>
          <p className="text-xs text-ishare-muted dark:text-dark-muted">{activist.nameJp}</p>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/activists/${activist.id}`} className="block ishare-card group p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-ishare-teal-light rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-base font-bold text-ishare-teal uppercase">
              {activist.nameEn.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-ishare-text dark:text-dark-text group-hover:text-ishare-teal transition-colors leading-snug">
              {activist.nameEn}
            </h3>
            <p className="text-xs text-ishare-muted dark:text-dark-muted">{activist.nameJp}</p>
          </div>
        </div>
        <ConfidenceBadge level={activist.confidence} showLabel={false} />
      </div>

      {/* Strategy & hostility tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${strategyColors[activist.strategy] || 'bg-gray-100 text-gray-700'}`}>
          {activist.strategy}
        </span>
        <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${hostility.bg} ${hostility.color}`}>
          {hostility.label} Hostility
        </span>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-ishare-bg dark:bg-dark-bg rounded-ishare p-2.5">
          <p className="text-xs text-ishare-muted dark:text-dark-muted mb-0.5">AUM (日本)</p>
          <p className="text-sm font-bold text-ishare-teal font-mono">
            {activist.aumJpyOku.toLocaleString()}<span className="text-xs font-normal text-ishare-muted ml-0.5">億円</span>
          </p>
        </div>
        <div className="bg-ishare-bg dark:bg-dark-bg rounded-ishare p-2.5">
          <p className="text-xs text-ishare-muted dark:text-dark-muted mb-0.5">設立</p>
          <p className="text-sm font-bold text-ishare-text dark:text-dark-text">{activist.founded}</p>
        </div>
      </div>

      {/* Recent targets */}
      <div className="mb-4">
        <p className="text-xs text-ishare-muted dark:text-dark-muted mb-1.5">最近の対象</p>
        <p className="text-xs text-ishare-text dark:text-dark-text">
          {activist.notableTargets.slice(0, 3).join(' · ')}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-ishare-border dark:border-dark-border">
        <div className="flex items-center gap-3 text-xs text-ishare-muted dark:text-dark-muted">
          <span>{activist.campaignCount}件</span>
          <span className="flex items-center gap-1">
            <FileText size={11} />
            {activist.deckCount} docs
          </span>
        </div>
        <ArrowRight size={14} className="text-ishare-muted opacity-0 group-hover:opacity-100 group-hover:text-ishare-teal transition-all" />
      </div>
    </Link>
  );
}
