import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  FileText, 
  CheckCircle2, 
  ShieldAlert, 
  AlertCircle, 
  Pill, 
  FileSpreadsheet, 
  Activity, 
  Eye, 
  ChevronRight, 
  Sparkles,
  Phone,
  Mail,
  HeartHandshake,
  Maximize2,
  X,
  Bell,
  BellRing,
  Send,
  Loader2,
  LogOut
} from 'lucide-react';
import { Patient, Appointment, Dentist, Prescription, DentalXRay, SatisfactionSurvey } from '../../types/dental';
import { DENTISTS, CLINICAL_SERVICES } from '../../data/mockData';
import { InteractiveOdontogram } from '../odontogram/InteractiveOdontogram';
import { PrescriptionModal } from '../clinic/PrescriptionModal';
import { XRayViewerModal } from '../clinic/XRayViewerModal';
import { PatientSurveyModal } from '../clinic/PatientSurveyModal';
import { GoogleSignInButton } from '../auth/GoogleSignInButton';
import { useLanguage } from '../../i18n/LanguageContext';
import { playAccessibilityTone, speakText } from '../../lib/accessibilityAudio';
import {
  initGmailAuth,
  googleSignInGmail,
  logoutGmail,
  sendGmailReminder,
  getGmailAccessToken,
  getCurrentGmailUser,
} from '../../lib/gmailService';
import clinicHeroImg from '../../assets/images/clinic_hero_dental_1794815433690.jpg';
import dentalCheckupImg from '../../assets/images/dental_checkup_consult_1794815433123.jpg';
import dentalTechImg from '../../assets/images/dental_tech_suite_1794815434266.jpg';
import xrayPanoramicImg from '../../assets/images/xray_panoramic_dental_1794815434698.jpg';

function getLocalDateISO(offsetDays = 0): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCalendarDaysUntil(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 999;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getReminderDateISO(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  target.setDate(target.getDate() - 2);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(target.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

interface SentReminderRecord {
  sentAt: string;
  message: string;
  date: string;
  time: string;
}

const ResilientImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-teal-50 dark:from-slate-800 dark:to-slate-900 text-teal-700 dark:text-teal-300 p-3 text-center ${className}`}
      >
        <Activity className="w-6 h-6 opacity-70 mb-1" />
        {fallbackLabel && (
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 line-clamp-2">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

interface PatientPortalProps {
  patients: Patient[];
  appointments: Appointment[];
  activePatientId: string;
  onSelectPatient: (id: string) => void;
  onBookAppointment: (appointment: Appointment, newPatientData?: Partial<Patient>) => void;
  onUpdatePreIntake: (patientId: string, preIntakeData: any) => void;
  onSubmitSurvey: (patientId: string, survey: SatisfactionSurvey) => void;
  lockedToAccount?: boolean;
  blindMode?: boolean;
  onRecordReminder?: (aptId: string, sentAt: string, message: string) => void;
  isGuest?: boolean;
  onRequireAccount?: () => void;
}

export const PatientPortal: React.FC<PatientPortalProps> = ({
  patients,
  appointments,
  activePatientId,
  onSelectPatient,
  onBookAppointment,
  onUpdatePreIntake,
  onSubmitSurvey,
  lockedToAccount = false,
  blindMode = false,
  onRecordReminder,
  isGuest = false,
  onRequireAccount,
}) => {
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'agendar' | 'historial' | 'citas' | 'recetas' | 'radiografias'>('agendar');
  
  // Booking Form State (defaults to 2 days ahead for timely reminders)
  const [selectedServiceId, setSelectedServiceId] = useState(CLINICAL_SERVICES[0].id);
  const [selectedDentistId, setSelectedDentistId] = useState(DENTISTS[0].id);
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateISO(2));
  const [selectedTime, setSelectedTime] = useState('10:00');
  
  // Patient info for booking
  const activePatient = patients.find((p) => p.id === activePatientId) || patients[0];
  const [patientName, setPatientName] = useState(activePatient?.fullName || '');
  const [patientPhone, setPatientPhone] = useState(activePatient?.phone || '');
  const [patientEmail, setPatientEmail] = useState(activePatient?.email || '');
  const [patientDni, setPatientDni] = useState(activePatient?.dni || '');

  useEffect(() => {
    if (activePatient) {
      setPatientName(activePatient.fullName);
      setPatientPhone(activePatient.phone);
      setPatientEmail(activePatient.email);
      setPatientDni(activePatient.dni);
    }
  }, [activePatient?.id, activePatient?.fullName, activePatient?.phone, activePatient?.email, activePatient?.dni]);
  
  // Pre-Intake Form Fields
  const [reasonForVisit, setReasonForVisit] = useState('');
  const [painLevel, setPainLevel] = useState<number>(3);
  const [bleedingGums, setBleedingGums] = useState(false);
  const [toothSensitivity, setToothSensitivity] = useState(false);
  const [anestheticReaction, setAnestheticReaction] = useState(false);
  const [allergyNotes, setAllergyNotes] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(true);
  
  const [bookingSuccess, setBookingSuccess] = useState<Appointment | null>(null);

  // Modals & Appointment 2-day reminders
  const [viewingRx, setViewingRx] = useState<Prescription | null>(null);
  const [viewingXRay, setViewingXRay] = useState<DentalXRay | null>(null);
  const [isSurveyOpen, setIsSurveyOpen] = useState(false);
  const [galleryPreview, setGalleryPreview] = useState<{
    src: string;
    title: string;
    subtitle: string;
  } | null>(null);

  const [sentReminders, setSentReminders] = useState<Record<string, SentReminderRecord>>(() => {
    if (isGuest) return {};
    try {
      const saved = localStorage.getItem('dentisflow_appointment_reminders');
      return saved ? (JSON.parse(saved) as Record<string, SentReminderRecord>) : {};
    } catch {
      return {};
    }
  });
  const [activeReminderBanner, setActiveReminderBanner] = useState<{
    aptId: string;
    message: string;
    date: string;
    time: string;
  } | null>(null);
  const [browserNoticePermission, setBrowserNoticePermission] = useState<
    'default' | 'granted' | 'denied' | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  // Gmail OAuth & Email Sending State (access token stays strictly in memory inside gmailService)
  const [needsGmailAuth, setNeedsGmailAuth] = useState<boolean>(() => !getGmailAccessToken());
  const [gmailConnectedEmail, setGmailConnectedEmail] = useState<string | null>(() => {
    if (!getGmailAccessToken()) return null;
    const u = getCurrentGmailUser();
    return u?.email || u?.displayName || null;
  });
  const [isConnectingGmail, setIsConnectingGmail] = useState(false);
  const [gmailBannerFeedback, setGmailBannerFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingEmailModal, setPendingEmailModal] = useState<{
    apt: Appointment;
    to: string;
    subject: string;
    bodyText: string;
  } | null>(null);
  const [isSendingGmail, setIsSendingGmail] = useState(false);
  const [gmailModalError, setGmailModalError] = useState<string | null>(null);

  useEffect(() => {
    if (isGuest) {
      setActiveReminderBanner(null);
      return;
    }
    try {
      localStorage.setItem('dentisflow_appointment_reminders', JSON.stringify(sentReminders));
    } catch {
      // ignore storage errors
    }
  }, [sentReminders, isGuest]);

  useEffect(() => {
    if (isGuest) return;
    const unsubscribe = initGmailAuth(
      (firebaseUser) => {
        setGmailConnectedEmail(firebaseUser.email || firebaseUser.displayName || 'Google');
        setNeedsGmailAuth(false);
      },
      () => {
        setGmailConnectedEmail(null);
        setNeedsGmailAuth(true);
      }
    );
    return unsubscribe;
  }, [isGuest]);

  const selectedService = CLINICAL_SERVICES.find((s) => s.id === selectedServiceId) || CLINICAL_SERVICES[0];
  const selectedDentist = DENTISTS.find((d) => d.id === selectedDentistId) || DENTISTS[0];

  const translateServiceName = (serviceName: string) => {
    const match = CLINICAL_SERVICES.find((s) => s.name === serviceName);
    return match ? (t.domain.services[match.id]?.name || serviceName) : serviceName;
  };

  // Filter appointments for this patient (linked by accountUserId, patientId, or non-empty email)
  // Guest sessions never link or display any appointments or reminders
  const patientAppointments = isGuest
    ? []
    : appointments.filter(
        (a) =>
          (activePatient?.accountUserId && a.accountUserId === activePatient.accountUserId) ||
          a.patientId === activePatient?.id ||
          (activePatient?.email &&
            a.patientEmail &&
            a.patientEmail.toLowerCase() === activePatient.email.toLowerCase())
      );

  const upcomingAppointments = patientAppointments
    .filter((a) => a.status !== 'finalizada' && a.status !== 'cancelada' && getCalendarDaysUntil(a.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  const soonAppointments = upcomingAppointments.filter((a) => getCalendarDaysUntil(a.date) <= 2);

  const getCountdownBadge = (daysUntil: number): string => {
    if (daysUntil === 0) return t.patient.reminderCountdownToday;
    if (daysUntil === 1) return t.patient.reminderCountdownTomorrow;
    if (daysUntil === 2) return t.patient.reminderCountdownTwoDays;
    return t.patient.reminderCountdownDays(daysUntil);
  };

  const getReminderHeadline = (apt: Appointment): string => {
    const days = getCalendarDaysUntil(apt.date);
    if (days === 0) return t.patient.reminderToday(apt.date, apt.time);
    if (days === 1) return t.patient.reminderTomorrow(apt.date, apt.time);
    if (days === 2) return t.patient.reminderInTwoDays(apt.date, apt.time);
    return t.patient.reminderUpcomingScheduled(days, apt.date, apt.time);
  };

  // Shows visual + optional browser/voice notice in-app without mutating email-sent state
  const showInAppReminderAlert = (apt: Appointment, triggerVoice = true) => {
    if (isGuest) return;
    const message = getReminderHeadline(apt);
    setActiveReminderBanner({
      aptId: apt.id,
      message,
      date: apt.date,
      time: apt.time,
    });

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(t.patient.reminderBannerTitle, { body: message });
      } catch {
        // Ignore browser notification errors in restricted frames
      }
    }

    if (triggerVoice && blindMode) {
      playAccessibilityTone('success');
      speakText(message, lang, true);
    }
  };

  const handleConnectGmail = async () => {
    setIsConnectingGmail(true);
    setGmailModalError(null);
    setGmailBannerFeedback(null);
    try {
      const result = await googleSignInGmail();
      setGmailConnectedEmail(result.user.email || result.user.displayName || 'Google');
      setNeedsGmailAuth(false);
    } catch {
      const msg = t.patient.gmailErrorSignInFailed;
      if (pendingEmailModal) {
        setGmailModalError(msg);
      } else {
        setGmailBannerFeedback({ type: 'error', text: msg });
      }
    } finally {
      setIsConnectingGmail(false);
    }
  };

  const handleDisconnectGmail = async () => {
    await logoutGmail();
    setGmailConnectedEmail(null);
    setNeedsGmailAuth(true);
    setGmailBannerFeedback(null);
  };

  const handleOpenEmailConfirmation = (apt: Appointment) => {
    if (isGuest) return;
    const days = getCalendarDaysUntil(apt.date);
    const countdown = days >= 0 ? getCountdownBadge(days) : t.patient.reminderCountdownTwoDays;
    const localizedService = translateServiceName(apt.serviceName);
    const defaultTo = (apt.patientEmail || activePatient?.email || '').trim();
    const subject = t.patient.gmailEmailSubject(apt.date, apt.time);
    const bodyText = t.patient.gmailEmailBody(
      apt.patientName || activePatient?.fullName || '',
      localizedService,
      apt.dentistName,
      apt.date,
      apt.time,
      countdown
    );

    setGmailModalError(null);
    setPendingEmailModal({
      apt,
      to: defaultTo,
      subject,
      bodyText,
    });
  };

  const handleConfirmSendGmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingEmailModal || isSendingGmail) return;

    const targetEmail = pendingEmailModal.to.trim();
    setGmailModalError(null);
    setIsSendingGmail(true);

    const result = await sendGmailReminder({
      to: targetEmail,
      subject: pendingEmailModal.subject,
      bodyText: pendingEmailModal.bodyText,
    });

    setIsSendingGmail(false);

    if (!result.ok) {
      if (result.errorCode === 'AUTH_REQUIRED' || result.errorCode === 'AUTH_EXPIRED') {
        setNeedsGmailAuth(true);
        setGmailConnectedEmail(null);
        setGmailModalError(t.patient.gmailErrorAuthExpired);
      } else if (result.errorCode === 'INVALID_EMAIL') {
        setGmailModalError(t.patient.gmailErrorInvalidEmail);
      } else {
        setGmailModalError(
          result.errorMessage
            ? `${t.patient.gmailErrorSendFailed} (${result.errorMessage})`
            : t.patient.gmailErrorSendFailed
        );
      }
      if (blindMode) {
        playAccessibilityTone('toggle');
      }
      return;
    }

    const { apt } = pendingEmailModal;
    const days = getCalendarDaysUntil(apt.date);
    const daysLabel = days >= 0 ? getCountdownBadge(days) : t.patient.reminderCountdownTwoDays;
    const message = t.patient.reminderSentMessage(daysLabel, apt.date, apt.time, targetEmail);
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sentAtTimestamp = `${getLocalDateISO(0)} ${nowLabel}`;

    setSentReminders((prev) => ({
      ...prev,
      [apt.id]: {
        sentAt: sentAtTimestamp,
        message,
        date: apt.date,
        time: apt.time,
      },
    }));
    setActiveReminderBanner({
      aptId: apt.id,
      message,
      date: apt.date,
      time: apt.time,
    });
    setGmailBannerFeedback({
      type: 'success',
      text: t.patient.gmailSentSuccessToast(targetEmail),
    });
    onRecordReminder?.(apt.id, sentAtTimestamp, message);
    setPendingEmailModal(null);

    if (blindMode) {
      playAccessibilityTone('success');
      speakText(t.patient.gmailSentSuccessToast(targetEmail), lang, true);
    }
  };

  const handleEnableBrowserAlerts = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserNoticePermission('unsupported');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setBrowserNoticePermission(perm);
      if (perm === 'granted' && upcomingAppointments[0]) {
        showInAppReminderAlert(upcomingAppointments[0], true);
      }
    } catch {
      // Ignore permission prompt errors
    }
  };

  // Show in-app 2-day alert automatically when opening Mis Citas with a soon appointment
  // (Never sends Gmail emails automatically without explicit user confirmation)
  useEffect(() => {
    if (isGuest || activeTab !== 'citas' || soonAppointments.length === 0) return;
    const nextSoon = soonAppointments[0];
    if (!activeReminderBanner || activeReminderBanner.aptId !== nextSoon.id) {
      showInAppReminderAlert(nextSoon, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGuest, activeTab, soonAppointments.length]);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGuest) {
      onRequireAccount?.();
      return;
    }
    if (!patientName || !patientPhone || !patientEmail) return;

    const newAppointment: Appointment = {
      id: `apt-${Date.now()}`,
      patientId: activePatient?.id || `pat-${Date.now()}`,
      patientName,
      patientPhone,
      patientEmail,
      dentistId: selectedDentist.id,
      dentistName: selectedDentist.name,
      serviceName: selectedService.name,
      date: selectedDate,
      time: selectedTime,
      durationMinutes: selectedService.duration,
      channel: 'portal_en_linea',
      status: 'confirmada',
      reason: reasonForVisit || selectedService.name,
      preIntakeCompleted: true,
    };

    onBookAppointment(newAppointment, {
      fullName: patientName,
      phone: patientPhone,
      email: patientEmail,
      dni: patientDni,
      preIntake: {
        submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        reasonForVisit: reasonForVisit || selectedService.name,
        painLevel,
        bleedingGums,
        toothSensitivity,
        anestheticBadReaction: anestheticReaction,
        medicalConditions: allergyNotes ? [allergyNotes] : [],
        consentAccepted,
      },
    });

    setBookingSuccess(newAppointment);
  };

  if (!activePatient) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Patient Selector & Quick Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold text-lg shrink-0">
            {activePatient.fullName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{activePatient.fullName}</h2>
              <span className="text-xs font-mono font-medium text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/70 px-2 py-0.5 rounded">
                {activePatient.recordNumber}
              </span>
            </div>
            {isGuest ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.auth.guestBannerLabel}
              </p>
            ) : (
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-3">
                <span>{t.patient.dniLabel}: {activePatient.dni}</span>
                <span>·</span>
                <span>{t.patient.phoneLabel}: {activePatient.phone}</span>
                <span>·</span>
                <span>{t.patient.insuranceLabel}: {activePatient.insuranceProvider || t.common.particular}</span>
              </div>
            )}
          </div>
        </div>

        {/* Demo Switcher only shown if not locked to an authenticated patient account */}
        {!lockedToAccount && (
          <div className="flex items-center gap-2 w-full md:w-auto">
            <label htmlFor="patient-profile-switcher" className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{t.patient.viewAsPatient}</label>
            <select
              id="patient-profile-switcher"
              value={activePatient.id}
              onChange={(e) => {
                onSelectPatient(e.target.value);
                const p = patients.find((item) => item.id === e.target.value);
                if (p) {
                  setPatientName(p.fullName);
                  setPatientPhone(p.phone);
                  setPatientEmail(p.email);
                  setPatientDni(p.dni);
                }
              }}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-200 focus:border-teal-500 outline-none"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.recordNumber})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Top Upcoming Appointment & 2-Day Reminder Strip for Signed-In Clients (Never shown in Guest mode) */}
      {!isGuest && upcomingAppointments.length > 0 && (() => {
        const nextApt = soonAppointments[0] || upcomingAppointments[0];
        const daysUntil = getCalendarDaysUntil(nextApt.date);
        const isUrgentTwoDays = daysUntil <= 2;
        return (
          <div
            role="status"
            className={`rounded-xl border p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isUrgentTwoDays
                ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40'
                : 'border-teal-300 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/35'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  isUrgentTwoDays
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-teal-700 text-white'
                }`}
              >
                <BellRing className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${
                      isUrgentTwoDays
                        ? 'text-amber-950 dark:text-amber-200'
                        : 'text-teal-950 dark:text-teal-200'
                    }`}
                  >
                    {t.patient.reminderBannerTitle}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      isUrgentTwoDays
                        ? 'bg-amber-200 dark:bg-amber-900 text-amber-950 dark:text-amber-100'
                        : 'bg-teal-100 dark:bg-teal-900 text-teal-900 dark:text-teal-100'
                    }`}
                  >
                    {getCountdownBadge(daysUntil)}
                  </span>
                </div>
                <p
                  className={`text-xs sm:text-sm font-semibold ${
                    isUrgentTwoDays
                      ? 'text-amber-900 dark:text-amber-100'
                      : 'text-teal-900 dark:text-teal-100'
                  }`}
                >
                  {getReminderHeadline(nextApt)}
                </p>
                <p
                  className={`text-[11px] ${
                    isUrgentTwoDays
                      ? 'text-amber-800 dark:text-amber-300'
                      : 'text-teal-800 dark:text-teal-300'
                  }`}
                >
                  {translateServiceName(nextApt.serviceName)} · {nextApt.dentistName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveTab('citas');
                showInAppReminderAlert(nextApt, true);
              }}
              data-voice-label={t.patient.viewAppointmentAlertBtn}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg text-white transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${
                isUrgentTwoDays
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-teal-700 hover:bg-teal-800'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>{t.patient.viewAppointmentAlertBtn}</span>
            </button>
          </div>
        );
      })()}

      {/* Navigation Sub-Tabs for Patient Portal */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => {
            setActiveTab('agendar');
            setBookingSuccess(null);
          }}
          className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'agendar'
              ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <CalendarIcon className="w-4 h-4" />
          <span>{t.patient.tabBook}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('historial')}
          className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'historial'
              ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>{t.patient.tabHistory}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('citas')}
          className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'citas'
              ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{t.patient.tabAppointments} ({patientAppointments.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('recetas')}
          className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'recetas'
              ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Pill className="w-4 h-4" />
          <span>{t.patient.tabPrescriptions} ({activePatient.prescriptions.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('radiografias')}
          className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'radiografias'
              ? 'border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>{t.patient.tabXrays} ({activePatient.xrays.length})</span>
        </button>
      </div>

      {/* TAB 1: AGENDAR CITA EN LÍNEA (Pre-Consulta en diagrama) */}
      {activeTab === 'agendar' && (
        <div className="space-y-6">
          {bookingSuccess ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-teal-200 dark:border-teal-800 p-8 shadow-sm text-center max-w-2xl mx-auto space-y-4">
              <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-300 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{t.patient.bookingSuccessTitle}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                {t.patient.bookingSuccessDesc}
              </p>

              <div className="bg-slate-50 dark:bg-slate-800/70 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-left space-y-2 font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">{t.patient.bookingCode}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{bookingSuccess.id.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">{t.patient.bookingService}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{translateServiceName(bookingSuccess.serviceName)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">{t.patient.bookingDentist}</span>
                  <span className="font-bold text-teal-700 dark:text-teal-300">{bookingSuccess.dentistName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">{t.patient.bookingDateTime}</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {bookingSuccess.date} {t.patient.atTime} {bookingSuccess.time} {t.common.hrs}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">{t.patient.bookingChannel}</span>
                  <span className="text-slate-700 dark:text-slate-300">{t.patient.bookingChannelOnlineComplete}</span>
                </div>
              </div>

              <div className="pt-2 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setBookingSuccess(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors"
                >
                  {t.patient.bookAnother}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('citas')}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
                >
                  {t.patient.viewInMyAppointments}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} className="space-y-6">
              {/* Visual Showcase Gallery of the Clinic & Patient Care */}
              <section aria-label={t.patient.galleryAria} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Main Clinic Hero Card */}
                <button
                  type="button"
                  onClick={() =>
                    setGalleryPreview({
                      src: clinicHeroImg,
                      title: t.patient.galleryHeroTitle,
                      subtitle: t.patient.galleryHeroSubtitle,
                    })
                  }
                  data-voice-label={t.patient.galleryHeroVoice}
                  className="lg:col-span-6 group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-left min-h-[230px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  <ResilientImage
                    src={clinicHeroImg}
                    alt={t.patient.galleryHeroAlt}
                    fallbackLabel={t.patient.galleryHeroFallback}
                    className="w-full h-full object-cover lg:h-full transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                  <div className="absolute top-3 right-3 bg-slate-950/65 text-white p-2 rounded-lg opacity-85 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white">
                    <div className="text-[11px] text-teal-200 font-medium">
                      {t.patient.galleryHeroKicker}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold tracking-tight mt-0.5 text-white">
                      {t.patient.galleryHeroCardTitle}
                    </h3>
                    <p className="text-xs text-slate-200 mt-1 line-clamp-2">
                      {t.patient.galleryHeroCardDesc}
                    </p>
                  </div>
                </button>

                {/* Two Secondary Care & Technology Cards */}
                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedServiceId('srv-chequeo')}
                    data-voice-label={t.patient.galleryCheckupVoice}
                    className={`group flex flex-col rounded-xl overflow-hidden border text-left transition-all bg-white dark:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      selectedServiceId === 'srv-chequeo'
                        ? 'border-teal-600 ring-1 ring-teal-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <ResilientImage
                        src={dentalCheckupImg}
                        alt={t.patient.galleryCheckupAlt}
                        fallbackLabel={t.patient.galleryCheckupFallback}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.patient.galleryCheckupKicker}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                          {t.patient.galleryCheckupTitle}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          {t.patient.galleryCheckupDesc}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                        {selectedServiceId === 'srv-chequeo' ? t.patient.galleryCheckupSelected : t.patient.galleryCheckupSelect}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedServiceId('srv-2')}
                    data-voice-label={t.patient.galleryTechVoice}
                    className={`group flex flex-col rounded-xl overflow-hidden border text-left transition-all bg-white dark:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      selectedServiceId === 'srv-2'
                        ? 'border-teal-600 ring-1 ring-teal-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <ResilientImage
                        src={dentalTechImg}
                        alt={t.patient.galleryTechAlt}
                        fallbackLabel={t.patient.galleryTechFallback}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.patient.galleryTechKicker}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                          {t.patient.galleryTechTitle}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          {t.patient.galleryTechDesc}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                        {selectedServiceId === 'srv-2' ? t.patient.galleryTechSelected : t.patient.galleryTechSelect}
                      </span>
                    </div>
                  </button>
                </div>
              </section>

              {/* Step 1: Select Service */}
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs">1</span>
                    {t.patient.step1Title}
                  </h3>
                  <span className="text-xs text-teal-700 dark:text-teal-300 font-medium bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded border border-teal-200/50 dark:border-teal-800">
                    {t.patient.step1Hint}
                  </span>
                </div>

                {/* Banner Callout for Normal Appointment / Chequeo */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedServiceId('srv-chequeo')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedServiceId('srv-chequeo');
                    }
                  }}
                  data-voice-label={`${t.patient.popularCheckupTitle}, 25 €, 30 ${t.common.min}`}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                    selectedServiceId === 'srv-chequeo'
                      ? 'border-teal-600 bg-teal-50/60 dark:bg-teal-950/40 ring-2 ring-teal-500/20 shadow-xs'
                      : 'border-teal-200 dark:border-teal-800/70 bg-teal-50/20 dark:bg-slate-800/40 hover:border-teal-400 hover:bg-teal-50/40 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {t.patient.popularCheckupTitle}
                        </h4>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-200 bg-teal-100 dark:bg-teal-900/70 px-2 py-0.5 rounded">
                          {t.patient.popularBadge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {t.patient.popularCheckupDesc}
                      </p>
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto shrink-0 gap-1">
                    <div className="text-sm font-mono font-bold text-teal-800 dark:text-teal-300 tabular-nums">
                      25.00 €
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> 30 {t.common.min}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedServiceId('srv-chequeo');
                      }}
                      className={`mt-1 px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                        selectedServiceId === 'srv-chequeo'
                          ? 'bg-teal-700 text-white'
                          : 'bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {selectedServiceId === 'srv-chequeo' ? t.patient.popularSelected : t.patient.popularChoose}
                    </button>
                  </div>
                </div>

                <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 pt-1">
                  {t.patient.orChooseSpecific}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {CLINICAL_SERVICES.map((srv) => {
                    const locSrv = t.domain.services[srv.id];
                    const srvName = locSrv?.name || srv.name;
                    const srvDesc = locSrv?.description || srv.description;
                    const srvCat = locSrv?.category || srv.category;
                    return (
                      <div
                        key={srv.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedServiceId(srv.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedServiceId(srv.id);
                          }
                        }}
                        data-voice-label={`${srvName}, ${srv.cost} €, ${srv.duration} ${t.common.min}`}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                          selectedServiceId === srv.id
                            ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-950/40 ring-1 ring-teal-500 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug">{srvName}</span>
                            <span className="text-xs font-mono font-bold text-teal-700 dark:text-teal-300 tabular-nums shrink-0 ml-2">
                              {srv.cost} €
                            </span>
                          </div>
                          {srvDesc && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                              {srvDesc}
                            </p>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 mt-2">
                          <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">{srvCat}</span>
                          <span className="flex items-center gap-1 font-mono text-[10px]">
                            <Clock className="w-3 h-3 text-slate-400" /> {srv.duration} {t.common.min}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Select Dentist & Schedule */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Dentist */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs">2</span>
                    {t.patient.step2Title}
                  </h3>
                  <div className="space-y-3">
                    {DENTISTS.map((dentist) => {
                      const locDentist = t.domain.dentists[dentist.id];
                      const specialty = locDentist?.specialty || dentist.specialty;
                      const assignedBox = locDentist?.assignedBox || dentist.assignedBox;
                      return (
                        <div
                          key={dentist.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedDentistId(dentist.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedDentistId(dentist.id);
                            }
                          }}
                          data-voice-label={`${dentist.name}, ${specialty}`}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center gap-3 ${
                            selectedDentistId === dentist.id
                              ? 'border-teal-600 bg-teal-50/50 dark:bg-teal-950/40 ring-1 ring-teal-500'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <ResilientImage
                            src={dentist.photo}
                            alt={dentist.name}
                            fallbackLabel={dentist.name.slice(0, 2).toUpperCase()}
                            className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{dentist.name}</h4>
                            <p className="text-[11px] text-teal-700 dark:text-teal-300 font-medium truncate">{specialty}</p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{assignedBox} · {dentist.license}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Date & Time Picker */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs">3</span>
                      {t.patient.step3Title}
                    </h3>

                    <div className="space-y-3">
                      <div>
                        <label htmlFor="booking-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          {t.patient.bookingDateLabel}
                        </label>
                        <input
                          id="booking-date"
                          type="date"
                          value={selectedDate}
                          min={getLocalDateISO(0)}
                          max={getLocalDateISO(365)}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-teal-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          {t.patient.availableSlotsFor(selectedDentist.name)}
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {selectedDentist.availableSlots.map((time) => (
                            <button
                              key={time}
                              type="button"
                              onClick={() => setSelectedTime(time)}
                              data-voice-label={t.patient.slotVoice(time)}
                              className={`py-2 text-xs font-mono font-medium rounded-lg border transition-colors ${
                                selectedTime === time
                                  ? 'bg-slate-900 dark:bg-teal-600 text-white border-slate-900 dark:border-teal-600 shadow-xs'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                              }`}
                            >
                              {time}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/70 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{t.patient.preliminarySummary}</span>{' '}
                    {t.patient.summarySentence(
                      translateServiceName(selectedService.name),
                      selectedDate,
                      selectedTime,
                      selectedDentist.name
                    )}
                  </div>
                </div>
              </div>

              {/* Step 4: Account Gate for Guests, or Pre-Intake Form for Signed-In Accounts */}
              {isGuest ? (
                <div className="bg-amber-50/80 dark:bg-amber-950/30 rounded-xl border border-amber-300 dark:border-amber-800 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-amber-950 dark:text-amber-100">
                        {t.patient.guestBookingNoticeTitle}
                      </h3>
                      <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed max-w-2xl">
                        {t.patient.guestBookingNoticeDesc}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRequireAccount?.()}
                    data-voice-label={t.patient.guestGoToAuthBtn}
                    className="px-5 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-teal-700 hover:bg-teal-800 text-white shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.patient.guestGoToAuthBtn}
                  </button>
                </div>
              ) : (
              <>
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs">4</span>
                    {t.patient.step4Title}
                  </h3>
                  <span className="text-[11px] text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded font-medium">
                    {t.patient.step4Badge}
                  </span>
                </div>

                {/* Patient Basic Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label htmlFor="patient-fullname" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.fullNameReq}</label>
                    <input
                      id="patient-fullname"
                      type="text"
                      required
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="patient-dni" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.dniReq}</label>
                    <input
                      id="patient-dni"
                      type="text"
                      required
                      value={patientDni}
                      onChange={(e) => setPatientDni(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="patient-phone" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.phoneReq}</label>
                    <input
                      id="patient-phone"
                      type="tel"
                      required
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="patient-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{t.patient.emailReq}</label>
                    <input
                      id="patient-email"
                      type="email"
                      required
                      value={patientEmail}
                      onChange={(e) => setPatientEmail(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                    />
                  </div>
                </div>

                {/* Medical Screening */}
                <div className="space-y-3 pt-2">
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                      <label htmlFor="reason-for-visit" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {t.patient.mainSymptomLabel}
                      </label>
                      <span className="text-[11px] text-teal-700 dark:text-teal-400 font-medium">
                        {t.patient.quickChipHint}
                      </span>
                    </div>

                    {/* Quick Symptom Chips for Chequeo / Cita normal */}
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {t.patient.symptomChips.map((chip) => {
                        const isSelected = reasonForVisit === chip.clean;
                        return (
                          <button
                            key={chip.clean}
                            type="button"
                            onClick={() => setReasonForVisit(chip.clean)}
                            className={`px-2.5 py-1 text-[11px] rounded-lg transition-colors border ${
                              isSelected
                                ? 'bg-teal-700 text-white border-teal-700 font-semibold'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>

                    <textarea
                      id="reason-for-visit"
                      rows={2}
                      value={reasonForVisit}
                      onChange={(e) => setReasonForVisit(e.target.value)}
                      placeholder={t.patient.symptomPlaceholder}
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                    />
                  </div>

                  {/* Pain Slider */}
                  <div className="bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-1">
                      <label htmlFor="pain-level" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {t.patient.painSliderLabel}
                      </label>
                      <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${
                        painLevel >= 7 ? 'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300' : painLevel >= 4 ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300' : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                      }`}>
                        {painLevel} / 10 ({painLevel === 0 ? t.patient.painNone : painLevel < 4 ? t.patient.painMild : painLevel < 7 ? t.patient.painModerate : t.patient.painSevere})
                      </span>
                    </div>
                    <input
                      id="pain-level"
                      type="range"
                      min="0"
                      max="10"
                      value={painLevel}
                      onChange={(e) => setPainLevel(Number(e.target.value))}
                      className="w-full accent-teal-600 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Checkbox screening questions */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/70">
                      <input
                        type="checkbox"
                        checked={bleedingGums}
                        onChange={(e) => setBleedingGums(e.target.checked)}
                        className="rounded text-teal-600 focus:ring-teal-500"
                      />
                      <span>{t.patient.bleedingGumsQ}</span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/70">
                      <input
                        type="checkbox"
                        checked={toothSensitivity}
                        onChange={(e) => setToothSensitivity(e.target.checked)}
                        className="rounded text-teal-600 focus:ring-teal-500"
                      />
                      <span>{t.patient.toothSensitivityQ}</span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/70">
                      <input
                        type="checkbox"
                        checked={anestheticReaction}
                        onChange={(e) => setAnestheticReaction(e.target.checked)}
                        className="rounded text-red-600 focus:ring-red-500"
                      />
                      <span className="text-red-700 dark:text-red-400 font-medium">{t.patient.anestheticReactionQ}</span>
                    </label>
                  </div>

                  {/* Allergies */}
                  <div>
                    <label htmlFor="allergy-notes" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t.patient.allergiesLabel}
                    </label>
                    <input
                      id="allergy-notes"
                      type="text"
                      value={allergyNotes}
                      onChange={(e) => setAllergyNotes(e.target.value)}
                      placeholder={t.patient.allergiesPlaceholder}
                      className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                    />
                  </div>

                  {/* Consent Checkbox */}
                  <div className="pt-2">
                    <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={consentAccepted}
                        onChange={(e) => setConsentAccepted(e.target.checked)}
                        className="rounded text-teal-600 focus:ring-teal-500 mt-0.5"
                      />
                      <span>
                        {t.patient.consentText}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit CTA (Shown for signed-in accounts only) */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-bold rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>{t.patient.confirmBookingBtn}</span>
                </button>
              </div>
              </>
              )}
            </form>
          )}
        </div>
      )}

      {/* TAB 2: MI HISTORIAL CLÍNICO & ODONTOGRAMA (Consulta & Historial previo en diagrama) */}
      {activeTab === 'historial' && (
        <div className="space-y-6">
          {/* Critical Medical Alert Bar */}
          {activePatient.medicalBackground.allergies.length > 0 && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-red-900 dark:text-red-200 uppercase tracking-wider">
                  {t.patient.criticalAlertsTitle}
                </h4>
                <div className="text-xs text-red-800 dark:text-red-300 mt-1">
                  <strong>{t.patient.allergiesPrefix}</strong> {activePatient.medicalBackground.allergies.join(', ')} ·{' '}
                  <strong>{t.patient.diseasesPrefix}</strong> {activePatient.medicalBackground.systemicDiseases.join(', ') || t.common.none} ·{' '}
                  <strong>{t.patient.bruxismPrefix}</strong> {activePatient.medicalBackground.bruxism ? t.patient.bruxismYes : t.common.no}
                </div>
              </div>
            </div>
          )}

          {/* Interactive Odontogram Component in View Mode */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                {t.patient.clinicalOdontogramTitle}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {t.patient.lastUpdate} {activePatient.clinicalHistory[0]?.date || t.patient.initialRecord}
              </span>
            </div>
            <InteractiveOdontogram odontogram={activePatient.odontogram} readOnly={true} />
          </div>

          {/* Treatment Plan Progress */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                {t.patient.treatmentPlanTitle}
              </span>
              <span className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
                {t.patient.proceduresCompleted(
                  activePatient.treatmentPlan.filter((tp) => tp.status === 'Completado').length,
                  activePatient.treatmentPlan.length
                )}
              </span>
            </h3>

            {activePatient.treatmentPlan.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px]">
                      <th className="py-2">{t.patient.colProcedure}</th>
                      <th className="py-2">{t.patient.colTooth}</th>
                      <th className="py-2">{t.patient.colCategory}</th>
                      <th className="py-2">{t.patient.colPriority}</th>
                      <th className="py-2 text-right">{t.patient.colEstCost}</th>
                      <th className="py-2 text-center">{t.patient.colStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {activePatient.treatmentPlan.map((tp) => (
                      <tr key={tp.id} className="text-slate-700 dark:text-slate-300">
                        <td className="py-3 font-semibold text-slate-900 dark:text-slate-100">{tp.procedureName}</td>
                        <td className="py-3 font-mono">
                          {tp.toothId ? (
                            <span className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold px-2 py-0.5 rounded text-[11px]">
                              {t.common.toothPiece} {tp.toothId}
                            </span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">{t.common.general}</span>
                          )}
                        </td>
                        <td className="py-3 text-slate-500 dark:text-slate-400">{tp.category}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              tp.priority === 'Urgente'
                                ? 'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300'
                                : tp.priority === 'Alta'
                                ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {t.domain.priorities[tp.priority] || tp.priority}
                          </span>
                        </td>
                        <td className="py-3 text-right font-mono font-semibold tabular-nums">{tp.cost} €</td>
                        <td className="py-3 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                              tp.status === 'Completado'
                                ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                                : tp.status === 'En proceso'
                                ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {t.domain.treatmentStatuses[tp.status] || tp.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">{t.patient.noPlannedTreatments}</p>
            )}
          </div>

          {/* Historical Consultation Sessions (Historial de Evolución) */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              {t.patient.evolutionHistoryTitle}
            </h3>

            {activePatient.clinicalHistory.length > 0 ? (
              <div className="space-y-4">
                {activePatient.clinicalHistory.map((hist) => (
                  <div key={hist.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-700 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{hist.reason}</span>
                        {hist.cie10Code && (
                          <span className="text-[10px] font-mono bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 px-1.5 py-0.5 rounded">
                            {hist.cie10Code}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span>{hist.date}</span>
                        <span>·</span>
                        <span className="font-semibold text-teal-700 dark:text-teal-300">{hist.dentistName}</span>
                      </div>
                    </div>

                    {/* Vitals summary */}
                    {hist.vitalSigns && (
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-700 flex flex-wrap gap-4 font-mono">
                        <span><strong>{t.patient.bpShort}</strong> {hist.vitalSigns.bloodPressure} mmHg</span>
                        <span><strong>{t.patient.hrShort}</strong> {hist.vitalSigns.heartRate} bpm</span>
                        <span><strong>{t.patient.o2Short}</strong> {hist.vitalSigns.oxygenSaturation}%</span>
                        <span><strong>{t.patient.tempShort}</strong> {hist.vitalSigns.temperature} °C</span>
                      </div>
                    )}

                    <div className="text-xs text-slate-700 dark:text-slate-200">
                      <strong>{t.patient.diagnosisPrefix}</strong> {hist.diagnosis}
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>{t.patient.examSummaryPrefix}</strong> {hist.examinationSummary}
                    </div>

                    {hist.nextStepsNotes && (
                      <div className="text-xs text-teal-800 dark:text-teal-200 bg-teal-50/80 dark:bg-teal-950/60 p-2 rounded-lg border border-teal-200/60 dark:border-teal-800">
                        <strong>{t.patient.nextStepsPrefix}</strong> {hist.nextStepsNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">
                {t.patient.noPreviousConsults}
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: MIS CITAS */}
      {activeTab === 'citas' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              {t.patient.myAppointmentsTitle}
            </h3>
            <div className="flex items-center gap-2">
              {!isGuest && browserNoticePermission !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleEnableBrowserAlerts}
                  data-voice-label={
                    browserNoticePermission === 'granted'
                      ? t.patient.browserAlertsEnabled
                      : t.patient.enableBrowserAlertsBtn
                  }
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    browserNoticePermission === 'granted'
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>
                    {browserNoticePermission === 'granted'
                      ? t.patient.browserAlertsEnabled
                      : t.patient.enableBrowserAlertsBtn}
                  </span>
                </button>
              )}
              {isGuest ? (
                <button
                  type="button"
                  onClick={() => onRequireAccount?.()}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors cursor-pointer"
                >
                  {t.patient.guestGoToAuthBtn}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('agendar')}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors cursor-pointer"
                >
                  {t.patient.newAppointmentBtn}
                </button>
              )}
            </div>
          </div>

          {/* Gmail Account Connection Bar for Real Email Reminders (Never shown in Guest mode) */}
          {!isGuest && (
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-teal-700 dark:text-teal-400 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {t.patient.gmailConnectTitle}
                    </span>
                    {!needsGmailAuth && gmailConnectedEmail && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300">
                        {t.patient.gmailConnectedBadge(gmailConnectedEmail)}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    {t.patient.gmailConnectDesc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {needsGmailAuth || !gmailConnectedEmail ? (
                  <GoogleSignInButton
                    onClick={handleConnectGmail}
                    disabled={isConnectingGmail}
                    label={isConnectingGmail ? t.patient.gmailConnectingBtn : t.patient.gmailSignInBtn}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={handleDisconnectGmail}
                    data-voice-label={t.patient.gmailDisconnectBtn}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t.patient.gmailDisconnectBtn}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Real Gmail Send Feedback Banner */}
          {!isGuest && gmailBannerFeedback && (
            <div
              role="alert"
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                gmailBannerFeedback.type === 'success'
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                  : 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {gmailBannerFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                )}
                <span>{gmailBannerFeedback.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setGmailBannerFeedback(null)}
                aria-label={t.common.close}
                className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Dispatched / Active 2-Day Reminder Banner (Never shown in Guest mode) */}
          {!isGuest && activeReminderBanner && (
            <div
              role="alert"
              className="p-4 rounded-xl border border-teal-300 dark:border-teal-800 bg-teal-50/90 dark:bg-teal-950/50 flex items-start gap-3"
            >
              <BellRing className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <div className="font-bold text-teal-950 dark:text-teal-200 uppercase tracking-wide">
                  {t.patient.reminderBannerTitle}
                </div>
                <p className="text-sm font-semibold text-teal-900 dark:text-teal-100">
                  {activeReminderBanner.message}
                </p>
              </div>
            </div>
          )}

          {/* Upcoming 2-day alert summary if not dismissed */}
          {!isGuest && soonAppointments.length > 0 && (
            <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/80 dark:bg-amber-950/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wide">
                <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{t.patient.reminderBannerTitle}</span>
              </div>
              <div className="space-y-1.5">
                {soonAppointments.map((apt) => (
                  <div
                    key={`soon-${apt.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-100 bg-white/80 dark:bg-slate-900/70 px-3 py-2 rounded-lg border border-amber-200/80 dark:border-amber-800/70"
                  >
                    <span className="font-semibold">
                      {getReminderHeadline(apt)} · {translateServiceName(apt.serviceName)}
                    </span>
                    <span className="font-mono font-bold text-amber-800 dark:text-amber-300">
                      {apt.date} · {apt.time} {t.common.hrs}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {patientAppointments.length > 0 ? (
            <div className="space-y-3">
              {patientAppointments.map((apt) => {
                const daysUntil = getCalendarDaysUntil(apt.date);
                const isUpcoming =
                  apt.status !== 'finalizada' && apt.status !== 'cancelada' && daysUntil >= 0;
                const reminderDate = getReminderDateISO(apt.date);
                const sentRecord =
                  sentReminders[apt.id] ||
                  (apt.reminderSentAt
                    ? {
                        sentAt: apt.reminderSentAt,
                        message: apt.reminderMessage || '',
                        date: apt.date,
                        time: apt.time,
                      }
                    : undefined);

                return (
                  <div
                    key={apt.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                      isUpcoming && daysUntil <= 2
                        ? 'border-amber-300 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-950/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {translateServiceName(apt.serviceName)}
                        </h4>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            apt.status === 'en_atencion'
                              ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                              : apt.status === 'en_sala'
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                              : apt.status === 'finalizada'
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                              : 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300'
                          }`}
                        >
                          {t.domain.aptStatus[apt.status] || apt.status.replace('_', ' ')}
                        </span>
                        {isUpcoming && (
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              daysUntil <= 2
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {getCountdownBadge(daysUntil)}
                          </span>
                        )}
                        {sentRecord && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            {t.patient.gmailSentBadge} · {sentRecord.sentAt}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200">
                          <CalendarIcon className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                          {apt.date} {t.patient.atTime} {apt.time} {t.common.hrs}
                        </span>
                        <span>·</span>
                        <span>
                          {t.patient.doctorPrefix} {apt.dentistName}
                        </span>
                        <span>·</span>
                        <span>
                          {t.patient.channelPrefix}{' '}
                          {t.domain.channels[apt.channel] || apt.channel.replace(/_/g, ' ')}
                        </span>
                      </div>

                      {isUpcoming && (
                        <p className="text-[11px] text-teal-800 dark:text-teal-300 font-medium">
                          {t.patient.reminderScheduledLabel(reminderDate, apt.date, apt.time)}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isUpcoming && (
                        <button
                          type="button"
                          onClick={() => handleOpenEmailConfirmation(apt)}
                          data-voice-label={
                            sentRecord ? t.patient.resendReminderBtn : t.patient.sendReminderBtn
                          }
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-teal-300 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-teal-900/60 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {sentRecord ? t.patient.resendReminderBtn : t.patient.sendReminderBtn}
                          </span>
                        </button>
                      )}

                      {apt.status === 'finalizada' && (
                        <button
                          type="button"
                          onClick={() => setIsSurveyOpen(true)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60 flex items-center gap-1"
                        >
                          <HeartHandshake className="w-3.5 h-3.5" />
                          <span>{t.patient.rateCareBtn}</span>
                        </button>
                      )}
                      <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
                        ID: {apt.id}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                {isGuest ? t.patient.guestAppointmentsEmpty : t.patient.noAppointmentsYet}
              </p>
              <button
                type="button"
                onClick={() => (isGuest ? onRequireAccount?.() : setActiveTab('agendar'))}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors cursor-pointer"
              >
                {isGuest ? t.patient.guestGoToAuthBtn : t.patient.tabBook}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: MIS RECETAS (Post-Consulta) */}
      {activeTab === 'recetas' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <Pill className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              {t.patient.myPrescriptionsTitle}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.patient.validForPharmacy}</span>
          </div>

          {activePatient.prescriptions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activePatient.prescriptions.map((rx) => (
                <div key={rx.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 space-y-3">
                  <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-700 pb-2">
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{t.patient.rxNumber}{rx.id}</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">{t.patient.datePrefix} {rx.date}</span>
                    </div>
                    <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300">{rx.dentistName}</span>
                  </div>

                  <div className="space-y-1.5">
                    {rx.medicines.map((med) => (
                      <div key={med.id} className="text-xs bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
                        <span className="font-bold text-slate-800 dark:text-slate-100 block">{med.name}</span>
                        <span className="text-slate-600 dark:text-slate-300 block text-[11px]">{t.patient.dosePrefix} {med.dose}</span>
                        <span className="text-slate-500 dark:text-slate-400 block text-[11px]">{t.patient.indicationPrefix} {med.instructions}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setViewingRx(rx)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white transition-colors flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{t.patient.viewPrintRx}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">{t.patient.noPrescriptions}</p>
          )}
        </div>
      )}

      {/* TAB 5: MIS RADIOGRAFÍAS (Post-Consulta) */}
      {activeTab === 'radiografias' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              {t.patient.myXraysTitle}
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.patient.highResViewer}</span>
          </div>

          {activePatient.xrays.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activePatient.xrays.map((xray) => (
                <div
                  key={xray.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setViewingXRay(xray)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setViewingXRay(xray);
                    }
                  }}
                  data-voice-label={`${xray.title}, ${xray.date}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-900 text-white cursor-pointer group hover:border-teal-500 transition-all shadow-xs"
                >
                  <div className="h-44 bg-black overflow-hidden relative flex items-center justify-center">
                    <ResilientImage
                      src={xray.imageUrl.includes('unsplash.com') ? xrayPanoramicImg : xray.imageUrl}
                      alt={xray.title}
                      fallbackLabel={xray.title}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-slate-950/30 group-hover:bg-transparent transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-teal-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" /> {t.patient.openInViewer}
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 bg-slate-900 border-t border-slate-800">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-bold text-slate-100">{xray.title}</h4>
                      <span className="text-[10px] text-teal-400 font-mono">{xray.date}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{xray.findings}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">{t.patient.noXrays}</p>
          )}
        </div>
      )}

      {/* Gallery Image Lightbox Modal */}
      {galleryPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setGalleryPreview(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden max-w-3xl w-full shadow-2xl border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video bg-slate-900">
              <ResilientImage
                src={galleryPreview.src}
                alt={galleryPreview.title}
                fallbackLabel={galleryPreview.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setGalleryPreview(null)}
                aria-label={t.patient.closeExpandedAria}
                className="absolute top-3 right-3 p-2 rounded-lg bg-slate-950/70 text-white hover:bg-slate-900 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{galleryPreview.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{galleryPreview.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setGalleryPreview(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-teal-600 text-white hover:bg-slate-800 dark:hover:bg-teal-700 transition-colors shrink-0"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prescription Viewer Modal */}
      {viewingRx && (
        <PrescriptionModal
          isOpen={true}
          onClose={() => setViewingRx(null)}
          patient={activePatient}
          existingPrescription={viewingRx}
        />
      )}

      {/* XRay Viewer Modal */}
      {viewingXRay && (
        <XRayViewerModal
          isOpen={true}
          onClose={() => setViewingXRay(null)}
          patient={activePatient}
          initialXRay={
            viewingXRay.imageUrl.includes('unsplash.com')
              ? { ...viewingXRay, imageUrl: xrayPanoramicImg }
              : viewingXRay
          }
        />
      )}

      {/* Survey Modal */}
      {isSurveyOpen && (
        <PatientSurveyModal
          isOpen={true}
          onClose={() => setIsSurveyOpen(false)}
          patient={activePatient}
          onSubmitSurvey={(survey) => onSubmitSurvey(activePatient.id, survey)}
        />
      )}

      {/* Explicit Confirmation Modal Before Sending Gmail Reminder Email */}
      {pendingEmailModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gmail-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
          onClick={() => {
            if (!isSendingGmail) setPendingEmailModal(null);
          }}
        >
          <form
            onSubmit={handleConfirmSendGmail}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4
                    id="gmail-confirm-title"
                    className="text-sm font-bold text-slate-900 dark:text-slate-100"
                  >
                    {t.patient.gmailConfirmModalTitle}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.patient.gmailConfirmModalDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSendingGmail}
                onClick={() => setPendingEmailModal(null)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Sender Gmail Auth Check */}
              {needsGmailAuth || !gmailConnectedEmail ? (
                <div className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/90 dark:bg-amber-950/40 space-y-2.5">
                  <p className="text-xs font-semibold text-amber-950 dark:text-amber-200">
                    {t.patient.gmailNotConnectedWarn}
                  </p>
                  <GoogleSignInButton
                    onClick={handleConnectGmail}
                    disabled={isConnectingGmail}
                    label={
                      isConnectingGmail ? t.patient.gmailConnectingBtn : t.patient.gmailSignInBtn
                    }
                  />
                </div>
              ) : (
                <div className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 flex items-center justify-between gap-2 text-xs">
                  <span className="text-emerald-900 dark:text-emerald-200 font-medium">
                    <strong className="font-bold">{t.patient.gmailSenderLabel}</strong>{' '}
                    {gmailConnectedEmail}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                </div>
              )}

              {/* Recipient Email */}
              <div>
                <label
                  htmlFor="gmail-recipient-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  {t.patient.gmailToLabel}
                </label>
                <input
                  id="gmail-recipient-input"
                  type="email"
                  required
                  value={pendingEmailModal.to}
                  onChange={(e) =>
                    setPendingEmailModal((prev) =>
                      prev ? { ...prev, to: e.target.value } : null
                    )
                  }
                  placeholder={t.auth.emailPh}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-500 outline-none"
                />
              </div>

              {/* Email Subject */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.patient.gmailSubjectLabel}
                </span>
                <div className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 font-medium">
                  {pendingEmailModal.subject}
                </div>
              </div>

              {/* Email Body Preview */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.patient.gmailBodyLabel}
                </span>
                <pre className="text-xs whitespace-pre-wrap font-sans p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 max-h-48 overflow-y-auto leading-relaxed">
                  {pendingEmailModal.bodyText}
                </pre>
              </div>

              {gmailModalError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-xs font-medium text-red-800 dark:text-red-200 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                  <span>{gmailModalError}</span>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isSendingGmail}
                onClick={() => setPendingEmailModal(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer disabled:opacity-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={
                  isSendingGmail ||
                  needsGmailAuth ||
                  !gmailConnectedEmail ||
                  !pendingEmailModal.to.trim()
                }
                className="px-4 py-2 text-xs font-bold rounded-lg bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSendingGmail ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{t.patient.gmailSendingBtn}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.patient.gmailConfirmSendBtn}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
