import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { BloodGroup } from '../types/espada';

export const BloodGroupChip: React.FC<{ group: BloodGroup; size?: 'sm' | 'md' }> = ({
  group,
  size = 'sm',
}) => (
  <span
    className={`inline-flex items-center justify-center rounded-sm bg-muted-red text-on-muted-red font-medium tabular-nums ${
      size === 'md' ? 'px-gutter-sm py-gutter-xs text-label-lg' : 'px-gutter-sm py-0.5 text-label-md'
    }`}
  >
    {group}
  </span>
);

export const StatusBadge: React.FC<{
  variant: 'primary' | 'danger' | 'warning' | 'neutral';
  children: React.ReactNode;
  icon?: React.ReactNode;
}> = ({ variant, children, icon }) => {
  const styles = {
    primary: 'bg-primary-muted text-on-primary-muted',
    danger: 'bg-muted-red text-on-muted-red',
    warning: 'bg-warning-muted text-on-warning-muted',
    neutral: 'bg-surface-subtle text-secondary-text border border-border',
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-sm text-label-md font-medium ${styles}`}
    >
      {icon}
      {children}
    </span>
  );
};

export const VerifiedBadge: React.FC<{ label?: string }> = ({ label = 'Verified' }) => (
  <span className="inline-flex items-center gap-gutter-xs text-label-md text-on-primary-muted font-medium">
    <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
    <span>{label}</span>
  </span>
);

export const MetricCard: React.FC<{
  label: string;
  value: string | number;
  sublabel: string;
  sublabelTone?: 'neutral' | 'danger' | 'warning' | 'primary';
  icon: React.ReactNode;
}> = ({ label, value, sublabel, sublabelTone = 'neutral', icon }) => {
  const toneClass = {
    neutral: 'text-secondary-text',
    danger: 'text-on-muted-red',
    warning: 'text-on-warning-muted',
    primary: 'text-on-primary-muted',
  }[sublabelTone];

  return (
    <article className="bg-surface-card border border-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm h-full">
      <header className="flex items-center justify-between gap-gutter-sm">
        <h2 className="text-label-lg text-secondary-text font-medium">{label}</h2>
        {icon}
      </header>
      <div className="flex items-baseline gap-gutter-sm">
        <span className="text-headline-lg-mobile md:text-headline-lg text-on-surface tabular-nums">
          {value}
        </span>
        <span className={`text-body-sm ${toneClass}`}>{sublabel}</span>
      </div>
    </article>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidth?: 'md' | 'lg';
  children: React.ReactNode;
}> = ({ open, onClose, title, maxWidth = 'md', children }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`bg-surface-card border border-border rounded-lg w-full ${
          maxWidth === 'lg' ? 'max-w-lg' : 'max-w-md'
        } p-gutter-lg flex flex-col gap-gutter-md animate-surface-enter`}
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <h2 className="text-title-lg text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-gutter-xs rounded text-secondary-text hover:text-on-surface hover:bg-surface-subtle transition-colors duration-state-change"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
