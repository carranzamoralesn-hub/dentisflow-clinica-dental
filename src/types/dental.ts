export type ToothSurface = 'oclusal' | 'vestibular' | 'lingual' | 'mesial' | 'distal';

export type ToothCondition = 
  | 'sano'
  | 'caries'
  | 'obturacion'
  | 'corona'
  | 'endodoncia'
  | 'ausente'
  | 'implante'
  | 'sellador'
  | 'fractura';

export interface ToothData {
  id: number; // e.g. 11, 12... 48
  generalCondition?: ToothCondition;
  surfaces: {
    oclusal?: ToothCondition;
    vestibular?: ToothCondition;
    lingual?: ToothCondition;
    mesial?: ToothCondition;
    distal?: ToothCondition;
  };
  notes?: string;
}

export type Odontogram = Record<number, ToothData>;

export interface VitalSigns {
  bloodPressure: string; // e.g. "120/80"
  heartRate: number; // e.g. 72 bpm
  temperature: number; // e.g. 36.6 °C
  oxygenSaturation: number; // e.g. 98%
  weight?: number; // kg
}

export interface MedicalBackground {
  allergies: string[];
  systemicDiseases: string[];
  currentMedications: string[];
  bleedingDisorders: boolean;
  pregnancy: boolean;
  hypertension: boolean;
  diabetes: boolean;
  smoker: boolean;
  bruxism: boolean;
  additionalNotes?: string;
}

export interface PreIntakeForm {
  submittedAt: string;
  reasonForVisit: string;
  painLevel: number; // 0 - 10
  bleedingGums: boolean;
  toothSensitivity: boolean;
  anestheticBadReaction: boolean;
  medicalConditions: string[];
  consentAccepted: boolean;
}

export interface TreatmentItem {
  id: string;
  toothId?: number;
  procedureName: string;
  category: 'Preventiva' | 'Operatoria' | 'Endodoncia' | 'Periodoncia' | 'Ortodoncia' | 'Cirugía' | 'Prótesis' | 'Estética';
  cost: number;
  status: 'Presupuestado' | 'En proceso' | 'Completado';
  priority: 'Urgente' | 'Alta' | 'Media' | 'Baja';
  sessions: number;
  notes?: string;
}

export interface PrescriptionMedicine {
  id: string;
  name: string;
  dose: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  id: string;
  date: string;
  dentistName: string;
  dentistLicense: string;
  medicines: PrescriptionMedicine[];
  generalIndications: string;
}

export interface DentalXRay {
  id: string;
  date: string;
  title: string;
  type: 'Panorámica' | 'Periapical' | 'Bite-wing' | 'CBCT 3D' | 'Telerradiografía';
  imageUrl: string;
  findings: string;
  requestedBy: string;
}

export interface Interconsultation {
  id: string;
  date: string;
  fromSpecialty: string;
  toSpecialty: string;
  doctorReferred: string;
  reason: string;
  clinicalSummary: string;
  status: 'Pendiente' | 'Respondida' | 'En evaluación';
}

export interface ClinicalSessionRecord {
  id: string;
  date: string;
  dentistName: string;
  reason: string;
  vitalSigns?: VitalSigns;
  examinationSummary: string;
  diagnosis: string;
  cie10Code?: string;
  performedTreatments: string[];
  nextStepsNotes?: string;
}

export interface Invoice {
  id: string;
  date: string;
  items: { description: string; quantity: number; unitPrice: number; total: number }[];
  totalAmount: number;
  paidAmount: number;
  paymentMethod: 'Efectivo' | 'Tarjeta' | 'Transferencia' | 'Aseguradora' | 'Pendiente';
  status: 'Pagada' | 'Parcial' | 'Pendiente';
}

export interface SatisfactionSurvey {
  id: string;
  date: string;
  ratingOverall: number; // 1-5
  ratingDentist: number; // 1-5
  ratingFacilities: number; // 1-5
  punctuality: 'Excelente' | 'Aceptable' | 'Con demora';
  comments: string;
  npsScore: number; // 0-10
}

export type PatientFlowStatus = 
  | 'cita_programada'
  | 'pre_formulario_pendiente'
  | 'en_sala_espera'
  | 'en_consulta'
  | 'en_post_consulta'
  | 'completado';

export interface Patient {
  id: string;
  accountUserId?: string;
  recordNumber: string; // Expediente e.g. "EXP-2026-041"
  fullName: string;
  dni: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: 'Femenino' | 'Masculino' | 'Otro';
  address: string;
  insuranceProvider?: string;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  flowStatus: PatientFlowStatus;
  currentRoom?: string; // e.g. "Box 1 - Sillón Principal"
  assignedDentistId: string;
  medicalBackground: MedicalBackground;
  preIntake?: PreIntakeForm;
  odontogram: Odontogram;
  clinicalHistory: ClinicalSessionRecord[];
  treatmentPlan: TreatmentItem[];
  prescriptions: Prescription[];
  xrays: DentalXRay[];
  interconsultations: Interconsultation[];
  invoices: Invoice[];
  surveys: SatisfactionSurvey[];
}

export interface Dentist {
  id: string;
  name: string;
  specialty: string;
  license: string;
  photo: string;
  assignedBox: string;
  availableDays: string[];
  availableSlots: string[];
}

export interface Appointment {
  id: string;
  accountUserId?: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  dentistId: string;
  dentistName: string;
  serviceName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number;
  channel: 'portal_en_linea' | 'llamada_telefonica' | 'recepcion_clinica';
  status: 'confirmada' | 'en_sala' | 'en_atencion' | 'finalizada' | 'cancelada';
  reason: string;
  preIntakeCompleted: boolean;
  reminderSentAt?: string;
  reminderMessage?: string;
}
