import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Patient, Appointment } from '../types/dental';
import { INITIAL_PATIENTS, INITIAL_APPOINTMENTS } from '../data/mockData';

// Retrieve credentials from environment variables or localStorage override
export function getSupabaseCredentials(): { url: string; anonKey: string } {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  
  const storedUrl = localStorage.getItem('dentisflow_supabase_url') || '';
  const storedKey = localStorage.getItem('dentisflow_supabase_key') || '';

  const url = storedUrl || (envUrl !== 'https://your-project.supabase.co' ? envUrl : '');
  const anonKey = storedKey || (envKey !== 'your-anon-key' ? envKey : '');

  return { url, anonKey };
}

export function saveSupabaseCredentials(url: string, anonKey: string) {
  if (url) {
    localStorage.setItem('dentisflow_supabase_url', url.trim());
  } else {
    localStorage.removeItem('dentisflow_supabase_url');
  }

  if (anonKey) {
    localStorage.setItem('dentisflow_supabase_key', anonKey.trim());
  } else {
    localStorage.removeItem('dentisflow_supabase_key');
  }

  // Re-instantiate client
  cachedClient = null;
}

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (cachedClient) return cachedClient;

  const { url, anonKey } = getSupabaseCredentials();
  if (url && anonKey) {
    try {
      cachedClient = createClient(url, anonKey);
      return cachedClient;
    } catch (e) {
      console.error('Error initializing Supabase client:', e);
      return null;
    }
  }
  return null;
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseCredentials();
  return Boolean(url && anonKey && url.startsWith('http'));
}

/**
 * SQL Schema migration script ready to execute in Supabase SQL Editor
 */
export const SUPABASE_SQL_SCHEMA = `-- ===============================================================
-- DENTISFLOW CLINICA DENTAL - ESQUEMA COMPLETO PARA SUPABASE
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase
-- ===============================================================

-- 1. Habilitar extensión UUID si no está activa
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Tabla de Pacientes y Expedientes Clínicos
CREATE TABLE IF NOT EXISTS public.patients (
    id TEXT PRIMARY KEY,
    record_number TEXT NOT NULL,
    full_name TEXT NOT NULL,
    dni TEXT,
    email TEXT,
    phone TEXT,
    birth_date DATE,
    gender TEXT,
    address TEXT,
    insurance_provider TEXT,
    emergency_contact JSONB,
    flow_status TEXT NOT NULL DEFAULT 'cita_programada',
    current_room TEXT,
    assigned_dentist_id TEXT,
    medical_background JSONB NOT NULL DEFAULT '{}'::jsonb,
    pre_intake JSONB,
    odontogram JSONB NOT NULL DEFAULT '{}'::jsonb,
    clinical_history JSONB NOT NULL DEFAULT '[]'::jsonb,
    treatment_plan JSONB NOT NULL DEFAULT '[]'::jsonb,
    prescriptions JSONB NOT NULL DEFAULT '[]'::jsonb,
    xrays JSONB NOT NULL DEFAULT '[]'::jsonb,
    interconsultations JSONB NOT NULL DEFAULT '[]'::jsonb,
    invoices JSONB NOT NULL DEFAULT '[]'::jsonb,
    surveys JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabla de Citas Odontológicas
CREATE TABLE IF NOT EXISTS public.appointments (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    patient_name TEXT NOT NULL,
    patient_phone TEXT,
    patient_email TEXT,
    dentist_id TEXT NOT NULL,
    dentist_name TEXT NOT NULL,
    service_name TEXT NOT NULL,
    date DATE NOT NULL,
    time TEXT NOT NULL,
    duration_minutes INTEGER DEFAULT 30,
    channel TEXT DEFAULT 'portal_en_linea',
    status TEXT NOT NULL DEFAULT 'confirmada',
    reason TEXT,
    pre_intake_completed BOOLEAN DEFAULT false,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Índices para búsqueda rápida
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON public.appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_patients_record_number ON public.patients(record_number);

-- 5. Configurar Row Level Security (RLS)
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso para lectura y escritura (pública / anon)
DROP POLICY IF EXISTS "Permitir lectura publica pacientes" ON public.patients;
CREATE POLICY "Permitir lectura publica pacientes" ON public.patients FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permitir insercion/actualizacion pacientes" ON public.patients;
CREATE POLICY "Permitir insercion/actualizacion pacientes" ON public.patients FOR ALL USING (true);

DROP POLICY IF EXISTS "Permitir lectura publica citas" ON public.appointments;
CREATE POLICY "Permitir lectura publica citas" ON public.appointments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permitir insercion/actualizacion citas" ON public.appointments;
CREATE POLICY "Permitir insercion/actualizacion citas" ON public.appointments FOR ALL USING (true);
`;

// Helper: Convert Patient DB record to TS model
function mapDbToPatient(row: any): Patient {
  return {
    id: row.id,
    recordNumber: row.record_number || '',
    fullName: row.full_name || '',
    dni: row.dni || '',
    email: row.email || '',
    phone: row.phone || '',
    birthDate: row.birth_date || '1990-01-01',
    gender: row.gender || 'Otro',
    address: row.address || '',
    insuranceProvider: row.insurance_provider || 'Particular',
    emergencyContact: row.emergency_contact || { name: '', phone: '', relation: '' },
    flowStatus: row.flow_status || 'cita_programada',
    currentRoom: row.current_room || '',
    assignedDentistId: row.assigned_dentist_id || 'doc-1',
    medicalBackground: row.medical_background || {
      allergies: [],
      systemicDiseases: [],
      currentMedications: [],
      bleedingDisorders: false,
      pregnancy: false,
      hypertension: false,
      diabetes: false,
      smoker: false,
      bruxism: false,
    },
    preIntake: row.pre_intake,
    odontogram: row.odontogram || {},
    clinicalHistory: row.clinical_history || [],
    treatmentPlan: row.treatment_plan || [],
    prescriptions: row.prescriptions || [],
    xrays: row.xrays || [],
    interconsultations: row.interconsultations || [],
    invoices: row.invoices || [],
    surveys: row.surveys || [],
  };
}

// Helper: Convert Patient TS model to DB record
function mapPatientToDb(p: Patient): any {
  return {
    id: p.id,
    record_number: p.recordNumber,
    full_name: p.fullName,
    dni: p.dni,
    email: p.email,
    phone: p.phone,
    birth_date: p.birthDate,
    gender: p.gender,
    address: p.address,
    insurance_provider: p.insuranceProvider,
    emergency_contact: p.emergencyContact,
    flow_status: p.flowStatus,
    current_room: p.currentRoom,
    assigned_dentist_id: p.assignedDentistId,
    medical_background: p.medicalBackground,
    pre_intake: p.preIntake || null,
    odontogram: p.odontogram,
    clinical_history: p.clinicalHistory,
    treatment_plan: p.treatmentPlan,
    prescriptions: p.prescriptions,
    xrays: p.xrays,
    interconsultations: p.interconsultations,
    invoices: p.invoices,
    surveys: p.surveys,
    updated_at: new Date().toISOString(),
  };
}

// Helper: Convert Appointment DB record to TS model
function mapDbToAppointment(row: any): Appointment {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    patientPhone: row.patient_phone || '',
    patientEmail: row.patient_email || '',
    dentistId: row.dentist_id,
    dentistName: row.dentist_name,
    serviceName: row.service_name,
    date: row.date,
    time: row.time,
    durationMinutes: row.duration_minutes || 30,
    channel: row.channel || 'portal_en_linea',
    status: row.status || 'confirmada',
    reason: row.reason || '',
    preIntakeCompleted: Boolean(row.pre_intake_completed),
  };
}

// Helper: Convert Appointment TS model to DB record
function mapAppointmentToDb(a: Appointment): any {
  return {
    id: a.id,
    patient_id: a.patientId,
    patient_name: a.patientName,
    patient_phone: a.patientPhone,
    patient_email: a.patientEmail,
    dentist_id: a.dentistId,
    dentist_name: a.dentistName,
    service_name: a.serviceName,
    date: a.date,
    time: a.time,
    duration_minutes: a.durationMinutes,
    channel: a.channel,
    status: a.status,
    reason: a.reason,
    pre_intake_completed: a.preIntakeCompleted,
    updated_at: new Date().toISOString(),
  };
}

// Data synchronization API
export const dentalDb = {
  // Test connection to Supabase
  async testConnection(): Promise<{ success: boolean; message: string }> {
    const client = getSupabaseClient();
    if (!client) {
      return { success: false, message: 'Faltan credenciales de Supabase (URL o Anon Key)' };
    }
    try {
      const { error } = await client.from('patients').select('id').limit(1);
      if (error) {
        if (error.code === '42P01') {
          return {
            success: false,
            message: 'Conectado a Supabase pero las tablas no existen. Ejecuta el script SQL en el SQL Editor de Supabase.',
          };
        }
        return { success: false, message: error.message };
      }
      return { success: true, message: '¡Conexión exitosa a Supabase PostgreSQL!' };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Error de conexión' };
    }
  },

  // Load all patients
  async loadPatients(): Promise<{ patients: Patient[]; isSupabase: boolean }> {
    const client = getSupabaseClient();
    if (!client) {
      const saved = localStorage.getItem('dentisflow_patients');
      if (saved) {
        try {
          return { patients: JSON.parse(saved), isSupabase: false };
        } catch {
          return { patients: INITIAL_PATIENTS, isSupabase: false };
        }
      }
      return { patients: INITIAL_PATIENTS, isSupabase: false };
    }

    try {
      const { data, error } = await client.from('patients').select('*').order('created_at', { ascending: false });
      if (error || !data || data.length === 0) {
        // Fallback to local or seed initial patients to Supabase if empty
        if (data && data.length === 0) {
          await dentalDb.seedInitialData();
          return { patients: INITIAL_PATIENTS, isSupabase: true };
        }
        console.warn('Error fetching patients from Supabase, using local fallback:', error);
        return { patients: INITIAL_PATIENTS, isSupabase: false };
      }
      return { patients: data.map(mapDbToPatient), isSupabase: true };
    } catch (err) {
      console.warn('Supabase fetch exception:', err);
      return { patients: INITIAL_PATIENTS, isSupabase: false };
    }
  },

  // Save/Update Patient
  async savePatient(patient: Patient): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const payload = mapPatientToDb(patient);
      const { error } = await client.from('patients').upsert(payload, { onConflict: 'id' });
      if (error) {
        console.error('Error saving patient to Supabase:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Exception saving patient to Supabase:', err);
      return false;
    }
  },

  // Load all appointments
  async loadAppointments(): Promise<{ appointments: Appointment[]; isSupabase: boolean }> {
    const client = getSupabaseClient();
    if (!client) {
      const saved = localStorage.getItem('dentisflow_appointments');
      if (saved) {
        try {
          return { appointments: JSON.parse(saved), isSupabase: false };
        } catch {
          return { appointments: INITIAL_APPOINTMENTS, isSupabase: false };
        }
      }
      return { appointments: INITIAL_APPOINTMENTS, isSupabase: false };
    }

    try {
      const { data, error } = await client.from('appointments').select('*').order('date', { ascending: true });
      if (error || !data || data.length === 0) {
        return { appointments: INITIAL_APPOINTMENTS, isSupabase: false };
      }
      return { appointments: data.map(mapDbToAppointment), isSupabase: true };
    } catch (err) {
      console.warn('Supabase appointments fetch exception:', err);
      return { appointments: INITIAL_APPOINTMENTS, isSupabase: false };
    }
  },

  // Delete Patient
  async deletePatient(patientId: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('patients').delete().eq('id', patientId);
      if (error) {
        console.error('Error deleting patient from Supabase:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Exception deleting patient from Supabase:', err);
      return false;
    }
  },

  // Save/Update Appointment
  async saveAppointment(appointment: Appointment): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const payload = mapAppointmentToDb(appointment);
      const { error } = await client.from('appointments').upsert(payload, { onConflict: 'id' });
      if (error) {
        console.error('Error saving appointment to Supabase:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Exception saving appointment to Supabase:', err);
      return false;
    }
  },

  // Delete Appointment
  async deleteAppointment(aptId: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client) return false;

    try {
      const { error } = await client.from('appointments').delete().eq('id', aptId);
      if (error) {
        console.error('Error deleting appointment from Supabase:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Exception deleting appointment from Supabase:', err);
      return false;
    }
  },

  // Sync provided patients and appointments to Supabase
  async syncAllData(patients: Patient[], appointments: Appointment[]): Promise<{ success: boolean; message: string }> {
    const client = getSupabaseClient();
    if (!client) return { success: false, message: 'Supabase no está configurado.' };

    try {
      if (patients.length > 0) {
        const patPayloads = patients.map(mapPatientToDb);
        const { error: patErr } = await client.from('patients').upsert(patPayloads, { onConflict: 'id' });
        if (patErr) throw patErr;
      }

      if (appointments.length > 0) {
        const aptPayloads = appointments.map(mapAppointmentToDb);
        const { error: aptErr } = await client.from('appointments').upsert(aptPayloads, { onConflict: 'id' });
        if (aptErr) throw aptErr;
      }

      return {
        success: true,
        message: `Sincronización completa: ${patients.length} pacientes y ${appointments.length} citas guardados en Supabase.`,
      };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Error al sincronizar con Supabase.' };
    }
  },

  // Seed initial clinic mock records to Supabase
  async seedInitialData(): Promise<{ success: boolean; message: string }> {
    return dentalDb.syncAllData(INITIAL_PATIENTS, INITIAL_APPOINTMENTS);
  },
};
