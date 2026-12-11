import React, { useMemo, useState } from 'react';
import {
  Building2,
  ClipboardList,
  Clock,
  History,
  LayoutDashboard,
  Package,
  Plus,
  Settings,
  Siren,
  Users,
} from 'lucide-react';
import { DashboardShell, NavItem } from '../components/DashboardShell';
import { BloodGroupChip, MetricCard, Modal, StatusBadge } from '../components/ui';
import { useEspada } from '../store/EspadaContext';
import { BLOOD_GROUPS, BloodGroup } from '../types/espada';

type Section = 'overview' | 'inventory' | 'requests' | 'donors' | 'profile' | 'settings';

export const BloodBankDashboard: React.FC = () => {
  const {
    bloodBanks,
    requests,
    donors,
    auditEvents,
    updateInventory,
    updateRequestStatus,
    addDonorRecord,
  } = useEspada();

  const bank = bloodBanks[0]; // City Central Blood Bank
  const [section, setSection] = useState<Section>('overview');

  const [invModalOpen, setInvModalOpen] = useState(false);
  const [modalGroup, setModalGroup] = useState<BloodGroup>('O+');
  const [modalUnits, setModalUnits] = useState<number>(10);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [donorName, setDonorName] = useState('');
  const [donorGroup, setDonorGroup] = useState<BloodGroup>('O+');
  const [donorPhone, setDonorPhone] = useState('');
  const donorCity = 'Bengaluru';

  const bankRequests = useMemo(
    () => requests.filter((r) => r.bloodBankId === bank.id),
    [requests, bank.id]
  );

  const pendingCount = useMemo(
    () => bankRequests.filter((r) => r.status === 'Pending').length,
    [bankRequests]
  );

  const totalUnits = useMemo(
    () => BLOOD_GROUPS.reduce((sum, g) => sum + bank.inventory[g].units, 0),
    [bank.inventory]
  );

  const staleCount = useMemo(
    () => BLOOD_GROUPS.filter((g) => bank.inventory[g].stale).length,
    [bank.inventory]
  );

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'inventory', label: 'Blood Inventory', icon: <Package className="w-4 h-4" /> },
    {
      id: 'requests',
      label: 'Requests',
      icon: <ClipboardList className="w-4 h-4" />,
      badge: pendingCount,
    },
    { id: 'donors', label: 'Donor Records', icon: <Users className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <Building2 className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const pageTitles: Record<Section, string> = {
    overview: 'Blood Bank Overview',
    inventory: 'Blood Inventory',
    requests: 'Requests Management',
    donors: 'Donor Records',
    profile: 'Facility Profile',
    settings: 'Account Settings',
  };

  const openEditInventory = (group: BloodGroup) => {
    setModalGroup(group);
    setModalUnits(bank.inventory[group].units);
    setInvModalOpen(true);
  };

  const handleSaveInventory = (e: React.FormEvent) => {
    e.preventDefault();
    updateInventory(bank.id, modalGroup, modalUnits, 'Dr. R. Menon');
    setInvModalOpen(false);
  };

  const handleAddDonor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName.trim() || !donorPhone.trim()) return;
    addDonorRecord({
      name: donorName.trim(),
      group: donorGroup,
      phone: donorPhone.trim(),
      city: donorCity.trim() || 'Bengaluru',
    });
    setDonorName('');
    setDonorPhone('');
  };

  const renderInventoryTable = () => (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div>
          <h2 className="text-title-lg text-on-surface">Blood inventory</h2>
          <p className="text-body-sm text-secondary-text">
            All 8 blood groups. Records older than 12 hours are flagged for staff verification.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border hover:bg-surface-subtle text-label-lg transition-colors duration-state-change"
        >
          <History className="w-4 h-4" aria-hidden="true" />
          <span>View Inventory History</span>
        </button>
      </div>

      <div className="bg-surface-card border border-border rounded-md overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-surface-subtle">
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                Blood Group
              </th>
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                Available Units
              </th>
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                Last Updated
              </th>
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                Availability Status
              </th>
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {BLOOD_GROUPS.map((group) => {
              const item = bank.inventory[group];
              return (
                <tr
                  key={group}
                  className="hover:bg-surface-subtle transition-colors duration-state-change"
                >
                  <td className="px-gutter-md py-gutter-md">
                    <BloodGroupChip group={group} size="md" />
                  </td>
                  <td className="px-gutter-md py-gutter-md text-body-md font-medium text-on-surface tabular-nums">
                    {item.units} units
                  </td>
                  <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-secondary-text tabular-nums">
                    {item.updatedAt}
                  </td>
                  <td className="px-gutter-md py-gutter-md">
                    {item.units <= 3 ? (
                      <StatusBadge variant="danger">Critical Low</StatusBadge>
                    ) : item.stale ? (
                      <StatusBadge variant="warning">Update Needed</StatusBadge>
                    ) : (
                      <StatusBadge variant="primary">Available</StatusBadge>
                    )}
                  </td>
                  <td className="px-gutter-md py-gutter-md text-right">
                    <button
                      type="button"
                      onClick={() => openEditInventory(group)}
                      className="px-gutter-sm py-gutter-xs rounded border border-border bg-surface-card text-on-surface hover:bg-surface-subtle text-label-md transition-colors duration-state-change"
                    >
                      Update Units
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderRequestsTable = () => (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col gap-gutter-xs">
        <h2 className="text-title-lg text-on-surface">Incoming requests</h2>
        <p className="text-body-sm text-secondary-text">
          Confirm physical stock before accepting. Final compatibility testing and blood issuance
          must remain under qualified medical professionals.
        </p>
      </div>

      <div className="bg-surface-card border border-border rounded-md overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-surface-subtle">
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                Request ID
              </th>
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                Patient / Hospital
              </th>
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                Blood Group
              </th>
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">Units</th>
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                Priority
              </th>
              <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                Request Date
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
            {bankRequests.map((req) => (
              <tr
                key={req.id}
                className="hover:bg-surface-subtle transition-colors duration-state-change"
              >
                <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-on-surface tabular-nums">
                  {req.id}
                </td>
                <td className="px-gutter-md py-gutter-md">
                  <div className="text-body-md text-on-surface font-medium">{req.requesterName}</div>
                  {(req.requesterId || req.requesterContact) && (
                    <div className="font-mono text-mono-sm text-secondary-text">
                      {req.requesterId ? `${req.requesterId} · ` : ''}
                      {req.requesterContact ?? ''}
                    </div>
                  )}
                  {req.notes && (
                    <div className="text-body-sm text-secondary-text">{req.notes}</div>
                  )}
                </td>
                <td className="px-gutter-md py-gutter-md">
                  <BloodGroupChip group={req.group} />
                </td>
                <td className="px-gutter-md py-gutter-md text-body-md text-on-surface tabular-nums">
                  {req.units}
                </td>
                <td className="px-gutter-md py-gutter-md">
                  {req.priority === 'Emergency' ? (
                    <StatusBadge variant="danger">Emergency</StatusBadge>
                  ) : (
                    <StatusBadge variant="neutral">Routine</StatusBadge>
                  )}
                </td>
                <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-secondary-text tabular-nums">
                  {req.date}
                </td>
                <td className="px-gutter-md py-gutter-md">
                  {req.status === 'Pending' && <StatusBadge variant="warning">Pending</StatusBadge>}
                  {req.status === 'Accepted' && (
                    <StatusBadge variant="primary">Accepted</StatusBadge>
                  )}
                  {req.status === 'Fulfilled' && (
                    <StatusBadge variant="primary">Fulfilled</StatusBadge>
                  )}
                  {req.status === 'Rejected' && <StatusBadge variant="danger">Rejected</StatusBadge>}
                </td>
                <td className="px-gutter-md py-gutter-md text-right">
                  {req.status === 'Pending' ? (
                    <div className="inline-flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, 'Accepted', 'Dr. R. Menon')}
                        className="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary hover:bg-primary-hover text-label-md"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, 'Rejected', 'Dr. R. Menon')}
                        className="px-gutter-sm py-gutter-xs rounded border border-border bg-surface-card text-on-muted-red hover:bg-muted-red text-label-md"
                      >
                        Reject
                      </button>
                    </div>
                  ) : req.status === 'Accepted' ? (
                    <button
                      type="button"
                      onClick={() => updateRequestStatus(req.id, 'Fulfilled', 'Dr. R. Menon')}
                      className="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary hover:bg-primary-hover text-label-md"
                    >
                      Mark Fulfilled
                    </button>
                  ) : (
                    <span className="text-body-sm text-secondary-text">Processed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <DashboardShell
      portalLabel="Blood Bank Portal"
      navItems={navItems}
      activeSection={section}
      onSelectSection={(id) => setSection(id as Section)}
      pageTitle={pageTitles[section]}
      pageSubtitle={`${bank.name} · ${bank.area}, ${bank.city}`}
      footerMeta={{
        title: bank.name,
        code: bank.licenseCode,
        verifiedLabel: 'Verified Facility',
      }}
      headerAction={
        <button
          type="button"
          onClick={() => openEditInventory('O+')}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-hover text-label-lg transition-colors duration-state-change"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Update Stock</span>
        </button>
      }
    >
      {section === 'overview' && (
        <section className="flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
            <MetricCard
              label="Total blood units"
              value={totalUnits}
              sublabel="across 8 groups"
              icon={<Package className="w-4 h-4 text-primary" aria-hidden="true" />}
            />
            <MetricCard
              label="Active requests"
              value={bankRequests.length}
              sublabel="this week"
              icon={<ClipboardList className="w-4 h-4 text-primary" aria-hidden="true" />}
            />
            <MetricCard
              label="Pending requests"
              value={pendingCount}
              sublabel="awaiting review"
              sublabelTone="danger"
              icon={<Siren className="w-4 h-4 text-blood-red" aria-hidden="true" />}
            />
            <MetricCard
              label="Inventory needing update"
              value={staleCount}
              sublabel="older than 12h"
              sublabelTone="warning"
              icon={<Clock className="w-4 h-4 text-on-warning-muted" aria-hidden="true" />}
            />
          </div>
          {renderInventoryTable()}
          {renderRequestsTable()}
        </section>
      )}

      {section === 'inventory' && <section>{renderInventoryTable()}</section>}
      {section === 'requests' && <section>{renderRequestsTable()}</section>}

      {section === 'donors' && (
        <section className="flex flex-col gap-gutter-lg">
          <form
            onSubmit={handleAddDonor}
            className="bg-surface-card border border-border rounded-md p-gutter-lg grid grid-cols-1 sm:grid-cols-5 gap-gutter-md items-end"
          >
            <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">Donor full name</span>
              <input
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="e.g. Arvind Nair"
                required
                className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-on-surface">Group</span>
              <select
                value={donorGroup}
                onChange={(e) => setDonorGroup(e.target.value as BloodGroup)}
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
              <span className="text-label-md text-on-surface">Mobile</span>
              <input
                type="text"
                value={donorPhone}
                onChange={(e) => setDonorPhone(e.target.value)}
                placeholder="+91 98450 00000"
                required
                className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
              />
            </label>
            <button
              type="submit"
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-hover text-label-lg"
            >
              Register Donor
            </button>
          </form>

          <div className="bg-surface-card border border-border rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-subtle">
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Donor ID
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Name
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Group
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Last Donation
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Donations
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {donors.map((d) => (
                  <tr key={d.id} className="hover:bg-surface-subtle">
                    <td className="px-gutter-md py-gutter-md font-mono text-mono-sm tabular-nums">
                      {d.id}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="text-body-md font-medium text-on-surface">{d.name}</div>
                      <div className="font-mono text-mono-sm text-secondary-text">{d.phone}</div>
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <BloodGroupChip group={d.group} />
                    </td>
                    <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-secondary-text">
                      {d.lastDonation}
                    </td>
                    <td className="px-gutter-md py-gutter-md text-body-md tabular-nums">
                      {d.totalDonations}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      {d.eligible ? (
                        <StatusBadge variant="primary">Eligible</StatusBadge>
                      ) : (
                        <StatusBadge variant="warning">Cooling Period</StatusBadge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(section === 'profile' || section === 'settings') && (
        <section className="bg-surface-card border border-border rounded-md p-gutter-xl flex flex-col gap-gutter-md max-w-2xl">
          <h2 className="text-title-lg text-on-surface">{pageTitles[section]}</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md text-body-md">
            <div>
              <dt className="text-label-md text-secondary-text">Institution</dt>
              <dd className="text-on-surface font-medium mt-0.5">{bank.name}</dd>
            </div>
            <div>
              <dt className="text-label-md text-secondary-text">License Code</dt>
              <dd className="font-mono text-mono-sm text-on-surface mt-0.5">{bank.licenseCode}</dd>
            </div>
            <div>
              <dt className="text-label-md text-secondary-text">Location</dt>
              <dd className="text-on-surface mt-0.5">
                {bank.area}, {bank.city} · {bank.pin}
              </dd>
            </div>
            <div>
              <dt className="text-label-md text-secondary-text">Emergency Desk Phone</dt>
              <dd className="font-mono text-mono-sm text-on-surface mt-0.5">{bank.phone}</dd>
            </div>
          </dl>
        </section>
      )}

      {/* Modal: Update Inventory */}
      <Modal
        open={invModalOpen}
        onClose={() => setInvModalOpen(false)}
        title="Update Blood Inventory"
      >
        <form onSubmit={handleSaveInventory} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Blood Group</span>
            <select
              value={modalGroup}
              onChange={(e) => setModalGroup(e.target.value as BloodGroup)}
              className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md focus:outline-none focus:border-primary"
            >
              {BLOOD_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Available Units</span>
            <input
              type="number"
              min={0}
              value={modalUnits}
              onChange={(e) => setModalUnits(Number(e.target.value))}
              required
              className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md tabular-nums focus:outline-none focus:border-primary"
            />
          </label>
          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
            <button
              type="button"
              onClick={() => setInvModalOpen(false)}
              className="px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border hover:bg-surface-subtle text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-hover text-label-lg"
            >
              Save Stock Update
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Inventory History */}
      <Modal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title="Inventory & Request History"
        maxWidth="lg"
      >
        <ul className="divide-y divide-border text-body-sm max-h-80 overflow-y-auto">
          {auditEvents.slice(0, 12).map((evt) => (
            <li key={evt.id} className="py-gutter-sm flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-secondary-text">{evt.timestamp}</span>
              <span className="text-body-md text-on-surface">{evt.message}</span>
            </li>
          ))}
        </ul>
      </Modal>
    </DashboardShell>
  );
};
