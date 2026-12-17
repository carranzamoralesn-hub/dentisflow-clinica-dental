import React, { useState, useMemo, useRef } from 'react';
import {
  Database,
  Users,
  Calendar,
  Search,
  Download,
  Upload,
  Plus,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  RotateCcw,
  Key,
  Terminal,
  X,
} from 'lucide-react';
import { Patient, Appointment } from '../../types/dental';
import { DENTISTS, CLINICAL_SERVICES, createInitialOdontogram } from '../../data/mockData';
import {
  getSupabaseCredentials,
  saveSupabaseCredentials,
  isSupabaseConfigured,
  dentalDb,
  SUPABASE_SQL_SCHEMA,
} from '../../lib/supabase';
import { useLanguage } from '../../i18n/LanguageContext';

interface DatabaseViewProps {
  patients: Patient[];
  appointments: Appointment[];
  onSelectPatientAndNavigate: (patientId: string, targetView: 'patient' | 'clinic') => void;
  onAddPatient: (patient: Patient) => void;
  onDeletePatient: (patientId: string) => void;
  onUpdateAppointmentStatus: (aptId: string, status: Appointment['status']) => void;
  onDeleteAppointment: (aptId: string) => void;
  onImportBackup: (patients: Patient[], appointments: Appointment[]) => void;
  onResetSampleData: () => void;
  onSupabaseConnectedChange: () => void;
}

export const DatabaseView: React.FC<DatabaseViewProps> = ({
  patients,
  appointments,
  onSelectPatientAndNavigate,
  onAddPatient,
  onDeletePatient,
  onUpdateAppointmentStatus,
  onDeleteAppointment,
  onImportBackup,
  onResetSampleData,
  onSupabaseConnectedChange,
}) => {
  const { t } = useLanguage();
  const flowLabels = t.domain.flowStatus;
  const aptStatusLabels = t.domain.aptStatus;
  const translateServiceName = (serviceName: string) => {
    const match = CLINICAL_SERVICES.find((s) => s.name === serviceName);
    return match ? (t.domain.services[match.id]?.name || serviceName) : serviceName;
  };

  const [activeTab, setActiveTab] = useState<'pacientes' | 'citas' | 'nube'>('pacientes');

  // Search & Filter states
  const [patientSearch, setPatientSearch] = useState('');
  const [patientFlowFilter, setPatientFlowFilter] = useState<string>('todos');
  const [aptSearch, setAptSearch] = useState('');
  const [aptStatusFilter, setAptStatusFilter] = useState<string>('todas');

  // Inline confirmation states (no window.confirm)
  const [confirmDeletePatientId, setConfirmDeletePatientId] = useState<string | null>(null);
  const [confirmDeleteAptId, setConfirmDeleteAptId] = useState<string | null>(null);
  const [confirmResetSample, setConfirmResetSample] = useState(false);

  // Add patient form modal state
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newDni, setNewDni] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newInsurance, setNewInsurance] = useState('Particular');
  const [newDentistId, setNewDentistId] = useState(DENTISTS[0].id);

  // Supabase connection state
  const initialCreds = getSupabaseCredentials();
  const [supabaseUrl, setSupabaseUrl] = useState(initialCreds.url);
  const [supabaseKey, setSupabaseKey] = useState(initialCreds.anonKey);
  const [testingConn, setTestingConn] = useState(false);
  const [syncingDb, setSyncingDb] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isConnected = isSupabaseConfigured();

  // Filtered Patients
  const filteredPatients = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesFlow = patientFlowFilter === 'todos' || p.flowStatus === patientFlowFilter;
      if (!matchesFlow) return false;
      if (!q) return true;
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.recordNumber.toLowerCase().includes(q) ||
        p.dni.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        (p.insuranceProvider || '').toLowerCase().includes(q)
      );
    });
  }, [patients, patientSearch, patientFlowFilter]);

  // Filtered Appointments
  const filteredAppointments = useMemo(() => {
    const q = aptSearch.trim().toLowerCase();
    return appointments.filter((a) => {
      const matchesStatus = aptStatusFilter === 'todas' || a.status === aptStatusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        a.patientName.toLowerCase().includes(q) ||
        a.dentistName.toLowerCase().includes(q) ||
        a.serviceName.toLowerCase().includes(q) ||
        a.date.includes(q) ||
        a.id.toLowerCase().includes(q)
      );
    });
  }, [appointments, aptSearch, aptStatusFilter]);

  // Summary counters
  const totalTreatments = useMemo(
    () => patients.reduce((acc, p) => acc + p.treatmentPlan.length, 0),
    [patients]
  );
  const totalCompletedApts = useMemo(
    () => appointments.filter((a) => a.status === 'finalizada').length,
    [appointments]
  );

  // Handlers
  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newDni.trim()) return;

    const created: Patient = {
      id: `pat-${Date.now()}`,
      recordNumber: `EXP-2026-${String(patients.length + 101).padStart(3, '0')}`,
      fullName: newFullName.trim(),
      dni: newDni.trim(),
      email: newEmail.trim() || t.common.noEmail,
      phone: newPhone.trim() || t.common.noPhone,
      birthDate: '1990-01-01',
      gender: 'Otro',
      address: t.common.addressPending,
      insuranceProvider: newInsurance.trim() || 'Particular',
      emergencyContact: {
        name: t.common.pendingRecord,
        phone: newPhone.trim() || '',
        relation: 'Familiar',
      },
      flowStatus: 'cita_programada',
      assignedDentistId: newDentistId,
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
      odontogram: createInitialOdontogram(),
      clinicalHistory: [],
      treatmentPlan: [],
      prescriptions: [],
      xrays: [],
      interconsultations: [],
      invoices: [],
      surveys: [],
    };

    onAddPatient(created);
    setNewFullName('');
    setNewDni('');
    setNewPhone('');
    setNewEmail('');
    setNewInsurance('Particular');
    setIsAddPatientOpen(false);
    setFeedbackBanner({
      type: 'success',
      text: t.database.feedbackPatientAdded(created.fullName, created.recordNumber),
    });
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPatientsCsv = () => {
    const headers = [
      'ID',
      t.clinic.colRecordNum,
      t.clinic.colPatient,
      t.patient.dniLabel,
      t.patient.phoneLabel,
      t.patient.emailReq.replace(' *', ''),
      t.patient.insuranceLabel,
      t.database.colClinicalStatus,
      t.clinic.colConsults,
      t.database.kpiTreatments,
    ];
    const rows = patients.map((p) => [
      p.id,
      p.recordNumber,
      `"${p.fullName.replace(/"/g, '""')}"`,
      p.dni,
      `"${p.phone}"`,
      p.email,
      `"${p.insuranceProvider || t.common.particular}"`,
      flowLabels[p.flowStatus] || p.flowStatus,
      p.clinicalHistory.length,
      p.treatmentPlan.length,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadFile('\uFEFF' + csv, `dentisflow_pacientes_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
    setFeedbackBanner({ type: 'success', text: t.database.feedbackPatientsCsv });
  };

  const handleExportAppointmentsCsv = () => {
    const headers = [
      'ID',
      t.database.colDateTime,
      t.clinic.colTime,
      t.clinic.colPatient,
      t.clinic.colDentist,
      t.clinic.colService,
      t.calendar.colDuration,
      t.clinic.colChannel,
      t.clinic.colStatus,
    ];
    const rows = appointments.map((a) => [
      a.id,
      a.date,
      a.time,
      `"${a.patientName.replace(/"/g, '""')}"`,
      `"${a.dentistName.replace(/"/g, '""')}"`,
      `"${translateServiceName(a.serviceName).replace(/"/g, '""')}"`,
      a.durationMinutes,
      t.domain.channels[a.channel] || a.channel,
      aptStatusLabels[a.status] || a.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadFile('\uFEFF' + csv, `dentisflow_citas_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
    setFeedbackBanner({ type: 'success', text: t.database.feedbackAptsCsv });
  };

  const handleExportJsonBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      patients,
      appointments,
    };
    downloadFile(
      JSON.stringify(backup, null, 2),
      `dentisflow_respaldo_${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
    setFeedbackBanner({ type: 'success', text: t.database.feedbackJsonExported });
  };

  const handleImportJsonBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.patients) || !Array.isArray(parsed.appointments)) {
          setFeedbackBanner({
            type: 'error',
            text: t.database.feedbackJsonInvalid,
          });
          return;
        }
        onImportBackup(parsed.patients, parsed.appointments);
        setFeedbackBanner({
          type: 'success',
          text: t.database.feedbackJsonLoaded(parsed.patients.length, parsed.appointments.length),
        });
      } catch {
        setFeedbackBanner({
          type: 'error',
          text: t.database.feedbackJsonReadError,
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSaveAndTestSupabase = async () => {
    saveSupabaseCredentials(supabaseUrl, supabaseKey);
    setTestingConn(true);
    setFeedbackBanner({ type: 'info', text: t.database.feedbackTestingConn });
    const res = await dentalDb.testConnection();
    setTestingConn(false);
    setFeedbackBanner({ type: res.success ? 'success' : 'error', text: res.message });
    onSupabaseConnectedChange();
  };

  const handleSyncToSupabase = async () => {
    setSyncingDb(true);
    const res = await dentalDb.syncAllData(patients, appointments);
    setSyncingDb(false);
    setFeedbackBanner({ type: res.success ? 'success' : 'error', text: res.message });
    onSupabaseConnectedChange();
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Strip (Clean hairline dividers, tabular numerals) */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.database.kpiPatients}</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-1">
            {patients.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t.database.kpiPatientsSub}</div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.database.kpiAppointments}</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-1">
            {appointments.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {t.database.kpiAppointmentsSub(totalCompletedApts, appointments.length - totalCompletedApts)}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.database.kpiTreatments}</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-1">
            {totalTreatments}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t.database.kpiTreatmentsSub}</div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.database.kpiStorage}</div>
          <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1.5">
            {isConnected ? t.database.storageSupabase : t.database.storageLocal}
          </div>
          <div className="text-[11px] text-teal-700 dark:text-teal-400 font-medium mt-0.5">
            {isConnected ? t.database.storageSupabaseSub : t.database.storageLocalSub}
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
            feedbackBanner.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : feedbackBanner.type === 'error'
              ? 'bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
              : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
            )}
            <span>{feedbackBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label={t.database.closeBannerAria}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-0">
        <div className="flex items-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('pacientes')}
            className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'pacientes'
                ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{t.database.tabPatients(patients.length)}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('citas')}
            className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'citas'
                ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{t.database.tabAppointments(appointments.length)}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('nube')}
            className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'nube'
                ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>{t.database.tabCloud}</span>
          </button>
        </div>

        {/* Quick Export Buttons */}
        <div className="flex items-center gap-2 pb-2">
          <button
            type="button"
            onClick={handleExportJsonBackup}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.database.jsonBackupBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddPatientOpen(true)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.database.newPatientBtn}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: TABLA DE PACIENTES */}
      {activeTab === 'pacientes' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Search & Filter Toolbar */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label={t.database.searchPatientsPlaceholder}
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder={t.database.searchPatientsPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={t.database.colClinicalStatus}
                value={patientFlowFilter}
                onChange={(e) => setPatientFlowFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none focus:border-teal-600"
              >
                <option value="todos">{t.database.allStatuses}</option>
                {Object.entries(flowLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleExportPatientsCsv}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.database.exportCsvBtn}</span>
              </button>
            </div>
          </div>

          {/* Table */}
          {filteredPatients.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-semibold">
                    <th className="py-3 px-4 whitespace-nowrap">{t.clinic.colRecordNum}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.clinic.colPatient}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.patient.dniLabel}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.database.colContact}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.patient.insuranceLabel}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.database.colClinicalStatus}</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">{t.database.colRecords}</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">{t.database.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredPatients.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums font-semibold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                        {p.recordNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{p.fullName}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{p.gender} · {p.birthDate}</div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {p.dni}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-mono tabular-nums text-slate-800 dark:text-slate-200">{p.phone}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[180px]">{p.email}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {p.insuranceProvider || t.common.particular}
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {flowLabels[p.flowStatus] || p.flowStatus}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {p.clinicalHistory.length} {t.database.consShort} / {p.treatmentPlan.length} {t.database.tratShort}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmDeletePatientId === p.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeletePatient(p.id);
                                setConfirmDeletePatientId(null);
                                setFeedbackBanner({
                                  type: 'info',
                                  text: t.database.feedbackPatientDeleted(p.fullName),
                                });
                              }}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded bg-red-600 text-white hover:bg-red-700"
                            >
                              {t.common.confirm}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePatientId(null)}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              {t.common.cancel}
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSelectPatientAndNavigate(p.id, 'clinic')}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-600 hover:text-teal-700 dark:hover:text-teal-300 transition-colors inline-flex items-center gap-1"
                              title={t.database.openInDoctorTooltip}
                            >
                              <Eye className="w-3 h-3" />
                              <span>{t.database.recordBtn}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePatientId(p.id)}
                              disabled={patients.length <= 1}
                              className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-600 hover:border-red-300 disabled:opacity-40 transition-colors"
                              title={patients.length <= 1 ? t.database.deletePatientMinTooltip : t.database.deletePatientTooltip}
                              aria-label={`${t.database.deletePatientTooltip} ${p.fullName}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t.database.noPatientsFound}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.database.noPatientsHint}
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TABLA DE CITAS */}
      {activeTab === 'citas' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label={t.database.searchAptsPlaceholder}
                value={aptSearch}
                onChange={(e) => setAptSearch(e.target.value)}
                placeholder={t.database.searchAptsPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={t.clinic.colStatus}
                value={aptStatusFilter}
                onChange={(e) => setAptStatusFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none focus:border-teal-600"
              >
                <option value="todas">{t.database.allStatuses}</option>
                {Object.entries(aptStatusLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleExportAppointmentsCsv}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.database.exportCsvBtn}</span>
              </button>
            </div>
          </div>

          {filteredAppointments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 font-semibold">
                    <th className="py-3 px-4 whitespace-nowrap">{t.database.colDateTime}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.clinic.colPatient}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.clinic.colService}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.clinic.colDentist}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.clinic.colChannel}</th>
                    <th className="py-3 px-4 whitespace-nowrap">{t.clinic.colStatus}</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">{t.database.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{apt.date}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{apt.time} {t.common.hrs} ({apt.durationMinutes} {t.common.min})</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{apt.patientName}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{apt.patientPhone}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{translateServiceName(apt.serviceName)}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 max-w-[240px]">{apt.reason}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">{apt.dentistName}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {t.domain.channels[apt.channel] || apt.channel.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <select
                          aria-label={`${t.clinic.colStatus} - ${apt.patientName}`}
                          value={apt.status}
                          onChange={(e) =>
                            onUpdateAppointmentStatus(apt.id, e.target.value as Appointment['status'])
                          }
                          className="text-[11px] font-semibold px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none focus:border-teal-600"
                        >
                          {Object.entries(aptStatusLabels).map(([key, label]) => (
                            <option key={key} value={key}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {confirmDeleteAptId === apt.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteAppointment(apt.id);
                                setConfirmDeleteAptId(null);
                                setFeedbackBanner({
                                  type: 'info',
                                  text: t.database.feedbackAptDeleted(apt.patientName, apt.date),
                                });
                              }}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded bg-red-600 text-white hover:bg-red-700"
                            >
                              {t.common.confirm}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteAptId(null)}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              {t.common.cancel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteAptId(apt.id)}
                            className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-600 hover:border-red-300 transition-colors"
                            title={apt.patientName}
                            aria-label={apt.patientName}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t.database.noAptsFound}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.database.noAptsHint}</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SUPABASE & RESPALDOS */}
      {activeTab === 'nube' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Supabase Credentials & Sync */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.database.supabaseTitle}</h3>
              </div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {isConnected ? t.database.connectedBadge : t.database.localBadge}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="supabase-url-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.database.projectUrlLabel}
                </label>
                <input
                  id="supabase-url-input"
                  type="text"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  placeholder="https://tuproyecto.supabase.co"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono focus:border-teal-600 outline-none"
                />
              </div>

              <div>
                <label htmlFor="supabase-key-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.database.anonKeyLabel}
                </label>
                <textarea
                  id="supabase-key-input"
                  rows={3}
                  value={supabaseKey}
                  onChange={(e) => setSupabaseKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono focus:border-teal-600 outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveAndTestSupabase}
                  disabled={testingConn}
                  className="px-4 py-2 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingConn ? 'animate-spin' : ''}`} />
                  <span>{testingConn ? t.database.testingBtn : t.database.saveTestBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSyncToSupabase}
                  disabled={syncingDb || !isConnected}
                  className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-600 transition-colors inline-flex items-center gap-1.5 disabled:opacity-40 whitespace-nowrap shrink-0"
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>{syncingDb ? t.database.syncingBtn : t.database.uploadCurrentBtn}</span>
                </button>

                {isConnected && (
                  <button
                    type="button"
                    onClick={() => {
                      setSupabaseUrl('');
                      setSupabaseKey('');
                      saveSupabaseCredentials('', '');
                      onSupabaseConnectedChange();
                      setFeedbackBanner({
                        type: 'info',
                        text: t.database.feedbackSupabaseDisconnected,
                      });
                    }}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    {t.database.disconnectBtn}
                  </button>
                )}
              </div>
            </div>

            {/* Local JSON Backup & Reset Section */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{t.database.localBackupTitle}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t.database.localBackupDesc}
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportJsonBackup}
                className="hidden"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportJsonBackup}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.database.downloadJsonBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 inline-flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.database.importJsonBtn}</span>
                </button>

                {confirmResetSample ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetSampleData();
                        setConfirmResetSample(false);
                        setFeedbackBanner({
                          type: 'info',
                          text: t.database.feedbackSampleRestored,
                        });
                      }}
                      className="px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                    >
                      {t.database.confirmResetBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetSample(false)}
                      className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      {t.common.cancel}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetSample(true)}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.database.resetSampleBtn}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: SQL Script for Supabase */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.database.sqlScriptTitle}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.database.sqlScriptDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? t.database.copiedBtn : t.database.copySqlBtn}</span>
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex-1">
              <pre className="p-4 text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-[420px] leading-relaxed">
                {SUPABASE_SQL_SCHEMA}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Nuevo Paciente */}
      {isAddPatientOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          onClick={() => setIsAddPatientOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.database.modalTitle}</h3>
              <button
                type="button"
                onClick={() => setIsAddPatientOpen(false)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePatient} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="db-new-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.fullNameReq}</label>
                  <input
                    id="db-new-name"
                    type="text"
                    required
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    placeholder={t.clinic.fullNamePh}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="db-new-dni" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.dniReq}</label>
                  <input
                    id="db-new-dni"
                    type="text"
                    required
                    value={newDni}
                    onChange={(e) => setNewDni(e.target.value)}
                    placeholder="45891234-A"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="db-new-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.phoneLabel}</label>
                  <input
                    id="db-new-phone"
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+34 600 000 000"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="db-new-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.emailReq.replace(' *', '')}</label>
                  <input
                    id="db-new-email"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="paciente@correo.com"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="db-new-insurance" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.insuranceLabel}</label>
                  <input
                    id="db-new-insurance"
                    type="text"
                    value={newInsurance}
                    onChange={(e) => setNewInsurance(e.target.value)}
                    placeholder="Particular / Sanitas / Adeslas"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="db-new-dentist" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.database.assignedDentistLabel}</label>
                  <select
                    id="db-new-dentist"
                    value={newDentistId}
                    onChange={(e) => setNewDentistId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  >
                    {DENTISTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} — {t.domain.dentists[d.id]?.specialty || d.specialty}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddPatientOpen(false)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700"
                >
                  {t.database.savePatientBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
