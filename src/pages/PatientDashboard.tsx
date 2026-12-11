import React, { useMemo, useState } from 'react';
import { ClipboardList, LayoutDashboard, Search, Siren } from 'lucide-react';
import { DashboardShell, NavItem } from '../components/DashboardShell';
import { BloodGroupChip, MetricCard, Modal, StatusBadge, VerifiedBadge } from '../components/ui';
import { useEspada } from '../store/EspadaContext';
import { BLOOD_GROUPS, BloodGroup, RequestPriority } from '../types/espada';

type Section = 'overview' | 'requests' | 'search';

export const PatientDashboard: React.FC = () => {
  const { session, bloodBanks, requests, submitRequest } = useEspada();
  const [section, setSection] = useState<Section>('overview');

  const patientId = session?.userId ?? 'PAT-2041';
  const patientName = session?.displayName ?? 'Ananya Rao';
  const patientContact = session?.contact ?? '+91 98450 11223 · ananya.rao@example.org';

  const verifiedBanks = useMemo(
    () => bloodBanks.filter((b) => b.verificationStatus === 'Verified'),
    [bloodBanks]
  );

  const myRequests = useMemo(
    () =>
      requests.filter(
        (r) =>
          r.requesterType === 'Patient' &&
          (r.requesterId === patientId ||
            r.requesterName.toLowerCase().includes(patientName.toLowerCase()))
      ),
    [requests, patientId, patientName]
  );

  const [reqOpen, setReqOpen] = useState(false);
  const [reqBankId, setReqBankId] = useState(verifiedBanks[0]?.id ?? '');
  const [reqGroup, setReqGroup] = useState<BloodGroup>('O+');
  const [reqUnits, setReqUnits] = useState(1);
  const [reqHospital, setReqHospital] = useState('');
  const [reqPriority, setReqPriority] = useState<RequestPriority>('Emergency');
  const [reqNotes, setReqNotes] = useState('');

  const [filterGroup, setFilterGroup] = useState<BloodGroup>('O+');

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Patient Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'requests',
      label: 'My Blood Requests',
      icon: <ClipboardList className="w-4 h-4" />,
      badge: myRequests.filter((r) => r.status === 'Pending').length,
    },
    { id: 'search', label: 'Find Blood Banks', icon: <Search className="w-4 h-4" /> },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqHospital.trim() || !reqBankId) return;
    submitRequest({
      requesterName: `${patientName} (Patient)`,
      requesterType: 'Patient',
      requesterId: patientId,
      requesterContact: patientContact,
      hospitalName: reqHospital.trim(),
      bloodBankId: reqBankId,
      group: reqGroup,
      units: reqUnits,
      priority: reqPriority,
      notes: reqNotes.trim() || undefined,
    });
    setReqHospital('');
    setReqNotes('');
    setReqOpen(false);
  };

  return (
    <DashboardShell
      portalLabel="Patient Portal"
      navItems={navItems}
      activeSection={section}
      onSelectSection={(id) => setSection(id as Section)}
      pageTitle="Patient Blood Request Portal"
      pageSubtitle={`${patientName} · Verified Requester (${patientContact})`}
      footerMeta={{
        title: patientName,
        code: `PAT #${patientId}`,
        verifiedLabel: 'Verified Patient Account',
      }}
      headerAction={
        <button
          type="button"
          onClick={() => setReqOpen(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-blood-red text-on-blood-red hover:bg-blood-red-hover text-label-lg transition-colors duration-state-change"
        >
          <Siren className="w-4 h-4" aria-hidden="true" />
          <span>Request Blood</span>
        </button>
      }
    >
      {section === 'overview' && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <MetricCard
            label="My submitted requests"
            value={myRequests.length}
            sublabel="attributed to your ID"
            icon={<ClipboardList className="w-4 h-4 text-primary" />}
          />
          <MetricCard
            label="Pending review"
            value={myRequests.filter((r) => r.status === 'Pending').length}
            sublabel="awaiting blood bank"
            sublabelTone="warning"
            icon={<Siren className="w-4 h-4 text-blood-red" />}
          />
          <MetricCard
            label="Verified blood banks"
            value={verifiedBanks.length}
            sublabel="available in network"
            icon={<Search className="w-4 h-4 text-primary" />}
          />
        </section>
      )}

      {(section === 'overview' || section === 'requests') && (
        <section className="flex flex-col gap-gutter-md">
          <div>
            <h2 className="text-title-lg text-on-surface">My blood requests</h2>
            <p className="text-body-sm text-secondary-text">
              Every request carries your verified Patient ID and contact details for blood bank
              staff.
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
                    Blood Bank
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Admitting Hospital
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Group &amp; Units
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
                {myRequests.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-gutter-md py-gutter-lg text-center text-body-md text-secondary-text"
                    >
                      No blood requests submitted under this account yet.
                    </td>
                  </tr>
                ) : (
                  myRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-surface-subtle">
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm tabular-nums">
                        {req.id}
                      </td>
                      <td className="px-gutter-md py-gutter-md text-body-md font-medium">
                        {req.bloodBankName}
                      </td>
                      <td className="px-gutter-md py-gutter-md text-body-md text-secondary-text">
                        {req.hospitalName}
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <div className="flex items-center gap-gutter-sm">
                          <BloodGroupChip group={req.group} />
                          <span className="tabular-nums">{req.units} units</span>
                        </div>
                      </td>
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(section === 'overview' || section === 'search') && (
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <h2 className="text-title-lg text-on-surface">Verified blood banks</h2>
            <div className="flex items-center gap-gutter-sm">
              <span className="text-label-md text-secondary-text">Group:</span>
              <select
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value as BloodGroup)}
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
                    Location
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                    Available
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {verifiedBanks.map((b) => (
                  <tr key={b.id} className="hover:bg-surface-subtle">
                    <td className="px-gutter-md py-gutter-md">
                      <div className="text-body-md font-medium">{b.name}</div>
                      <VerifiedBadge />
                    </td>
                    <td className="px-gutter-md py-gutter-md text-body-md text-secondary-text">
                      {b.city} · {b.pin}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <BloodGroupChip group={filterGroup} />
                        <span className="tabular-nums font-medium">
                          {b.inventory[filterGroup].units} units
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setReqBankId(b.id);
                          setReqGroup(filterGroup);
                          setReqOpen(true);
                        }}
                        className="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary hover:bg-primary-hover text-label-md"
                      >
                        Request Blood
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal open={reqOpen} onClose={() => setReqOpen(false)} title="Submit Patient Blood Request">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div className="rounded border border-border bg-surface-subtle p-gutter-sm text-body-sm text-secondary-text">
            Requesting as <span className="font-medium text-on-surface">{patientName}</span> (
            <span className="font-mono text-mono-sm">{patientId}</span>)
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Verified Blood Bank</span>
            <select
              value={reqBankId}
              onChange={(e) => setReqBankId(e.target.value)}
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
                max={10}
                value={reqUnits}
                onChange={(e) => setReqUnits(Number(e.target.value))}
                className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md tabular-nums"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Admitting Hospital</span>
            <input
              type="text"
              value={reqHospital}
              onChange={(e) => setReqHospital(e.target.value)}
              placeholder="e.g. Manipal Clinical Centre"
              required
              className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
            />
          </label>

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
            <span className="text-label-lg text-on-surface">Notes (Optional)</span>
            <input
              type="text"
              value={reqNotes}
              onChange={(e) => setReqNotes(e.target.value)}
              placeholder="Ward or clinical details"
              className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
            />
          </label>

          <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
            <button
              type="button"
              onClick={() => setReqOpen(false)}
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
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
};
