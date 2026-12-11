import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ROLE_PRESETS,
  SEED_APPOINTMENTS,
  SEED_AUDIT_EVENTS,
  SEED_BLOOD_BANKS,
  SEED_DONORS,
  SEED_PATIENTS,
  SEED_REQUESTS,
} from '../data/seed';
import {
  AuditEvent,
  AuthSession,
  BloodBank,
  BloodGroup,
  BloodRequest,
  DonorAppointment,
  DonorRecord,
  PatientAccount,
  RequestPriority,
  RequestStatus,
  UserRole,
  VerificationStatus,
} from '../types/espada';

const STORAGE_KEY = 'espada_platform_state_v1';

interface PersistedState {
  bloodBanks: BloodBank[];
  requests: BloodRequest[];
  donors: DonorRecord[];
  appointments: DonorAppointment[];
  patients: PatientAccount[];
  auditEvents: AuditEvent[];
  session: AuthSession | null;
}

const DEFAULT_STATE: PersistedState = {
  bloodBanks: SEED_BLOOD_BANKS,
  requests: SEED_REQUESTS,
  donors: SEED_DONORS,
  appointments: SEED_APPOINTMENTS,
  patients: SEED_PATIENTS,
  auditEvents: SEED_AUDIT_EVENTS,
  session: null,
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      bloodBanks: parsed.bloodBanks ?? SEED_BLOOD_BANKS,
      requests: parsed.requests ?? SEED_REQUESTS,
      donors: parsed.donors ?? SEED_DONORS,
      appointments: parsed.appointments ?? SEED_APPOINTMENTS,
      patients: parsed.patients ?? SEED_PATIENTS,
      auditEvents: parsed.auditEvents ?? SEED_AUDIT_EVENTS,
      session: parsed.session ?? null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function nowLabel(): string {
  const now = new Date();
  return `Today, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

function requestDateLabel(): string {
  const now = new Date();
  const day = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${day}, ${time}`;
}

interface NewRequestInput {
  requesterName: string;
  requesterType: 'Hospital' | 'Patient';
  requesterId?: string;
  requesterContact?: string;
  hospitalName: string;
  bloodBankId: string;
  group: BloodGroup;
  units: number;
  priority: RequestPriority;
  notes?: string;
}

interface RegisterPatientInput {
  name: string;
  email: string;
  phone: string;
  city: string;
  password: string;
}

interface NewAppointmentInput {
  donorName: string;
  bloodBankId: string;
  date: string;
  timeSlot: string;
  group: BloodGroup;
}

interface NewDonorInput {
  name: string;
  group: BloodGroup;
  phone: string;
  city: string;
}

interface EspadaContextValue extends PersistedState {
  updateInventory: (bloodBankId: string, group: BloodGroup, units: number, actor?: string) => void;
  submitRequest: (input: NewRequestInput) => BloodRequest;
  updateRequestStatus: (requestId: string, status: RequestStatus, actor?: string) => void;
  addDonorRecord: (input: NewDonorInput) => void;
  bookAppointment: (input: NewAppointmentInput) => void;
  cancelAppointment: (appointmentId: string) => void;
  setBankVerification: (bloodBankId: string, status: VerificationStatus) => void;
  registerPatient: (input: RegisterPatientInput) => { ok: true; session: AuthSession } | { ok: false; error: string };
  signInPatient: (identifier: string, password: string) => { ok: true; session: AuthSession } | { ok: false; error: string };
  signInAsRole: (role: UserRole, identifier?: string) => AuthSession;
  signOut: () => void;
  resetDemoData: () => void;
}

const EspadaContext = createContext<EspadaContextValue | null>(null);

export const EspadaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  const updateInventory = (
    bloodBankId: string,
    group: BloodGroup,
    units: number,
    actor = 'Blood Bank Staff'
  ) => {
    const safeUnits = Math.max(0, Math.floor(units));
    const ts = nowLabel();
    setState((prev) => {
      const bank = prev.bloodBanks.find((b) => b.id === bloodBankId);
      const bankName = bank ? bank.name : bloodBankId;
      return {
        ...prev,
        bloodBanks: prev.bloodBanks.map((b) =>
          b.id === bloodBankId
            ? {
                ...b,
                inventory: {
                  ...b.inventory,
                  [group]: { units: safeUnits, updatedAt: ts, stale: false },
                },
              }
            : b
        ),
        auditEvents: [
          {
            id: `AUD-${Math.floor(100 + Math.random() * 899)}`,
            timestamp: ts,
            actor: `${actor} (${bankName})`,
            message: `${group} stock updated to ${safeUnits} units`,
            category: 'inventory',
          },
          ...prev.auditEvents,
        ],
      };
    });
  };

  const submitRequest = (input: NewRequestInput): BloodRequest => {
    const id = `REQ-${Math.floor(8500 + Math.random() * 1400)}`;
    const bank = state.bloodBanks.find((b) => b.id === input.bloodBankId);
    const newReq: BloodRequest = {
      id,
      requesterName: input.requesterName,
      requesterType: input.requesterType,
      requesterId: input.requesterId,
      requesterContact: input.requesterContact,
      hospitalName: input.hospitalName,
      bloodBankId: input.bloodBankId,
      bloodBankName: bank ? bank.name : 'Selected Blood Bank',
      group: input.group,
      units: Math.max(1, input.units),
      priority: input.priority,
      date: requestDateLabel(),
      status: 'Pending',
      notes: input.notes,
    };

    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
      auditEvents: [
        {
          id: `AUD-${Math.floor(100 + Math.random() * 899)}`,
          timestamp: nowLabel(),
          actor: input.requesterName,
          message: `Submitted ${input.priority} request ${id} for ${newReq.units} units ${newReq.group}`,
          category: 'request',
        },
        ...prev.auditEvents,
      ],
    }));

    return newReq;
  };

  const updateRequestStatus = (
    requestId: string,
    status: RequestStatus,
    actor = 'Blood Bank Staff'
  ) => {
    const ts = nowLabel();
    setState((prev) => {
      const target = prev.requests.find((r) => r.id === requestId);
      if (!target) return prev;

      const shouldDeduct = status === 'Fulfilled' && target.status !== 'Fulfilled';
      const updatedBanks = shouldDeduct
        ? prev.bloodBanks.map((b) => {
            if (b.id !== target.bloodBankId) return b;
            const current = b.inventory[target.group];
            return {
              ...b,
              inventory: {
                ...b.inventory,
                [target.group]: {
                  units: Math.max(0, current.units - target.units),
                  updatedAt: ts,
                  stale: false,
                },
              },
            };
          })
        : prev.bloodBanks;

      return {
        ...prev,
        bloodBanks: updatedBanks,
        requests: prev.requests.map((r) => (r.id === requestId ? { ...r, status } : r)),
        auditEvents: [
          {
            id: `AUD-${Math.floor(100 + Math.random() * 899)}`,
            timestamp: ts,
            actor,
            message: `${target.id} (${target.group}, ${target.units} units) marked ${status}`,
            category: 'request',
          },
          ...prev.auditEvents,
        ],
      };
    });
  };

  const addDonorRecord = (input: NewDonorInput) => {
    const id = `DON-${Math.floor(4100 + Math.random() * 890)}`;
    const ts = nowLabel();
    setState((prev) => ({
      ...prev,
      donors: [
        {
          id,
          name: input.name,
          group: input.group,
          phone: input.phone,
          city: input.city,
          lastDonation: 'New registrant',
          eligible: true,
          totalDonations: 0,
        },
        ...prev.donors,
      ],
      auditEvents: [
        {
          id: `AUD-${Math.floor(100 + Math.random() * 899)}`,
          timestamp: ts,
          actor: 'Blood Bank Intake',
          message: `Registered donor ${input.name} (${input.group})`,
          category: 'donor',
        },
        ...prev.auditEvents,
      ],
    }));
  };

  const bookAppointment = (input: NewAppointmentInput) => {
    const id = `APT-${Math.floor(1100 + Math.random() * 890)}`;
    const bank = state.bloodBanks.find((b) => b.id === input.bloodBankId);
    const ts = nowLabel();
    setState((prev) => ({
      ...prev,
      appointments: [
        {
          id,
          donorName: input.donorName,
          bloodBankId: input.bloodBankId,
          bloodBankName: bank ? bank.name : 'Verified Blood Bank',
          date: input.date,
          timeSlot: input.timeSlot,
          group: input.group,
          status: 'Scheduled',
        },
        ...prev.appointments,
      ],
      auditEvents: [
        {
          id: `AUD-${Math.floor(100 + Math.random() * 899)}`,
          timestamp: ts,
          actor: input.donorName,
          message: `Scheduled donation ${id} at ${bank ? bank.name : 'Blood Bank'} (${input.date})`,
          category: 'donor',
        },
        ...prev.auditEvents,
      ],
    }));
  };

  const cancelAppointment = (appointmentId: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === appointmentId ? { ...a, status: 'Cancelled' } : a
      ),
    }));
  };

  const setBankVerification = (bloodBankId: string, status: VerificationStatus) => {
    const ts = nowLabel();
    setState((prev) => {
      const bank = prev.bloodBanks.find((b) => b.id === bloodBankId);
      return {
        ...prev,
        bloodBanks: prev.bloodBanks.map((b) =>
          b.id === bloodBankId ? { ...b, verificationStatus: status } : b
        ),
        auditEvents: [
          {
            id: `AUD-${Math.floor(100 + Math.random() * 899)}`,
            timestamp: ts,
            actor: 'ESPADA Compliance Admin',
            message: `${bank ? bank.name : bloodBankId} license status updated to ${status}`,
            category: 'verification',
          },
          ...prev.auditEvents,
        ],
      };
    });
  };

  const registerPatient = (
    input: RegisterPatientInput
  ): { ok: true; session: AuthSession } | { ok: false; error: string } => {
    const emailLower = input.email.trim().toLowerCase();
    const phoneTrim = input.phone.trim();
    const duplicate = state.patients.find(
      (p) => p.email.toLowerCase() === emailLower || p.phone === phoneTrim
    );
    if (duplicate) {
      return { ok: false, error: 'An account with this email or mobile number already exists.' };
    }
    const id = `PAT-${Math.floor(2100 + Math.random() * 7800)}`;
    const account: PatientAccount = {
      id,
      name: input.name.trim(),
      email: emailLower,
      phone: phoneTrim,
      city: input.city.trim() || 'Bengaluru',
      password: input.password,
    };
    const nextSession: AuthSession = {
      role: 'patient',
      displayName: account.name,
      organization: `Patient · ${account.city}`,
      identifier: account.email,
      contact: `${account.phone} · ${account.email}`,
      userId: account.id,
    };
    setState((prev) => ({
      ...prev,
      patients: [account, ...prev.patients],
      session: nextSession,
      auditEvents: [
        {
          id: `AUD-${Math.floor(100 + Math.random() * 899)}`,
          timestamp: nowLabel(),
          actor: account.name,
          message: `Registered verified patient account ${account.id}`,
          category: 'request',
        },
        ...prev.auditEvents,
      ],
    }));
    return { ok: true, session: nextSession };
  };

  const signInPatient = (
    identifier: string,
    password: string
  ): { ok: true; session: AuthSession } | { ok: false; error: string } => {
    const q = identifier.trim().toLowerCase();
    const found = state.patients.find(
      (p) => p.email.toLowerCase() === q || p.phone.toLowerCase() === q
    );
    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid patient email/mobile or password.' };
    }
    const nextSession: AuthSession = {
      role: 'patient',
      displayName: found.name,
      organization: `Patient · ${found.city}`,
      identifier: found.email,
      contact: `${found.phone} · ${found.email}`,
      userId: found.id,
    };
    setState((prev) => ({ ...prev, session: nextSession }));
    return { ok: true, session: nextSession };
  };

  const signInAsRole = (role: UserRole, identifier?: string): AuthSession => {
    const preset = ROLE_PRESETS[role];
    const matchedPatient =
      role === 'patient' ? state.patients.find((p) => p.email === preset.identifier) ?? state.patients[0] : undefined;
    const nextSession: AuthSession = {
      role,
      displayName: matchedPatient ? matchedPatient.name : preset.displayName,
      organization: matchedPatient ? `Patient · ${matchedPatient.city}` : preset.organization,
      identifier: identifier?.trim() || (matchedPatient ? matchedPatient.email : preset.identifier),
      contact: matchedPatient ? `${matchedPatient.phone} · ${matchedPatient.email}` : undefined,
      userId: matchedPatient?.id,
      bloodBankId: preset.bloodBankId,
    };
    setState((prev) => ({ ...prev, session: nextSession }));
    return nextSession;
  };

  const signOut = () => {
    setState((prev) => ({ ...prev, session: null }));
  };

  const resetDemoData = () => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      session: prev.session,
    }));
  };

  return (
    <EspadaContext.Provider
      value={{
        ...state,
        updateInventory,
        submitRequest,
        updateRequestStatus,
        addDonorRecord,
        bookAppointment,
        cancelAppointment,
        setBankVerification,
        registerPatient,
        signInPatient,
        signInAsRole,
        signOut,
        resetDemoData,
      }}
    >
      {children}
    </EspadaContext.Provider>
  );
};

export function useEspada(): EspadaContextValue {
  const ctx = useContext(EspadaContext);
  if (!ctx) throw new Error('useEspada must be used inside EspadaProvider');
  return ctx;
}
