import React, { useMemo, useState } from 'react';
import { Building2, ClipboardList, LayoutDashboard, Search, Siren } from 'lucide-react';
import { DashboardShell, NavItem } from '../components/DashboardShell';
import { BloodGroupChip, MetricCard, Modal, StatusBadge, VerifiedBadge } from '../components/ui';
import { useEspada } from '../store/EspadaContext';
import { BLOOD_GROUPS, BloodGroup, RequestPriority } from '../types/espada';

type Section = 'overview' | 'network-stock' | 'requisitions';

export const HospitalDashboard: React.FC = () => {
  const { bloodBanks, requests, submitRequest } = useEspada();
  const [section, setSection] = useState<Section>('overview');

  const [groupFilter, setGroupFilter] = useState<BloodGroup>('O-');
  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [selectedBankId, setSelectedBankId] = useState(bloodBanks[0]?.id ?? '');
  const [reqGroup, setReqGroup] = useState<BloodGroup>('O-');
  const [reqUnits, setReqUnits] = useState(2);
  const [reqPriority, setReqPriority] = useState<RequestPriority>('Emergency');
  const [reqNotes, setReqNotes] = useState('');

  const verifiedBanks = useMemo(
    () => bloodBanks.filter((b) => b.verificationStatus === 'Verified'),
    [bloodBanks]
  );

  const hospitalRequests = useMemo(
    () => requests.filter((r) => r.requesterType === 'Hospital'),
    [requests]
  );

  const pendingEmergency = hospitalRequests.filter(
    (r) => r.priority === 'Emergency' && r.status === 'Pending'
  ).length;

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Procurement Desk', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'network-stock', label: 'Regional Stock', icon: <Search className="w-4 h-4" /> },
    {
      id: 'requisitions',
      label: 'Requisitions',
      icon: <ClipboardList className="w-4 h-4" />,
      badge: hospitalRequests.filter((r) => r.status === 'Pending').length,
    },
  ];

  const handleOpenRequest = (bankId: string, group: BloodGroup) => {
    setSelectedBankId(bankId);
    setReqGroup(group);
    setReqModalOpen(true);
  };

  const handleSubmitRequisition = (e: React.FormEvent) => {
    e.preventDefault();
    submitRequest({
      requesterName: "St. Martha's Hospital (Clinical Desk)",
      requesterType: 'Hospital',
      hospitalName: "St. Martha's Hospital",
      bloodBankId: selectedBankId,
      group: reqGroup,
      units: reqUnits,
      priority: reqPriority,
      notes: reqNotes.trim() || 'Clinical requisition via ESPADA Hospital Portal',
    });
    setReqNotes('');
    setReqModalOpen(false);
  };

  return (
    <DashboardShell
      portalLabel="Hospital Portal"
      navItems={navItems}
      activeSection={section}
      onSelectSection={(id) => setSection(id as Section)}
      pageTitle="Hospital Blood Procurement"
      pageSubtitle="St. Martha's Hospital · Trauma & Surgical Requisition Desk"
      footerMeta={{
        title: "St. Martha's Hospital",
        code: 'HOSP #KA-2026-0092',
        verifiedLabel: 'Authorized Clinical Partner',
      }}
      headerAction={
        <button
          type="button"
          onClick={() => handleOpenRequest(verifiedBanks[0]?.id ?? '', 'O-')}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-blood-red text-on-blood-red hover:bg-blood-red-hover text-label-lg transition-colors duration-state-change"
        >
          <Siren className="w-4 h-4" aria-hidden="true" />
          <span>Submit Emergency Request</span>
        </button>
      }
    >
      {(section === 'overview' || section === 'network-stock') && (
        <section className="flex flex-col gap-gutter-xl">
          {section === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <MetricCard
                label="Verified blood banks"
                value={verifiedBanks.length}
                sublabel="online in network"
                icon={<Building2 className="w-4 h-4 text-primary" />}
              />
              <MetricCard
                label="Active requisitions"
                value={hospitalRequests.length}
                sublabel="tracked in audit trail"
                icon={<ClipboardList className="w-4 h-4 text-primary" />}
              />
              <MetricCard
                label="Pending emergency"
                value={pendingEmergency}
                sublabel="awaiting confirmation"
                sublabelTone="danger"
                icon={<Siren className="w-4 h-4 text-blood-red" />}
              />
            </div>
          )}

          {/* Regional Stock Lookup */}
          <div className="flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="text-title-lg text-on-surface">Regional verified stock</h2>
                <p className="text-body-sm text-secondary-text">
                  Filter live unit availability across licensed blood banks.
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <span className="text-label-md text-secondary-text">Blood group:</span>
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value as BloodGroup)}
                  className="px-gutter-md py-gutter-xs rounded border border-border bg-surface-card text-body-md"
                >
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-surface-card border border-border rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle">
                    <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                      Blood Bank
                    </th>
                    <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                      City
                    </th>
                    <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                      Group &amp; Units
                    </th>
                    <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                      Last Updated
                    </th>
                    <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {verifiedBanks.map((bank) => {
                    const stock = bank.inventory[groupFilter];
                    return (
                      <tr key={bank.id} className="hover:bg-surface-subtle">
                        <td className="px-gutter-md py-gutter-md">
                          <div className="text-body-md font-medium text-on-surface">{bank.name}</div>
                          <VerifiedBadge />
                        </td>
                        <td className="px-gutter-md py-gutter-md text-body-md text-secondary-text">
                          {bank.city} · {bank.pin}
                        </td>
                        <td className="px-gutter-md py-gutter-md">
                          <div className="flex items-center gap-gutter-sm">
                            <BloodGroupChip group={groupFilter} />
                            <span className="text-body-md font-medium tabular-nums">
                              {stock.units} units
                            </span>
                          </div>
                        </td>
                        <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-secondary-text">
                          {stock.updatedAt}
                        </td>
                        <td className="px-gutter-md py-gutter-md text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenRequest(bank.id, groupFilter)}
                            className="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary hover:bg-primary-hover text-label-md"
                          >
                            Request Units
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {(section === 'overview' || section === 'requisitions') && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="text-title-lg text-on-surface">Hospital requisitions</h2>
          <div className="bg-surface-card border border-border rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-subtle">
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Request ID
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Blood Bank
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Group
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Units
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Priority
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {hospitalRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-surface-subtle">
                    <td className="px-gutter-md py-gutter-md font-mono text-mono-sm tabular-nums">
                      {req.id}
                    </td>
                    <td className="px-gutter-md py-gutter-md text-body-md font-medium">
                      {req.bloodBankName}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <BloodGroupChip group={req.group} />
                    </td>
                    <td className="px-gutter-md py-gutter-md tabular-nums">{req.units}</td>
                    <td className="px-gutter-md py-gutter-md">
                      <StatusBadge variant={req.priority === 'Emergency' ? 'danger' : 'neutral'}>
                        {req.priority}
                      </StatusBadge>
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <StatusBadge
                        variant={
                          req.status === 'Pending'
                            ? 'warning'
                            : req.status === 'Rejected'
                              ? 'danger'
                              : 'primary'
                        }
                      >
                        {req.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal
        open={reqModalOpen}
        onClose={() => setReqModalOpen(false)}
        title="Submit Clinical Requisition"
      >
        <form onSubmit={handleSubmitRequisition} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Blood Bank</span>
            <select
              value={selectedBankId}
              onChange={(e) => setSelectedBankId(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
            >
              {verifiedBanks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.city})
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-lg text-on-surface">Blood Group</span>
              <select
                value={reqGroup}
                onChange={(e) => setReqGroup(e.target.value as BloodGroup)}
                className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
              >
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-lg text-on-surface">Units</span>
              <input
                type="number"
                min={1}
                max={20}
                value={reqUnits}
                onChange={(e) => setReqUnits(Number(e.target.value))}
                className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md tabular-nums"
              />
            </label>
          </div>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Priority</span>
            <select
              value={reqPriority}
              onChange={(e) => setReqPriority(e.target.value as RequestPriority)}
              className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
            >
              <option value="Emergency">Emergency</option>
              <option value="Routine">Routine</option>
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Ward / Cross-match Note</span>
            <input
              type="text"
              value={reqNotes}
              onChange={(e) => setReqNotes(e.target.value)}
              placeholder="e.g. Trauma Bay 2, sample dispatched"
              className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
            />
          </label>
          <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
            <button
              type="button"
              onClick={() => setReqModalOpen(false)}
              className="px-gutter-md py-gutter-sm rounded border border-border text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-gutter-md py-gutter-sm rounded text-label-lg ${
                reqPriority === 'Emergency'
                  ? 'bg-blood-red text-on-blood-red hover:bg-blood-red-hover'
                  : 'bg-primary text-on-primary hover:bg-primary-hover'
              }`}
            >
              Submit Requisition
            </button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
};
