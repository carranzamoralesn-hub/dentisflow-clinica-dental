import React, { useState } from 'react';
import { 
  Users, 
  Clock, 
  Stethoscope, 
  Pill, 
  Calendar as CalendarIcon, 
  FileText, 
  Plus, 
  Search, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Heart, 
  Activity, 
  CreditCard, 
  FileSpreadsheet, 
  Send,
  Eye,
  ShieldAlert,
  PhoneCall,
  UserCheck,
  ChevronRight,
  Printer,
  Sparkles,
  Database
} from 'lucide-react';
import { 
  Patient, 
  Appointment, 
  Dentist, 
  TreatmentItem, 
  ClinicalSessionRecord, 
  VitalSigns, 
  Interconsultation, 
  Prescription, 
  Invoice,
  SatisfactionSurvey 
} from '../../types/dental';
import { DENTISTS, CLINICAL_SERVICES } from '../../data/mockData';
import { InteractiveOdontogram } from '../odontogram/InteractiveOdontogram';
import { PrescriptionModal } from './PrescriptionModal';
import { XRayViewerModal } from './XRayViewerModal';
import { InvoiceModal } from './InvoiceModal';
import { DoctorCalendar } from './DoctorCalendar';
import { DatabaseView } from '../database/DatabaseView';
import { useLanguage } from '../../i18n/LanguageContext';

interface ClinicDashboardProps {
  patients: Patient[];
  appointments: Appointment[];
  activePatientId: string;
  onSelectPatient: (id: string) => void;
  onUpdatePatient: (patient: Patient) => void;
  onAddPatient: (newPatient: Patient) => void;
  onDeletePatient: (patientId: string) => void;
  onUpdateAppointmentStatus: (appointmentId: string, status: Appointment['status']) => void;
  onDeleteAppointment: (appointmentId: string) => void;
  onImportBackup: (patients: Patient[], appointments: Appointment[]) => void;
  onResetSampleData: () => void;
  onSupabaseConnectedChange: () => void;
  initialTab?: 'calendario' | 'pre' | 'consulta' | 'post' | 'historial' | 'database';
}

export const ClinicDashboard: React.FC<ClinicDashboardProps> = ({
  patients,
  appointments,
  activePatientId,
  onSelectPatient,
  onUpdatePatient,
  onAddPatient,
  onDeletePatient,
  onUpdateAppointmentStatus,
  onDeleteAppointment,
  onImportBackup,
  onResetSampleData,
  onSupabaseConnectedChange,
  initialTab = 'calendario',
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'calendario' | 'pre' | 'consulta' | 'post' | 'historial' | 'database'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Selected Patient for Clinical Care
  const currentPatient = patients.find((p) => p.id === activePatientId) || patients[0];

  const translateServiceName = (serviceName: string) => {
    const match = CLINICAL_SERVICES.find((s) => s.name === serviceName);
    return match ? (t.domain.services[match.id]?.name || serviceName) : serviceName;
  };

  // Modals state
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [isXRayModalOpen, setIsXRayModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  // New Patient Quick Registration Modal (Reception/Phone call from diagram)
  const [isNewPatientModalOpen, setIsNewPatientModalOpen] = useState(false);
  const [newPatName, setNewPatName] = useState('');
  const [newPatDni, setNewPatDni] = useState('');
  const [newPatPhone, setNewPatPhone] = useState('');
  const [newPatEmail, setNewPatEmail] = useState('');
  const [newPatInsurance, setNewPatInsurance] = useState('Particular');
  const [newPatReason, setNewPatReason] = useState('');
  const [newPatChannel, setNewPatChannel] = useState<'llamada_telefonica' | 'recepcion_clinica'>('recepcion_clinica');

  // Consultation Active Form State
  const [vitalBP, setVitalBP] = useState(
    currentPatient.clinicalHistory[0]?.vitalSigns?.bloodPressure || '120/80'
  );
  const [vitalHR, setVitalHR] = useState(
    currentPatient.clinicalHistory[0]?.vitalSigns?.heartRate || 72
  );
  const [vitalTemp, setVitalTemp] = useState(
    currentPatient.clinicalHistory[0]?.vitalSigns?.temperature || 36.6
  );
  const [vitalO2, setVitalO2] = useState(
    currentPatient.clinicalHistory[0]?.vitalSigns?.oxygenSaturation || 98
  );

  const [examNotes, setExamNotes] = useState('');
  const [diagnosisTitle, setDiagnosisTitle] = useState('K02.1 Caries de la dentina');
  const [selectedToothForPlan, setSelectedToothForPlan] = useState<number>(16);
  const [planProcedureName, setPlanProcedureName] = useState('Restauración con Resina Estética');
  const [planCost, setPlanCost] = useState(85);
  const [planPriority, setPlanPriority] = useState<'Urgente' | 'Alta' | 'Media' | 'Baja'>('Alta');

  // Interconsultation Form State
  const [interReferTo, setInterReferTo] = useState('Cirugía Maxilofacial');
  const [interReason, setInterReason] = useState('Evaluación de terceros molares incluidos');
  const [interSummary, setInterSummary] = useState('Paciente presenta molares con impacto óseo.');

  // Follow-up appointment state
  const [followUpDate, setFollowUpDate] = useState('2026-11-12');
  const [followUpTime, setFollowUpTime] = useState('11:00');
  const [followUpReason, setFollowUpReason] = useState('Control postoperatorio y retiro de puntos');

  // Filtered patients for global search
  const filteredPatients = patients.filter(
    (p) =>
      p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.dni.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.recordNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pre-consultation waiting room queue
  const waitingRoomPatients = patients.filter(
    (p) => p.flowStatus === 'en_sala_espera' || p.flowStatus === 'cita_programada'
  );

  // In-consultation patients
  const inConsultationPatients = patients.filter((p) => p.flowStatus === 'en_consulta');

  // Post-consultation patients
  const postConsultationPatients = patients.filter((p) => p.flowStatus === 'en_post_consulta');

  // Handlers
  const handleCallPatientToBox = (patient: Patient) => {
    const updated: Patient = {
      ...patient,
      flowStatus: 'en_consulta',
      currentRoom: 'Box 1 - Sillón Principal',
    };
    onUpdatePatient(updated);
    onSelectPatient(patient.id);
    setActiveTab('consulta');

    // Update appointment status if matching
    const matchingApt = appointments.find((a) => a.patientId === patient.id && a.date === '2026-11-05');
    if (matchingApt) {
      onUpdateAppointmentStatus(matchingApt.id, 'en_atencion');
    }
  };

  const handleFinishConsultationToPost = () => {
    // Save clinical history record
    const newRecord: ClinicalSessionRecord = {
      id: `hist-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      dentistName: 'Dra. Valentina Arismendi',
      reason: currentPatient.preIntake?.reasonForVisit || 'Atención en Consulta Dental',
      vitalSigns: {
        bloodPressure: vitalBP,
        heartRate: Number(vitalHR),
        temperature: Number(vitalTemp),
        oxygenSaturation: Number(vitalO2),
      },
      examinationSummary: examNotes || 'Examen clínico dental y evaluación intraoral completada satisfactoriamente.',
      diagnosis: diagnosisTitle,
      performedTreatments: [planProcedureName],
      nextStepsNotes: 'Pasar a post-consulta para recetas, radiografías y liquidación de honorarios.',
    };

    const updated: Patient = {
      ...currentPatient,
      flowStatus: 'en_post_consulta',
      currentRoom: 'Recepción & Facturación',
      clinicalHistory: [newRecord, ...currentPatient.clinicalHistory],
    };

    onUpdatePatient(updated);
    setActiveTab('post');
  };

  const handleAddTreatmentPlanItem = () => {
    const newItem: TreatmentItem = {
      id: `tp-${Date.now()}`,
      toothId: selectedToothForPlan,
      procedureName: planProcedureName,
      category: 'Operatoria',
      cost: Number(planCost),
      status: 'Presupuestado',
      priority: planPriority,
      sessions: 1,
    };

    const updated: Patient = {
      ...currentPatient,
      treatmentPlan: [...currentPatient.treatmentPlan, newItem],
    };
    onUpdatePatient(updated);
  };

  const handleAddInterconsultation = (e: React.FormEvent) => {
    e.preventDefault();
    const newInter: Interconsultation = {
      id: `ic-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      fromSpecialty: 'Odontología General',
      toSpecialty: interReferTo,
      doctorReferred: interReferTo.includes('Cirugía') ? 'Dr. Rodrigo San Martín' : 'Dra. Camila Peñaloza',
      reason: interReason,
      clinicalSummary: interSummary,
      status: 'Pendiente',
    };

    const updated: Patient = {
      ...currentPatient,
      interconsultations: [newInter, ...currentPatient.interconsultations],
    };
    onUpdatePatient(updated);
    setInterReason('');
    setInterSummary('');
  };

  const handleCreateNewPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatName || !newPatPhone) return;

    const newPat: Patient = {
      id: `pat-${Date.now()}`,
      recordNumber: `EXP-2026-${String(patients.length + 42).padStart(3, '0')}`,
      fullName: newPatName,
      dni: newPatDni || 'N/A',
      email: newPatEmail || 'paciente@clinica.es',
      phone: newPatPhone,
      birthDate: '1990-01-01',
      gender: 'Otro',
      address: 'Madrid, España',
      insuranceProvider: newPatInsurance,
      emergencyContact: {
        name: 'Familiar Contacto',
        phone: newPatPhone,
        relation: 'Familiar',
      },
      flowStatus: 'en_sala_espera',
      currentRoom: 'Sala de Espera - Turno Inmediato',
      assignedDentistId: 'dentist-1',
      medicalBackground: {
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
      preIntake: {
        submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        reasonForVisit: newPatReason || 'Ingreso en recepción para atención odontológica',
        painLevel: 5,
        bleedingGums: false,
        toothSensitivity: true,
        anestheticBadReaction: false,
        medicalConditions: [],
        consentAccepted: true,
      },
      odontogram: currentPatient.odontogram,
      clinicalHistory: [],
      treatmentPlan: [],
      prescriptions: [],
      xrays: [],
      interconsultations: [],
      invoices: [],
      surveys: [],
    };

    onAddPatient(newPat);
    setIsNewPatientModalOpen(false);
    onSelectPatient(newPat.id);
  };

  return (
    <div className="space-y-6">
      {/* Top Clinical Workflow Stage Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab('calendario')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'calendario'
              ? 'bg-teal-700 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <CalendarIcon className="w-4 h-4 shrink-0" />
          <div className="text-left min-w-0">
            <span className="block text-[10px] opacity-80 uppercase tracking-wider">{t.clinic.stageAgendaKicker}</span>
            <span className="block truncate">{t.clinic.stageAgendaTitle}</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pre')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'pre'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4 shrink-0" />
          <div className="text-left min-w-0">
            <span className="block text-[10px] opacity-80 uppercase tracking-wider">{t.clinic.stage01Kicker}</span>
            <span className="block truncate">{t.clinic.stage01Title}</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('consulta')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'consulta'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Stethoscope className="w-4 h-4 shrink-0" />
          <div className="text-left min-w-0">
            <span className="block text-[10px] opacity-80 uppercase tracking-wider">{t.clinic.stage02Kicker}</span>
            <span className="block truncate">{t.clinic.stage02Title}</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('post')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'post'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Pill className="w-4 h-4 shrink-0" />
          <div className="text-left min-w-0">
            <span className="block text-[10px] opacity-80 uppercase tracking-wider">{t.clinic.stage03Kicker}</span>
            <span className="block truncate">{t.clinic.stage03Title}</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('historial')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'historial'
              ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <div className="text-left min-w-0">
            <span className="block text-[10px] opacity-80 uppercase tracking-wider">{t.clinic.stageRecordsKicker}</span>
            <span className="block truncate">{t.clinic.stageRecordsTitle}</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('database')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'database'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Database className="w-4 h-4 shrink-0" />
          <div className="text-left min-w-0">
            <span className="block text-[10px] opacity-80 uppercase tracking-wider">{t.clinic.stageDbKicker}</span>
            <span className="block truncate">{t.clinic.stageDbTitle}</span>
          </div>
        </button>
      </div>

      {/* Patient In Focus Bar (hidden in Base de Datos tab) */}
      {activeTab !== 'database' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-sm">
            {currentPatient.fullName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{currentPatient.fullName}</h3>
              <span className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded">
                {currentPatient.recordNumber}
              </span>
              <span
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                  currentPatient.flowStatus === 'en_consulta'
                    ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                    : currentPatient.flowStatus === 'en_sala_espera'
                    ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                    : currentPatient.flowStatus === 'en_post_consulta'
                    ? 'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.domain.flowStatus[currentPatient.flowStatus] || currentPatient.flowStatus.replace(/_/g, ' ')}
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-3">
              <span>{t.clinic.currentLocation} <strong>{currentPatient.currentRoom || t.common.notAssigned}</strong></span>
              <span>·</span>
              <span>{t.patient.insuranceLabel}: {currentPatient.insuranceProvider || t.common.particular}</span>
              <span>·</span>
              <span>{t.patient.phoneLabel}: {currentPatient.phone}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="doctor-patient-switcher" className="text-xs text-slate-500 dark:text-slate-400">{t.clinic.switchActivePatient}</label>
          <select
            id="doctor-patient-switcher"
            value={currentPatient.id}
            onChange={(e) => onSelectPatient(e.target.value)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold text-slate-800 dark:text-slate-200 focus:border-teal-500 outline-none"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName} ({t.domain.flowStatus[p.flowStatus] || p.flowStatus.replace(/_/g, ' ')})
              </option>
            ))}
          </select>
        </div>
      </div>
      )}

      {/* ========================================================================= */}
      {/* CALENDARIO DE CITAS & AGENDA MÉDICA                                       */}
      {/* ========================================================================= */}
      {activeTab === 'calendario' && (
        <DoctorCalendar
          appointments={appointments}
          patients={patients}
          onSelectPatient={onSelectPatient}
          onNavigateToConsultation={() => setActiveTab('consulta')}
          onUpdateAppointmentStatus={onUpdateAppointmentStatus}
        />
      )}

      {/* ========================================================================= */}
      {/* ETAPA 1: PRE-CONSULTA (Portal en línea, teléfono, recepción, sala espera) */}
      {/* ========================================================================= */}
      {activeTab === 'pre' && (
        <div className="space-y-6">
          {/* Action Row & Channel Highlights */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                {t.clinic.preModuleTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.clinic.preModuleDesc}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsNewPatientModalOpen(true)}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-xs flex items-center gap-2 transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.clinic.registerPatientBtn}</span>
            </button>
          </div>

          {/* Sala de Espera Activa (Queue Monitor) */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  {t.clinic.waitingRoomTitle(waitingRoomPatients.length)}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.clinic.waitingRoomDesc}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {waitingRoomPatients.map((pat) => {
                const assignedDoc = DENTISTS.find((d) => d.id === pat.assignedDentistId);
                return (
                  <div
                    key={pat.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 hover:border-teal-500 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">{pat.fullName}</h5>
                        <span className="text-[10px] font-mono bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 font-bold px-2 py-0.5 rounded">
                          {pat.recordNumber}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                        <strong>{t.clinic.reasonPrefix}</strong> {pat.preIntake?.reasonForVisit || t.clinic.evalConsult}
                      </p>

                      {/* Pre-intake indicators */}
                      <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                        <span className="bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-semibold px-2 py-0.5 rounded border border-teal-200/60 dark:border-teal-800">
                          {t.clinic.preFormDone}
                        </span>
                        {pat.preIntake?.painLevel && pat.preIntake.painLevel > 5 && (
                          <span className="bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 font-bold px-2 py-0.5 rounded border border-red-200 dark:border-red-800">
                            {t.clinic.painBadge(pat.preIntake.painLevel)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {t.patient.doctorPrefix} {assignedDoc?.name || DENTISTS[0].name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCallPatientToBox(pat)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-teal-600 hover:bg-teal-700 text-white shadow-xs flex items-center gap-1.5 transition-colors"
                      >
                        <span>{t.clinic.callToBoxBtn}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Agenda del Día de la Clínica */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              {t.clinic.dailyScheduleTitle}
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px]">
                    <th className="py-2.5">{t.clinic.colTime}</th>
                    <th className="py-2.5">{t.clinic.colPatient}</th>
                    <th className="py-2.5">{t.clinic.colService}</th>
                    <th className="py-2.5">{t.clinic.colDentist}</th>
                    <th className="py-2.5">{t.clinic.colChannel}</th>
                    <th className="py-2.5 text-center">{t.clinic.colStatus}</th>
                    <th className="py-2.5 text-right">{t.clinic.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {appointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="py-3 font-mono font-bold text-slate-800 dark:text-slate-200">{apt.time}</td>
                      <td className="py-3 font-semibold text-slate-900 dark:text-slate-100">{apt.patientName}</td>
                      <td className="py-3 text-slate-600 dark:text-slate-300">{translateServiceName(apt.serviceName)}</td>
                      <td className="py-3 text-teal-700 dark:text-teal-300 font-medium">{apt.dentistName}</td>
                      <td className="py-3 text-slate-500 dark:text-slate-400">
                        {t.domain.channels[apt.channel] || apt.channel.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            apt.status === 'en_atencion'
                              ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                              : apt.status === 'en_sala'
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                              : apt.status === 'finalizada'
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                              : 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300'
                          }`}
                        >
                          {t.domain.aptStatus[apt.status] || apt.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            const p = patients.find((item) => item.id === apt.patientId);
                            if (p) {
                              onSelectPatient(p.id);
                              setActiveTab('consulta');
                            }
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                        >
                          {t.clinic.viewRecordBtn}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ETAPA 2: CONSULTA (Enfermería, signos vitales, odontograma, diagnóstico, plan) */}
      {/* ========================================================================= */}
      {activeTab === 'consulta' && (
        <div className="space-y-6">
          {/* Header Info Banner */}
          <div className="bg-blue-50/60 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-900 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-blue-950 dark:text-blue-100 flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                {t.clinic.boxAttentionTitle(currentPatient.fullName)}
              </h3>
              <p className="text-xs text-blue-800 dark:text-blue-300">
                {t.clinic.boxAttentionDesc}
              </p>
            </div>

            <button
              type="button"
              onClick={handleFinishConsultationToPost}
              className="px-5 py-2 text-xs font-bold rounded-xl bg-blue-700 hover:bg-blue-800 text-white shadow-xs flex items-center gap-1.5 transition-colors shrink-0"
            >
              <span>{t.clinic.finishToPostBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Triaje de Signos Vitales (Enfermería from diagram) & Antecedentes */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Signos Vitales */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                {t.clinic.vitalsTitle}
              </h4>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label htmlFor="vital-bp" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.clinic.vitalBp}
                  </label>
                  <input
                    id="vital-bp"
                    type="text"
                    value={vitalBP}
                    onChange={(e) => setVitalBP(e.target.value)}
                    placeholder="120/80"
                    className="w-full font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="vital-hr" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.clinic.vitalHr}
                  </label>
                  <input
                    id="vital-hr"
                    type="number"
                    value={vitalHR}
                    onChange={(e) => setVitalHR(Number(e.target.value))}
                    className="w-full font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="vital-o2" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.clinic.vitalO2}
                  </label>
                  <input
                    id="vital-o2"
                    type="number"
                    value={vitalO2}
                    onChange={(e) => setVitalO2(Number(e.target.value))}
                    className="w-full font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="vital-temp" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t.clinic.vitalTemp}
                  </label>
                  <input
                    id="vital-temp"
                    type="number"
                    step="0.1"
                    value={vitalTemp}
                    onChange={(e) => setVitalTemp(Number(e.target.value))}
                    className="w-full font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                {t.clinic.vitalsOkNote}
              </div>
            </div>

            {/* Historial Médico Previo & Alertas */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400" />
                  {t.clinic.medicalHistoryAlertsTitle}
                </span>
                <span className="text-slate-400 dark:text-slate-500 font-normal text-[11px]">{t.clinic.recordPrefix} {currentPatient.recordNumber}</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/40">
                  <span className="font-bold text-red-900 dark:text-red-200 block mb-1">{t.clinic.knownAllergies}</span>
                  <span className="text-red-800 dark:text-red-300 font-medium">
                    {currentPatient.medicalBackground.allergies.length > 0
                      ? currentPatient.medicalBackground.allergies.join(', ')
                      : t.clinic.noKnownAllergies}
                  </span>
                </div>

                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
                  <span className="font-bold text-slate-800 dark:text-slate-100 block mb-1">{t.clinic.systemicDiseases}</span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {currentPatient.medicalBackground.systemicDiseases.length > 0
                      ? currentPatient.medicalBackground.systemicDiseases.join(', ')
                      : t.clinic.noneReported}
                  </span>
                </div>
              </div>

              {currentPatient.preIntake && (
                <div className="p-3 bg-teal-50/50 dark:bg-teal-950/40 rounded-lg border border-teal-200 dark:border-teal-800 text-xs">
                  <span className="font-bold text-teal-900 dark:text-teal-200">{t.clinic.preIntakeReason} </span>
                  <span className="text-teal-800 dark:text-teal-300">{currentPatient.preIntake.reasonForVisit}</span>
                  <div className="text-[11px] text-teal-700 dark:text-teal-400 mt-1">
                    {t.clinic.painShort} {currentPatient.preIntake.painLevel}/10 · {t.clinic.bleedingShort} {currentPatient.preIntake.bleedingGums ? t.common.yes : t.common.no} · {t.clinic.sensitivityShort} {currentPatient.preIntake.toothSensitivity ? t.common.yes : t.common.no}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ODONTOGRAMA DIGITAL INTERACTIVO (Editable) */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  {t.clinic.sessionOdontogramTitle}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.clinic.sessionOdontogramDesc}
                </p>
              </div>
            </div>

            <InteractiveOdontogram
              odontogram={currentPatient.odontogram}
              onChange={(updated) => {
                onUpdatePatient({
                  ...currentPatient,
                  odontogram: updated,
                });
              }}
              readOnly={false}
            />
          </div>

          {/* Diagnóstico & Plan de Tratamiento */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Diagnóstico Clínico */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                {t.clinic.diagnosisTitle}
              </h4>

              <div>
                <label htmlFor="diagnosis-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.clinic.primaryDiagnosis}
                </label>
                <select
                  id="diagnosis-select"
                  value={diagnosisTitle}
                  onChange={(e) => setDiagnosisTitle(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none font-medium"
                >
                  {t.clinic.diagnosisOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="exam-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.clinic.examNotesLabel}
                </label>
                <textarea
                  id="exam-notes"
                  rows={3}
                  value={examNotes}
                  onChange={(e) => setExamNotes(e.target.value)}
                  placeholder={t.clinic.examNotesPlaceholder}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                />
              </div>
            </div>

            {/* Plan de Tratamiento Constructor */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <Plus className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  {t.clinic.addPlanTitle}
                </h4>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label htmlFor="plan-tooth" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.clinic.toothFdiLabel}</label>
                  <input
                    id="plan-tooth"
                    type="number"
                    value={selectedToothForPlan}
                    onChange={(e) => setSelectedToothForPlan(Number(e.target.value))}
                    className="w-full font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="plan-cost" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.clinic.estCostLabel}</label>
                  <input
                    id="plan-cost"
                    type="number"
                    value={planCost}
                    onChange={(e) => setPlanCost(Number(e.target.value))}
                    className="w-full font-mono text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="plan-procedure" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.clinic.procedureLabel}</label>
                <input
                  id="plan-procedure"
                  type="text"
                  value={planProcedureName}
                  onChange={(e) => setPlanProcedureName(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                />
              </div>

              <div className="flex justify-between items-center pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-600 dark:text-slate-300 font-semibold">{t.clinic.priorityLabel}</span>
                  {(['Urgente', 'Alta', 'Media', 'Baja'] as const).map((pri) => (
                    <button
                      key={pri}
                      type="button"
                      onClick={() => setPlanPriority(pri)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        planPriority === pri ? 'bg-teal-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t.domain.priorities[pri] || pri}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleAddTreatmentPlanItem}
                  className="px-4 py-2 text-xs font-bold rounded-lg bg-teal-600 hover:bg-teal-700 text-white shadow-xs transition-colors"
                >
                  {t.clinic.addToPlanBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ETAPA 3: POST-CONSULTA (Interconsultas, recetas, pruebas, facturación, salida) */}
      {/* ========================================================================= */}
      {activeTab === 'post' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-amber-50/70 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-amber-950 dark:text-amber-100 flex items-center gap-2">
                <Pill className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                {t.clinic.postModuleTitle}
              </h3>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                {t.clinic.postModuleDesc}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsInvoiceModalOpen(true)}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>{t.clinic.checkoutBillingBtn}</span>
              </button>
            </div>
          </div>

          {/* Quick Action Cards Grid for Post-Consultation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Recetas */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 flex items-center justify-center mb-2">
                  <Pill className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase">{t.clinic.rxCardTitle}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {t.clinic.rxCountDesc(currentPatient.prescriptions.length)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsRxModalOpen(true)}
                className="w-full mt-3 py-1.5 px-3 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-teal-600 text-white hover:bg-slate-800 dark:hover:bg-teal-700 transition-colors"
              >
                {t.clinic.issuePrintRxBtn}
              </button>
            </div>

            {/* Pruebas / Radiografías */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 flex items-center justify-center mb-2">
                  <Eye className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase">{t.clinic.xrayCardTitle}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {t.clinic.xrayCountDesc(currentPatient.xrays.length)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsXRayModalOpen(true)}
                className="w-full mt-3 py-1.5 px-3 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors"
              >
                {t.clinic.openXrayViewerBtn}
              </button>
            </div>

            {/* Citas de Seguimiento */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 flex items-center justify-center mb-2">
                  <CalendarIcon className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase">{t.clinic.followUpTitle}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {t.clinic.followUpDesc}
                </p>
              </div>
              <div className="mt-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
                {t.clinic.suggestedNextApt} <strong>{followUpDate} ({followUpTime})</strong>
              </div>
            </div>

            {/* Encuestas de Satisfacción */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 flex items-center justify-center mb-2">
                  <Heart className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase">{t.clinic.qualitySurveysTitle}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {t.clinic.avgNps} <strong className="text-teal-700 dark:text-teal-300">9.8 / 10</strong>
                </p>
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {currentPatient.surveys.length > 0 ? t.clinic.surveyCompleted : t.clinic.surveyPending}
              </div>
            </div>
          </div>

          {/* Gestión de Interconsultas */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Send className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                {t.clinic.newInterconsultTitle}
              </h4>

              <form onSubmit={handleAddInterconsultation} className="space-y-3 text-xs">
                <div>
                  <label htmlFor="inter-specialty" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t.clinic.targetSpecialty}
                  </label>
                  <select
                    id="inter-specialty"
                    value={interReferTo}
                    onChange={(e) => setInterReferTo(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  >
                    {t.clinic.specialties.map((sp) => (
                      <option key={sp.value} value={sp.value}>
                        {sp.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="inter-reason" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t.clinic.interReason}
                  </label>
                  <input
                    id="inter-reason"
                    type="text"
                    required
                    value={interReason}
                    onChange={(e) => setInterReason(e.target.value)}
                    placeholder={t.clinic.interReasonPlaceholder}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inter-summary" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t.clinic.interSummary}
                  </label>
                  <textarea
                    id="inter-summary"
                    rows={2}
                    value={interSummary}
                    onChange={(e) => setInterSummary(e.target.value)}
                    placeholder={t.clinic.interSummaryPlaceholder}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-bold rounded-lg bg-slate-900 dark:bg-teal-600 text-white hover:bg-slate-800 dark:hover:bg-teal-700 transition-colors"
                  >
                    {t.clinic.registerInterBtn}
                  </button>
                </div>
              </form>
            </div>

            {/* List of active Interconsultations */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center justify-between">
                <span>{t.clinic.activeInterconsults(currentPatient.interconsultations.length)}</span>
                <span className="text-slate-400 dark:text-slate-500 font-normal text-[11px]">{t.clinic.recordPrefix} {currentPatient.recordNumber}</span>
              </h4>

              {currentPatient.interconsultations.length > 0 ? (
                <div className="space-y-3">
                  {currentPatient.interconsultations.map((ic) => (
                    <div key={ic.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs space-y-1.5">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {t.clinic.specialties.find((s) => s.value === ic.toSpecialty)?.label || ic.toSpecialty}
                        </span>
                        <span className="bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 font-semibold px-2 py-0.5 rounded text-[10px]">
                          {ic.status}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 font-medium">{t.clinic.reasonPrefix} {ic.reason}</p>
                      <p className="text-slate-500 dark:text-slate-400 text-[11px]">{ic.clinicalSummary}</p>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 pt-1">
                        {t.clinic.referredBy} {ic.fromSpecialty} · {t.patient.datePrefix} {ic.date}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
                  {t.clinic.noInterconsults}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ETAPA 4: HISTORIAL CLÍNICO GLOBAL & BÚSQUEDA DE EXPEDIENTES             */}
      {/* ========================================================================= */}
      {activeTab === 'historial' && (
        <div className="space-y-6">
          {/* Search bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label={t.clinic.searchPatientsPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.clinic.searchPatientsPlaceholder}
                className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
              />
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
              {t.clinic.recordsFound(filteredPatients.length)}
            </span>
          </div>

          {/* Patients Registry Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 flex justify-between items-center">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {t.clinic.globalRegistryTitle}
              </h4>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px] bg-slate-50/50 dark:bg-slate-800/40">
                    <th className="py-2.5 px-4">{t.clinic.colRecordNum}</th>
                    <th className="py-2.5 px-4">{t.clinic.colPatient}</th>
                    <th className="py-2.5 px-4">{t.patient.dniLabel}</th>
                    <th className="py-2.5 px-4">{t.clinic.colCriticalAllergies}</th>
                    <th className="py-2.5 px-4">{t.patient.insuranceLabel}</th>
                    <th className="py-2.5 px-4 text-center">{t.clinic.colConsults}</th>
                    <th className="py-2.5 px-4 text-right">{t.clinic.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredPatients.map((pat) => (
                    <tr
                      key={pat.id}
                      onClick={() => onSelectPatient(pat.id)}
                      className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${
                        pat.id === currentPatient.id ? 'bg-teal-50/40 dark:bg-teal-950/30' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-mono font-bold text-teal-700 dark:text-teal-300">{pat.recordNumber}</td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">{pat.fullName}</td>
                      <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">{pat.dni}</td>
                      <td className="py-3 px-4">
                        {pat.medicalBackground.allergies.length > 0 ? (
                          <span className="text-red-700 dark:text-red-300 font-bold bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 px-2 py-0.5 rounded text-[10px]">
                            {pat.medicalBackground.allergies[0]}
                          </span>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">{t.common.none}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{pat.insuranceProvider || t.common.particular}</td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-slate-700 dark:text-slate-200">
                        {pat.clinicalHistory.length}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPatient(pat.id);
                            setActiveTab('consulta');
                          }}
                          className="px-3 py-1 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                        >
                          {t.clinic.openRecordBtn}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Deep inspection of active patient record */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  {t.clinic.fullRecordTitle(currentPatient.fullName, currentPatient.recordNumber)}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.patient.phoneLabel}: {currentPatient.phone} · {currentPatient.address} · {t.clinic.birthPrefix} {currentPatient.birthDate}
                </p>
              </div>
            </div>

            {/* Readonly Odontogram */}
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1">
                {t.clinic.odontogramStatusLabel}
              </span>
              <InteractiveOdontogram odontogram={currentPatient.odontogram} readOnly={true} />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* BASE DE DATOS (SOLO ACCESIBLE DESDE VISTA DE DOCTOR)                      */}
      {/* ========================================================================= */}
      {activeTab === 'database' && (
        <DatabaseView
          patients={patients}
          appointments={appointments}
          onSelectPatientAndNavigate={(patientId) => {
            onSelectPatient(patientId);
            setActiveTab('historial');
          }}
          onAddPatient={onAddPatient}
          onDeletePatient={onDeletePatient}
          onUpdateAppointmentStatus={onUpdateAppointmentStatus}
          onDeleteAppointment={onDeleteAppointment}
          onImportBackup={onImportBackup}
          onResetSampleData={onResetSampleData}
          onSupabaseConnectedChange={onSupabaseConnectedChange}
        />
      )}

      {/* MODAL: REGISTRO RÁPIDO DE PACIENTE (Canales: Recepción o Teléfono) */}
      {isNewPatientModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/70">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {t.clinic.newPatientModalTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.clinic.newPatientModalDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={t.clinic.closeNewPatientAria}
                onClick={() => setIsNewPatientModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewPatient} className="p-6 space-y-4 text-xs">
              {/* Channel selector */}
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  {t.clinic.intakeChannelLabel}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewPatChannel('recepcion_clinica')}
                    className={`py-2 px-3 rounded-lg border font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      newPatChannel === 'recepcion_clinica'
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span>{t.clinic.clinicReception}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewPatChannel('llamada_telefonica')}
                    className={`py-2 px-3 rounded-lg border font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                      newPatChannel === 'llamada_telefonica'
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>{t.clinic.phoneCall}</span>
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="modal-pat-name" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.fullNameReq}</label>
                <input
                  id="modal-pat-name"
                  type="text"
                  required
                  value={newPatName}
                  onChange={(e) => setNewPatName(e.target.value)}
                  placeholder={t.clinic.fullNamePh}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="modal-pat-dni" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.dniLabel}</label>
                  <input
                    id="modal-pat-dni"
                    type="text"
                    value={newPatDni}
                    onChange={(e) => setNewPatDni(e.target.value)}
                    placeholder="12345678-Z"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="modal-pat-phone" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.phoneReq}</label>
                  <input
                    id="modal-pat-phone"
                    type="tel"
                    required
                    value={newPatPhone}
                    onChange={(e) => setNewPatPhone(e.target.value)}
                    placeholder="+34 600 000 000"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="modal-pat-insurance" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.insuranceLabel}</label>
                <select
                  id="modal-pat-insurance"
                  value={newPatInsurance}
                  onChange={(e) => setNewPatInsurance(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none"
                >
                  <option value="Particular">{t.clinic.noInsuranceOption}</option>
                  <option value="Sanitas Dental">Sanitas Dental</option>
                  <option value="Adeslas Dental">Adeslas Dental</option>
                  <option value="Mapfre Salud Dental">Mapfre Salud Dental</option>
                </select>
              </div>

              <div>
                <label htmlFor="modal-pat-reason" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.clinic.preIntakeReason}</label>
                <div className="flex flex-wrap gap-1 mb-2">
                  {t.clinic.reasonQuickReasons.map((motivo) => (
                    <button
                      key={motivo}
                      type="button"
                      onClick={() => setNewPatReason(motivo)}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium transition-colors border ${
                        newPatReason === motivo
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {motivo}
                    </button>
                  ))}
                </div>
                <input
                  id="modal-pat-reason"
                  type="text"
                  value={newPatReason}
                  onChange={(e) => setNewPatReason(e.target.value)}
                  placeholder={t.clinic.reasonPh}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewPatientModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-lg bg-teal-600 hover:bg-teal-700 text-white shadow-xs"
                >
                  {t.clinic.registerWaitingRoomBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modals */}
      {isRxModalOpen && (
        <PrescriptionModal
          isOpen={true}
          onClose={() => setIsRxModalOpen(false)}
          patient={currentPatient}
          onSavePrescription={(newRx) => {
            const updated: Patient = {
              ...currentPatient,
              prescriptions: [newRx, ...currentPatient.prescriptions],
            };
            onUpdatePatient(updated);
          }}
        />
      )}

      {isXRayModalOpen && (
        <XRayViewerModal
          isOpen={true}
          onClose={() => setIsXRayModalOpen(false)}
          patient={currentPatient}
        />
      )}

      {isInvoiceModalOpen && (
        <InvoiceModal
          isOpen={true}
          onClose={() => setIsInvoiceModalOpen(false)}
          patient={currentPatient}
          onProcessPayment={(invoice) => {
            const updated: Patient = {
              ...currentPatient,
              flowStatus: 'completado',
              currentRoom: 'Atención Completada - Salida',
              invoices: [invoice, ...currentPatient.invoices],
            };
            onUpdatePatient(updated);
          }}
        />
      )}
    </div>
  );
};
