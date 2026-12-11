import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, HeartHandshake, LayoutDashboard, Plus } from 'lucide-react';
import { DashboardShell, NavItem } from '../components/DashboardShell';
import { BloodGroupChip, MetricCard, Modal, StatusBadge, VerifiedBadge } from '../components/ui';
import { useEspada } from '../store/EspadaContext';
import { BloodGroup } from '../types/espada';

type Section = 'overview' | 'appointments';

export const DonorDashboard: React.FC = () => {
  const { bloodBanks, appointments, bookAppointment, cancelAppointment } = useEspada();
  const [section, setSection] = useState<Section>('overview');

  const verifiedBanks = useMemo(
    () => bloodBanks.filter((b) => b.verificationStatus === 'Verified'),
    [bloodBanks]
  );

  const [bookOpen, setBookOpen] = useState(false);
  const [bankId, setBankId] = useState(verifiedBanks[0]?.id ?? '');
  const [date, setDate] = useState('18 Dec 2026');
  const [timeSlot, setTimeSlot] = useState('10:00 AM - 10:30 AM');
  const donorGroup: BloodGroup = 'O+';

  const scheduledCount = appointments.filter((a) => a.status === 'Scheduled').length;

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Donor Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: <Calendar className="w-4 h-4" />,
      badge: scheduledCount,
    },
  ];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    bookAppointment({
      donorName: 'Karthik Subramanian',
      bloodBankId: bankId,
      date,
      timeSlot,
      group: donorGroup,
    });
    setBookOpen(false);
  };

  return (
    <DashboardShell
      portalLabel="Donor Portal"
      navItems={navItems}
      activeSection={section}
      onSelectSection={(id) => setSection(id as Section)}
      pageTitle="Voluntary Donor Portal"
      pageSubtitle="Karthik Subramanian · Registered Voluntary Donor (Bengaluru)"
      footerMeta={{
        title: 'Karthik Subramanian',
        code: 'DON #DON-4012',
        verifiedLabel: 'Eligible to Donate',
      }}
      headerAction={
        <button
          type="button"
          onClick={() => setBookOpen(true)}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-hover text-label-lg transition-colors duration-state-change"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Book Donation Slot</span>
        </button>
      }
    >
      {section === 'overview' && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <MetricCard
            label="Eligibility status"
            value="Eligible"
            sublabel="last donated 14 Aug 2026"
            sublabelTone="primary"
            icon={<CheckCircle2 className="w-4 h-4 text-primary" />}
          />
          <MetricCard
            label="Registered blood group"
            value={donorGroup}
            sublabel="verified on donor card"
            icon={<HeartHandshake className="w-4 h-4 text-blood-red" />}
          />
          <MetricCard
            label="Lifetime donations"
            value={9}
            sublabel="across verified banks"
            icon={<Calendar className="w-4 h-4 text-primary" />}
          />
        </section>
      )}

      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-title-lg text-on-surface">Donation appointments</h2>
            <p className="text-body-sm text-secondary-text">
              Schedule voluntary whole-blood donations at verified network blood banks.
            </p>
          </div>
        </div>

        <div className="bg-surface-card border border-border rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-surface-subtle">
                <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                  Appointment ID
                </th>
                <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                  Blood Bank
                </th>
                <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                  Group
                </th>
                <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                  Date &amp; Slot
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
              {appointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-surface-subtle">
                  <td className="px-gutter-md py-gutter-md font-mono text-mono-sm tabular-nums">
                    {apt.id}
                  </td>
                  <td className="px-gutter-md py-gutter-md">
                    <div className="text-body-md font-medium">{apt.bloodBankName}</div>
                    <VerifiedBadge />
                  </td>
                  <td className="px-gutter-md py-gutter-md">
                    <BloodGroupChip group={apt.group} />
                  </td>
                  <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-secondary-text">
                    {apt.date} · {apt.timeSlot}
                  </td>
                  <td className="px-gutter-md py-gutter-md">
                    <StatusBadge
                      variant={
                        apt.status === 'Scheduled'
                          ? 'primary'
                          : apt.status === 'Completed'
                            ? 'neutral'
                            : 'danger'
                      }
                    >
                      {apt.status}
                    </StatusBadge>
                  </td>
                  <td className="px-gutter-md py-gutter-md text-right">
                    {apt.status === 'Scheduled' ? (
                      <button
                        type="button"
                        onClick={() => cancelAppointment(apt.id)}
                        className="px-gutter-sm py-gutter-xs rounded border border-border text-on-muted-red hover:bg-muted-red text-label-md"
                      >
                        Cancel
                      </button>
                    ) : (
                      <span className="text-body-sm text-secondary-text">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={bookOpen} onClose={() => setBookOpen(false)} title="Book Donation Slot">
        <form onSubmit={handleBook} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Verified Blood Bank</span>
            <select
              value={bankId}
              onChange={(e) => setBankId(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
            >
              {verifiedBanks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.city})
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Preferred Date</span>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">Time Slot</span>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm rounded border border-border bg-surface-card text-body-md"
            >
              <option value="09:00 AM - 09:30 AM">09:00 AM - 09:30 AM</option>
              <option value="10:00 AM - 10:30 AM">10:00 AM - 10:30 AM</option>
              <option value="02:00 PM - 02:30 PM">02:00 PM - 02:30 PM</option>
              <option value="04:30 PM - 05:00 PM">04:30 PM - 05:00 PM</option>
            </select>
          </label>
          <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
            <button
              type="button"
              onClick={() => setBookOpen(false)}
              className="px-gutter-md py-gutter-sm rounded border border-border text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-hover text-label-lg"
            >
              Confirm Slot
            </button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
};
