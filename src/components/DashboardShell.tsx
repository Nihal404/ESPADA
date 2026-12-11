import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Droplet,
  LogOut,
  Menu,
  RotateCcw,
  X,
} from 'lucide-react';
import { ROLE_PRESETS } from '../data/seed';
import { useEspada } from '../store/EspadaContext';
import { UserRole } from '../types/espada';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

interface DashboardShellProps {
  portalLabel: string;
  navItems: NavItem[];
  activeSection: string;
  onSelectSection: (id: string) => void;
  pageTitle: string;
  pageSubtitle: string;
  headerAction?: React.ReactNode;
  footerMeta?: {
    title: string;
    code: string;
    verifiedLabel?: string;
  };
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  portalLabel,
  navItems,
  activeSection,
  onSelectSection,
  pageTitle,
  pageSubtitle,
  headerAction,
  footerMeta,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { session, signInAsRole, signOut, resetDemoData } = useEspada();
  const navigate = useNavigate();

  const handleRoleSwitch = (role: UserRole) => {
    signInAsRole(role);
    setMobileOpen(false);
    navigate(ROLE_PRESETS[role].defaultRoute);
  };

  const handleSignOut = () => {
    signOut();
    navigate('/sign-in');
  };

  const renderNav = (onAfterSelect?: () => void) => (
    <nav aria-label={`${portalLabel} navigation`} className="flex flex-col gap-gutter-xs">
      {navItems.map((item) => {
        const active = item.id === activeSection;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectSection(item.id);
              onAfterSelect?.();
            }}
            className={`flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded text-label-lg text-left transition-colors duration-state-change ${
              active
                ? 'bg-primary-muted text-on-primary-muted font-medium'
                : 'text-secondary-text hover:bg-surface-subtle hover:text-on-surface'
            }`}
          >
            <span className="flex items-center gap-gutter-sm">
              {item.icon}
              <span>{item.label}</span>
            </span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] px-gutter-xs py-0.5 rounded-full bg-muted-red text-on-muted-red text-label-md tabular-nums">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  const renderFooter = () => (
    <div className="flex flex-col gap-gutter-md p-gutter-lg border-t border-border">
      {footerMeta && (
        <div className="flex flex-col gap-gutter-xs">
          <span className="text-label-md font-medium text-on-surface">{footerMeta.title}</span>
          <span className="font-mono text-mono-sm text-secondary-text tabular-nums">
            {footerMeta.code}
          </span>
          {footerMeta.verifiedLabel && (
            <span className="inline-flex items-center gap-gutter-xs text-label-md text-on-primary-muted mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              {footerMeta.verifiedLabel}
            </span>
          )}
        </div>
      )}

      {/* Subtle Role & Demo Switcher */}
      <div className="pt-gutter-sm border-t border-border flex flex-col gap-gutter-xs">
        <span className="text-label-md text-secondary-text">Switch workspace</span>
        <div className="grid grid-cols-2 gap-gutter-xs">
          {(Object.keys(ROLE_PRESETS) as UserRole[]).map((role) => {
            const isCurrent = session?.role === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => handleRoleSwitch(role)}
                className={`px-gutter-sm py-1 rounded-sm text-label-md border text-left truncate transition-colors duration-state-change ${
                  isCurrent
                    ? 'border-primary bg-primary-muted text-on-primary-muted font-medium'
                    : 'border-border bg-surface-card text-secondary-text hover:text-on-surface hover:bg-surface-subtle'
                }`}
              >
                {ROLE_PRESETS[role].label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between gap-gutter-xs pt-gutter-xs">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-gutter-xs text-label-md text-secondary-text hover:text-on-surface transition-colors duration-state-change"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Reset demo
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-gutter-xs text-label-md text-secondary-text hover:text-on-muted-red transition-colors duration-state-change"
          >
            <LogOut className="w-3 h-3" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface">
      {/* Persistent Left Sidebar (Desktop) / Compact Top Bar (Mobile) */}
      <aside className="bg-surface-card border-b lg:border-b-0 lg:border-r border-border lg:w-60 lg:min-h-screen shrink-0 flex flex-col justify-between">
        <div className="p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <Link
              to="/"
              className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
            >
              <span className="w-8 h-8 rounded bg-primary-muted text-on-primary-muted flex items-center justify-center shrink-0">
                <Droplet className="w-4 h-4 text-primary" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <span className="text-title-md text-on-surface leading-none">ESPADA</span>
                <span className="text-label-md text-secondary-text leading-none mt-gutter-xs">
                  {portalLabel}
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-gutter-sm rounded border border-border text-on-surface hover:bg-surface-subtle transition-colors duration-state-change"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="hidden lg:block">{renderNav()}</div>
        </div>

        <div className="hidden lg:block">{renderFooter()}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-on-surface/40 flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] bg-surface-card border-r border-border h-full flex flex-col justify-between animate-surface-enter overflow-y-auto">
            <div className="p-gutter-md flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between">
                <span className="text-title-md text-on-surface">ESPADA · {portalLabel}</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-gutter-xs rounded text-secondary-text hover:text-on-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNav(() => setMobileOpen(false))}
            </div>
            {renderFooter()}
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-xl">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-border">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="text-headline-lg-mobile md:text-headline-lg text-on-surface">
                {pageTitle}
              </h1>
              <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-sm bg-surface-subtle text-secondary-text border border-border text-label-md">
                Live Workspace
              </span>
            </div>
            <p className="text-body-md text-secondary-text">{pageSubtitle}</p>
          </div>
          {headerAction && <div className="flex items-center gap-gutter-sm">{headerAction}</div>}
        </header>

        {children}
      </main>
    </div>
  );
};
