import React, { useMemo, useState } from 'react';
import {
  Clock,
  History,
  LayoutDashboard,
  Package,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { DashboardShell, NavItem } from '../components/DashboardShell';
import { MetricCard, StatusBadge } from '../components/ui';
import { useEspada } from '../store/EspadaContext';
import { BLOOD_GROUPS } from '../types/espada';

type Section = 'overview' | 'licenses' | 'audit';

export const AdminDashboard: React.FC = () => {
  const { bloodBanks, requests, auditEvents, setBankVerification } = useEspada();
  const [section, setSection] = useState<Section>('overview');

  const pendingReviews = useMemo(
    () => bloodBanks.filter((b) => b.verificationStatus === 'Pending Review').length,
    [bloodBanks]
  );

  const networkUnits = useMemo(
    () =>
      bloodBanks.reduce(
        (sum, b) => sum + BLOOD_GROUPS.reduce((s, g) => s + b.inventory[g].units, 0),
        0
      ),
    [bloodBanks]
  );

  const staleGroupCount = useMemo(
    () =>
      bloodBanks.reduce(
        (sum, b) => sum + BLOOD_GROUPS.filter((g) => b.inventory[g].stale).length,
        0
      ),
    [bloodBanks]
  );

  const activeEmergencies = useMemo(
    () => requests.filter((r) => r.priority === 'Emergency' && r.status === 'Pending').length,
    [requests]
  );

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Network Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'licenses',
      label: 'License Verification',
      icon: <ShieldCheck className="w-4 h-4" />,
      badge: pendingReviews,
    },
    { id: 'audit', label: 'Audit Trail', icon: <History className="w-4 h-4" /> },
  ];

  return (
    <DashboardShell
      portalLabel="Network Governance"
      navItems={navItems}
      activeSection={section}
      onSelectSection={(id) => setSection(id as Section)}
      pageTitle="ESPADA Network Administration"
      pageSubtitle="Regulatory license verification, stale inventory oversight, and clinical audit trail"
      footerMeta={{
        title: 'A. Deshpande',
        code: 'ADM #ESP-0014',
        verifiedLabel: 'Compliance Officer',
      }}
    >
      {section === 'overview' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
          <MetricCard
            label="Network blood units"
            value={networkUnits}
            sublabel={`across ${bloodBanks.length} banks`}
            icon={<Package className="w-4 h-4 text-primary" />}
          />
          <MetricCard
            label="Pending license reviews"
            value={pendingReviews}
            sublabel="awaiting verification"
            sublabelTone="warning"
            icon={<ShieldCheck className="w-4 h-4 text-on-warning-muted" />}
          />
          <MetricCard
            label="Stale stock flags"
            value={staleGroupCount}
            sublabel="groups > 12h old"
            sublabelTone="warning"
            icon={<Clock className="w-4 h-4 text-on-warning-muted" />}
          />
          <MetricCard
            label="Open emergency requests"
            value={activeEmergencies}
            sublabel="network-wide pending"
            sublabelTone="danger"
            icon={<Siren className="w-4 h-4 text-blood-red" />}
          />
        </section>
      )}

      {(section === 'overview' || section === 'licenses') && (
        <section className="flex flex-col gap-gutter-md">
          <div>
            <h2 className="text-title-lg text-on-surface">Blood bank license directory</h2>
            <p className="text-body-sm text-secondary-text">
              Only Verified institutions appear in public search results.
            </p>
          </div>

          <div className="bg-surface-card border border-border rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-subtle">
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    License Code
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Blood Bank
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Location
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Total Units
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Status
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bloodBanks.map((bank) => {
                  const units = BLOOD_GROUPS.reduce((s, g) => s + bank.inventory[g].units, 0);
                  return (
                    <tr key={bank.id} className="hover:bg-surface-subtle">
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm tabular-nums">
                        {bank.licenseCode}
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <div className="text-body-md font-medium text-on-surface">{bank.name}</div>
                        <div className="font-mono text-mono-sm text-secondary-text">{bank.email}</div>
                      </td>
                      <td className="px-gutter-md py-gutter-md text-body-md text-secondary-text">
                        {bank.city} · {bank.pin}
                      </td>
                      <td className="px-gutter-md py-gutter-md text-body-md tabular-nums">
                        {units} units
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        {bank.verificationStatus === 'Verified' && (
                          <StatusBadge variant="primary">Verified</StatusBadge>
                        )}
                        {bank.verificationStatus === 'Pending Review' && (
                          <StatusBadge variant="warning">Pending Review</StatusBadge>
                        )}
                        {bank.verificationStatus === 'Suspended' && (
                          <StatusBadge variant="danger">Suspended</StatusBadge>
                        )}
                      </td>
                      <td className="px-gutter-md py-gutter-md text-right">
                        <div className="inline-flex items-center gap-gutter-xs">
                          {bank.verificationStatus !== 'Verified' && (
                            <button
                              type="button"
                              onClick={() => setBankVerification(bank.id, 'Verified')}
                              className="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary hover:bg-primary-hover text-label-md"
                            >
                              Verify License
                            </button>
                          )}
                          {bank.verificationStatus === 'Verified' && (
                            <button
                              type="button"
                              onClick={() => setBankVerification(bank.id, 'Suspended')}
                              className="px-gutter-sm py-gutter-xs rounded border border-border text-on-muted-red hover:bg-muted-red text-label-md"
                            >
                              Suspend
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(section === 'overview' || section === 'audit') && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="text-title-lg text-on-surface">Network audit trail</h2>
          <div className="bg-surface-card border border-border rounded-md divide-y divide-border">
            {auditEvents.slice(0, 15).map((evt) => (
              <div
                key={evt.id}
                className="px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <span className="text-body-md text-on-surface">{evt.message}</span>
                  <span className="text-body-sm text-secondary-text">{evt.actor}</span>
                </div>
                <span className="font-mono text-mono-sm text-secondary-text tabular-nums shrink-0">
                  {evt.timestamp}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </DashboardShell>
  );
};
