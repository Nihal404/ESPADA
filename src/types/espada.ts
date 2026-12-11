export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export type UserRole = 'patient' | 'blood-bank' | 'hospital' | 'donor' | 'admin';

export interface InventoryItem {
  units: number;
  updatedAt: string;
  stale: boolean;
}

export type VerificationStatus = 'Verified' | 'Pending Review' | 'Suspended';

export interface BloodBank {
  id: string;
  name: string;
  city: string;
  area: string;
  pin: string;
  phone: string;
  email: string;
  licenseCode: string;
  verificationStatus: VerificationStatus;
  inventory: Record<BloodGroup, InventoryItem>;
}

export type RequestPriority = 'Emergency' | 'Routine';
export type RequestStatus = 'Pending' | 'Accepted' | 'Fulfilled' | 'Rejected';

export interface BloodRequest {
  id: string;
  requesterName: string;
  requesterType: 'Hospital' | 'Patient';
  requesterId?: string;
  requesterContact?: string;
  hospitalName: string;
  bloodBankId: string;
  bloodBankName: string;
  group: BloodGroup;
  units: number;
  priority: RequestPriority;
  date: string;
  status: RequestStatus;
  notes?: string;
}

export interface PatientAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  password: string;
}

export interface DonorRecord {
  id: string;
  name: string;
  group: BloodGroup;
  phone: string;
  city: string;
  lastDonation: string;
  eligible: boolean;
  totalDonations: number;
}

export interface DonorAppointment {
  id: string;
  donorName: string;
  bloodBankId: string;
  bloodBankName: string;
  date: string;
  timeSlot: string;
  group: BloodGroup;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  message: string;
  category: 'inventory' | 'request' | 'verification' | 'donor';
}

export interface AuthSession {
  role: UserRole;
  displayName: string;
  organization: string;
  identifier: string;
  contact?: string;
  userId?: string;
  bloodBankId?: string;
}
