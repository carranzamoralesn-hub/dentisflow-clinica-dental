export type AccountRole = 'patient' | 'doctor';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: AccountRole;
  dni: string;
  phone: string;
  specialty?: string;
  patientId?: string;
  createdAt: string;
  isGuest?: boolean;
}

export interface AuthStatus {
  doctorClaimRequired: boolean;
  hasDoctorCodeConfigured: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: AccountRole;
  dni?: string;
  phone?: string;
  specialty?: string;
  doctorAccessCode?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}
