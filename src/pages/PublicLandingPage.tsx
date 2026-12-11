import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Droplet,
  Search,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { BloodGroupChip, Modal, StatusBadge, VerifiedBadge } from '../components/ui';
import { useEspada } from '../store/EspadaContext';
import { BLOOD_GROUPS, BloodGroup, RequestPriority } from '../types/espada';

export const PublicLandingPage: React.FC = () => {
  const { bloodBanks, session, submitRequest } = useEspada();

  const [selectedGroup, setSelectedGroup] = useState<string>('');
  const [locationQuery, setLocationQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(true);

  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [reqBankId, setReqBankId] = useState(bloodBanks[0]?.id ?? '');
  const [reqName, setReqName] = useState('');
  const [reqContact, setReqContact] = useState('');
  const [reqHospital, setReqHospital] = useState('');
  const [reqGroup, setReqGroup] = useState<BloodGroup>('O-');
  const [reqUnits, setReqUnits] = useState(2);
  const [reqPriority, setReqPriority] = useState<RequestPriority>('Emergency');
  const [reqNotes, setReqNotes] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const verifiedBanks = useMemo(
    () => bloodBanks.filter((b) => b.verificationStatus === 'Verified'),
    [bloodBanks]
  );

  const searchResults = useMemo(() => {
    const q = locationQuery.trim().toLowerCase();
    return verifiedBanks
      .filter((bank) => {
        const matchLoc =
          !q ||
          bank.city.toLowerCase().includes(q) ||
          bank.area.toLowerCase().includes(q) ||
          bank.pin.includes(q) ||
          bank.name.toLowerCase().includes(q);
        if (!matchLoc) return false;
        if (!selectedGroup) return true;
        return bank.inventory[selectedGroup as BloodGroup].units > 0;
      })
      .map((bank) => {
        const displayGroup: BloodGroup = (selectedGroup as BloodGroup) || 'O+';
        const stock = bank.inventory[displayGroup];
        return {
          bank,
          displayGroup,
          units: stock.units,
          updatedAt: stock.updatedAt,
          stale: stock.stale,
        };
      });
  }, [verifiedBanks, locationQuery, selectedGroup]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
  };

  const handleEmergencySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isSignedInPatient = session?.role === 'patient';
    const effectiveName = isSignedInPatient ? session.displayName : reqName.trim();
    const effectiveContact = isSignedInPatient ? session.contact : reqContact.trim();
    if (!effectiveName || !effectiveContact || !reqHospital.trim() || !reqBankId) return;
    const created = submitRequest({
      requesterName: `${effectiveName} (Patient)`,
      requesterType: 'Patient',
      requesterId: isSignedInPatient ? session.userId : undefined,
      requesterContact: effectiveContact,
      hospitalName: reqHospital.trim(),
      bloodBankId: reqBankId,
      group: reqGroup,
      units: reqUnits,
      priority: reqPriority,
      notes: reqNotes.trim() || undefined,
    });
    setSubmittedId(created.id);
    setReqName('');
    setReqContact('');
    setReqHospital('');
    setReqNotes('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Top Navigation */}
      <header className="bg-surface-card border-b border-border sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <a
            href="#home"
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <span className="w-8 h-8 rounded bg-primary-muted text-on-primary-muted flex items-center justify-center">
              <Droplet className="w-4 h-4 text-primary" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="text-title-md text-on-surface tracking-tight leading-none">
                ESPADA
              </span>
              <span className="text-label-md text-secondary-text leading-none mt-gutter-xs">
                Blood Network
              </span>
            </div>
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-xl">
            <a
              href="#home"
              className="text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change"
            >
              Home
            </a>
            <a
              href="#find-blood"
              className="text-label-lg text-secondary-text hover:text-on-surface transition-colors duration-state-change"
            >
              Find Blood
            </a>
            <a
              href="#how-it-works"
              className="text-label-lg text-secondary-text hover:text-on-surface transition-colors duration-state-change"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                setSubmittedId(null);
                setEmergencyOpen(true);
              }}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-blood-red text-on-blood-red hover:bg-blood-red-hover text-label-lg transition-colors duration-state-change"
            >
              <Siren className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Emergency Request</span>
              <span className="sm:hidden">Emergency</span>
            </button>
            <Link
              to="/patient-auth?mode=signup"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border hover:bg-surface-subtle hover:border-border-strong text-label-lg transition-colors duration-state-change"
            >
              Patient Sign Up
            </Link>
            <Link
              to="/sign-in"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border hover:bg-surface-subtle hover:border-border-strong text-label-lg transition-colors duration-state-change"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main id="home" className="flex-1">
        {/* Hero & Compact Search Section */}
        <section id="find-blood" className="bg-surface-card border-b border-border py-section">
          <div className="max-w-6xl mx-auto px-gutter-lg">
            <div className="max-w-3xl flex flex-col gap-gutter-md mb-gutter-xl">
              <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">
                Find blood when every moment matters.
              </h1>
              <p className="text-body-lg text-secondary-text max-w-prose">
                Locate verified blood banks, check blood availability and connect with healthcare
                providers through one reliable platform.
              </p>
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <a
                  href="#search-panel"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-hover text-label-lg transition-colors duration-state-change"
                >
                  Find Blood Banks
                </a>
                <Link
                  to="/sign-in"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border hover:bg-surface-subtle hover:border-border-strong text-label-lg transition-colors duration-state-change"
                >
                  Portal Sign In
                </Link>
              </div>
            </div>

            {/* Compact Search Interface */}
            <div id="search-panel" className="bg-surface border border-border rounded-md p-gutter-lg">
              <form
                onSubmit={handleSearchSubmit}
                className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end"
              >
                <div className="md:col-span-4">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-lg text-on-surface">Blood group</span>
                    <select
                      value={selectedGroup}
                      onChange={(e) => setSelectedGroup(e.target.value)}
                      className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change"
                    >
                      <option value="">All blood groups (showing O+)</option>
                      {BLOOD_GROUPS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="md:col-span-5">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-lg text-on-surface">City or PIN code</span>
                    <input
                      type="text"
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      placeholder="e.g. Bengaluru or 560001"
                      className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border placeholder:text-secondary-text text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change"
                    />
                  </label>
                </div>

                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-hover text-label-lg transition-colors duration-state-change"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Search availability</span>
                  </button>
                </div>
              </form>

              {hasSearched && (
                <div className="mt-gutter-lg pt-gutter-lg border-t border-border">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <h2 className="text-title-md text-on-surface">Verified blood banks</h2>
                      <StatusBadge variant="neutral">Live Network Data</StatusBadge>
                    </div>
                    <span className="text-body-sm text-secondary-text tabular-nums">
                      {searchResults.length} {searchResults.length === 1 ? 'bank' : 'banks'} found
                    </span>
                  </div>

                  {searchResults.length === 0 ? (
                    <div className="bg-surface-card border border-border rounded-md p-gutter-lg text-center">
                      <p className="text-body-md text-on-surface">
                        No verified blood banks matched that filter.
                      </p>
                      <p className="text-body-sm text-secondary-text mt-gutter-xs">
                        Try clearing the location filter or selecting another blood group.
                      </p>
                    </div>
                  ) : (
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
                              Group &amp; Units
                            </th>
                            <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                              Last Updated
                            </th>
                            <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text">
                              Status
                            </th>
                            <th className="px-gutter-md py-gutter-sm text-label-md text-secondary-text text-right">
                              Contact &amp; Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {searchResults.map(({ bank, displayGroup, units, updatedAt, stale }) => (
                            <tr
                              key={bank.id}
                              className="hover:bg-surface-subtle transition-colors duration-state-change"
                            >
                              <td className="px-gutter-md py-gutter-md">
                                <div className="flex flex-col gap-gutter-xs">
                                  <span className="text-body-md font-medium text-on-surface">
                                    {bank.name}
                                  </span>
                                  <VerifiedBadge />
                                </div>
                              </td>
                              <td className="px-gutter-md py-gutter-md text-body-md text-secondary-text">
                                {bank.city} · {bank.pin}
                              </td>
                              <td className="px-gutter-md py-gutter-md">
                                <div className="flex items-center gap-gutter-sm">
                                  <BloodGroupChip group={displayGroup} />
                                  <span className="text-body-md text-on-surface tabular-nums font-medium">
                                    {units} units
                                  </span>
                                </div>
                              </td>
                              <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-secondary-text tabular-nums">
                                {updatedAt}
                              </td>
                              <td className="px-gutter-md py-gutter-md">
                                {units <= 3 ? (
                                  <StatusBadge variant="danger">Critical Low</StatusBadge>
                                ) : stale ? (
                                  <StatusBadge variant="warning">Stale Stock</StatusBadge>
                                ) : (
                                  <StatusBadge variant="primary">Fresh</StatusBadge>
                                )}
                              </td>
                              <td className="px-gutter-md py-gutter-md text-right">
                                <div className="flex flex-col items-end gap-gutter-xs">
                                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                                    {bank.phone}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReqBankId(bank.id);
                                      setReqGroup(displayGroup);
                                      setSubmittedId(null);
                                      setEmergencyOpen(true);
                                    }}
                                    className="text-label-md text-primary hover:underline"
                                  >
                                    Request units
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* How the platform works */}
        <section id="how-it-works" className="py-section border-b border-border">
          <div className="max-w-6xl mx-auto px-gutter-lg">
            <div className="max-w-2xl mb-gutter-xl">
              <h2 className="text-headline-lg-mobile md:text-headline-lg text-on-surface">
                How the platform works
              </h2>
              <p className="text-body-md text-secondary-text mt-gutter-sm">
                A direct clinical workflow connecting blood requests to verified inventory without
                intermediaries.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <article className="bg-surface-card border border-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="flex items-center gap-gutter-sm">
                  <Search className="w-5 h-5 text-primary" aria-hidden="true" />
                  <h3 className="text-title-md text-on-surface">Search verified stock</h3>
                </div>
                <p className="text-body-md text-secondary-text">
                  Filter licensed blood banks by blood group and city or PIN code. Timestamps
                  distinguish recently updated stock from older records.
                </p>
              </article>

              <article className="bg-surface-card border border-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="flex items-center gap-gutter-sm">
                  <AlertTriangle className="w-5 h-5 text-blood-red" aria-hidden="true" />
                  <h3 className="text-title-md text-on-surface">Submit a request</h3>
                </div>
                <p className="text-body-md text-secondary-text">
                  Patients and hospitals submit routine or emergency requests with required units,
                  clinical contact details, and hospital location.
                </p>
              </article>

              <article className="bg-surface-card border border-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm h-full">
                <div className="flex items-center gap-gutter-sm">
                  <ShieldCheck className="w-5 h-5 text-primary" aria-hidden="true" />
                  <h3 className="text-title-md text-on-surface">Staff confirmation</h3>
                </div>
                <p className="text-body-md text-secondary-text">
                  Authorized blood bank staff confirm stock availability and update request status.
                  Final cross-matching remains under medical professionals.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Benefits for Patients & Hospitals + Verification Explanation */}
        <section className="py-section bg-surface-card">
          <div className="max-w-6xl mx-auto px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
            <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <h2 className="text-title-lg text-on-surface">For patients</h2>
                <ul className="flex flex-col gap-gutter-sm text-body-md text-secondary-text">
                  <li className="flex items-start gap-gutter-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-1 shrink-0" aria-hidden="true" />
                    <span>Locate nearby licensed blood banks with visible stock timestamps.</span>
                  </li>
                  <li className="flex items-start gap-gutter-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-1 shrink-0" aria-hidden="true" />
                    <span>Submit emergency requests directly with patient and hospital details.</span>
                  </li>
                  <li className="flex items-start gap-gutter-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-1 shrink-0" aria-hidden="true" />
                    <span>Track request status from pending review to fulfillment.</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h2 className="text-title-lg text-on-surface">For hospitals</h2>
                <ul className="flex flex-col gap-gutter-sm text-body-md text-secondary-text">
                  <li className="flex items-start gap-gutter-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-1 shrink-0" aria-hidden="true" />
                    <span>Check multi-unit availability across regional blood banks in seconds.</span>
                  </li>
                  <li className="flex items-start gap-gutter-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-1 shrink-0" aria-hidden="true" />
                    <span>Coordinate routine and urgent blood requisitions in one audit trail.</span>
                  </li>
                  <li className="flex items-start gap-gutter-sm">
                    <CheckCircle2 className="w-4 h-4 text-primary mt-1 shrink-0" aria-hidden="true" />
                    <span>Reduce phone-call delays during critical surgical or trauma intake.</span>
                  </li>
                </ul>
              </div>
            </div>

            <aside className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <div>
                <StatusBadge
                  variant="primary"
                  icon={<ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />}
                >
                  Verification Standard
                </StatusBadge>
              </div>
              <h2 className="text-title-lg text-on-surface">How blood banks are verified</h2>
              <p className="text-body-md text-secondary-text">
                Only blood banks whose operating licenses and regulatory documents have been
                reviewed and approved by ESPADA platform administrators appear in public search
                results.
              </p>
              <p className="text-body-sm text-secondary-text border-t border-border pt-gutter-sm mt-gutter-xs">
                Clinical notice: ESPADA coordinates availability and requests. Final blood
                compatibility testing and issuance remain strictly under qualified medical
                professionals.
              </p>
            </aside>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-border py-gutter-xl">
        <div className="max-w-6xl mx-auto px-gutter-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="text-label-lg text-on-surface">ESPADA Blood Network</span>
            <span className="text-body-sm text-secondary-text">
              Centralized blood availability and clinical coordination platform.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-lg text-body-sm text-secondary-text">
            <span>
              Support: <span className="font-mono text-mono-sm text-on-surface">support@espada-health.org</span>
            </span>
            <span>
              Helpline: <span className="font-mono text-mono-sm text-on-surface">+91 80 4120 8800</span>
            </span>
            <Link to="/sign-in" className="text-primary hover:underline text-label-lg">
              Portal Sign In
            </Link>
          </div>
        </div>
      </footer>

      {/* Emergency / Public Blood Request Modal */}
      <Modal
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
        title="Submit Blood Request"
      >
        {submittedId ? (
          <div className="flex flex-col gap-gutter-md">
            <div className="rounded border border-primary bg-primary-muted p-gutter-md text-on-primary-muted text-body-md">
              Request <span className="font-mono font-medium">{submittedId}</span> has been routed
              to the selected blood bank for immediate review.
            </div>
            <p className="text-body-sm text-secondary-text">
              Final cross-matching and blood issuance remain under qualified medical professionals.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setEmergencyOpen(false)}
                className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-hover text-label-lg"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleEmergencySubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-lg text-on-surface">Target Verified Blood Bank</span>
              <select
                value={reqBankId}
                onChange={(e) => setReqBankId(e.target.value)}
                required
                className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md focus:outline-none focus:border-primary"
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
                <span className="text-label-lg text-on-surface">Units Required</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={reqUnits}
                  onChange={(e) => setReqUnits(Number(e.target.value))}
                  required
                  className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md tabular-nums focus:outline-none focus:border-primary"
                />
              </label>
            </div>

            {session?.role === 'patient' ? (
              <div className="rounded border border-primary bg-primary-muted p-gutter-sm text-body-sm text-on-primary-muted">
                Signed in as <span className="font-medium">{session.displayName}</span> (
                <span className="font-mono text-mono-sm">{session.userId}</span>)
              </div>
            ) : (
              <div className="rounded border border-border bg-surface-subtle p-gutter-sm flex items-center justify-between gap-gutter-sm text-body-sm">
                <span className="text-secondary-text">
                  Have a patient account? Sign in to auto-verify your request.
                </span>
                <Link
                  to="/patient-auth"
                  className="text-primary hover:underline font-medium shrink-0"
                >
                  Patient Sign In / Up
                </Link>
              </div>
            )}

            {session?.role !== 'patient' && (
              <>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-lg text-on-surface">Patient or Contact Name</span>
                  <input
                    type="text"
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    required
                    className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md focus:outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-lg text-on-surface">
                    Verified Mobile or Email
                  </span>
                  <input
                    type="text"
                    value={reqContact}
                    onChange={(e) => setReqContact(e.target.value)}
                    placeholder="e.g. +91 98450 00000"
                    required
                    className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md focus:outline-none focus:border-primary"
                  />
                </label>
              </>
            )}

            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-lg text-on-surface">Admitting Hospital</span>
              <input
                type="text"
                value={reqHospital}
                onChange={(e) => setReqHospital(e.target.value)}
                placeholder="e.g. St. Martha's Hospital"
                required
                className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md focus:outline-none focus:border-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-lg text-on-surface">Priority</span>
              <select
                value={reqPriority}
                onChange={(e) => setReqPriority(e.target.value as RequestPriority)}
                className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md focus:outline-none focus:border-primary"
              >
                <option value="Emergency">Emergency (Immediate)</option>
                <option value="Routine">Routine (Scheduled)</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-lg text-on-surface">Clinical Notes (Optional)</span>
              <input
                type="text"
                value={reqNotes}
                onChange={(e) => setReqNotes(e.target.value)}
                placeholder="Ward, trauma intake, or cross-match note"
                className="w-full px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border text-body-md focus:outline-none focus:border-primary"
              />
            </label>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-border">
              <button
                type="button"
                onClick={() => setEmergencyOpen(false)}
                className="px-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border hover:bg-surface-subtle text-label-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-gutter-md py-gutter-sm rounded text-label-lg transition-colors duration-state-change ${
                  reqPriority === 'Emergency'
                    ? 'bg-blood-red text-on-blood-red hover:bg-blood-red-hover'
                    : 'bg-primary text-on-primary hover:bg-primary-hover'
                }`}
              >
                Submit {reqPriority} Request
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
