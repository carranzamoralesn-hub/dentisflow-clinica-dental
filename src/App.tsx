import React, { useState, useEffect, useCallback } from 'react';
import { Patient, Appointment, SatisfactionSurvey, PreIntakeForm } from './types/dental';
import { INITIAL_PATIENTS, INITIAL_APPOINTMENTS, createInitialOdontogram } from './data/mockData';
import { Header, AppTheme } from './components/Header';
import { PatientPortal } from './components/patient/PatientPortal';
import { ClinicDashboard } from './components/clinic/ClinicDashboard';
import { AuthPortal } from './components/auth/AuthPortal';
import { useAuth } from './auth/AuthContext';
import { AuthUser } from './types/auth';
import { dentalDb, isSupabaseConfigured } from './lib/supabase';
import {
  playAccessibilityTone,
  speakText,
  stopSpeaking,
  unlockAudioContext,
  useBlindModeAccessibility,
} from './lib/accessibilityAudio';
import { PlayCircle, CheckCircle2, Info, Loader2 } from 'lucide-react';
import { useLanguage } from './i18n/LanguageContext';
import { AppLanguage, TRANSLATIONS } from './i18n/translations';

export default function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activePatientId, setActivePatientId] = useState<string>('');
  const [clinicLoading, setClinicLoading] = useState<boolean>(false);
  const [clinicStage] = useState<'calendario' | 'pre' | 'consulta' | 'post' | 'historial'>('calendario');

  const [theme, setTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('dentisflow_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [blindMode, setBlindMode] = useState<boolean>(() => {
    return localStorage.getItem('dentisflow_blind_mode') === 'true';
  });

  const { user, token, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const handleAnnounce = useCallback((msg: string) => {
    setLiveAnnouncement(msg);
  }, []);

  useBlindModeAccessibility(blindMode, lang, handleAnnounce);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      if (!token) throw new Error('Missing auth token');
      const headers = new Headers(options.headers);
      headers.set('Authorization', `Bearer ${token}`);
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...options, headers });
    },
    [token]
  );

  // Load account-linked clinic data from the server whenever a user signs in,
  // or build an isolated local sandbox for Guest sessions (no PII, no server access).
  useEffect(() => {
    if (!user) {
      setPatients([]);
      setAppointments([]);
      setActivePatientId('');
      setClinicLoading(false);
      return;
    }

    if (user.isGuest) {
      const guestPatient: Patient = {
        id: 'pat-guest-visitor',
        recordNumber: 'EXP-INV',
        fullName: user.fullName,
        dni: '—',
        email: '',
        phone: '',
        birthDate: '',
        gender: 'Otro',
        address: '',
        insuranceProvider: '',
        emergencyContact: {
          name: '',
          phone: '',
          relation: '',
        },
        flowStatus: 'cita_programada',
        currentRoom: '',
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
        odontogram: createInitialOdontogram(),
        clinicalHistory: [],
        treatmentPlan: [],
        prescriptions: [],
        xrays: [],
        interconsultations: [],
        invoices: [],
        surveys: [],
      };
      setPatients([guestPatient]);
      setAppointments([]);
      setActivePatientId(guestPatient.id);
      setClinicLoading(false);
      return;
    }

    if (!token) {
      setPatients([]);
      setAppointments([]);
      setActivePatientId('');
      setClinicLoading(false);
      return;
    }

    let cancelled = false;
    setClinicLoading(true);

    (async () => {
      try {
        if (user.role === 'patient') {
          const res = await fetch('/api/clinic/portal', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok && !cancelled) {
            const data = (await res.json()) as {
              patient?: Patient | null;
              appointments?: Appointment[];
            };
            const patList = data.patient ? [data.patient] : [];
            setPatients(patList);
            setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
            setActivePatientId(data.patient?.id || '');
          }
        } else {
          const res = await fetch('/api/clinic/dashboard', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok && !cancelled) {
            const data = (await res.json()) as {
              demoSeeded?: boolean;
              patients?: Patient[];
              appointments?: Appointment[];
            };
            if (!data.demoSeeded) {
              const seedRes = await fetch('/api/clinic/seed', {
                method: 'POST',
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  patients: INITIAL_PATIENTS,
                  appointments: INITIAL_APPOINTMENTS,
                }),
              });
              if (seedRes.ok && !cancelled) {
                const seeded = (await seedRes.json()) as {
                  patients?: Patient[];
                  appointments?: Appointment[];
                };
                const nextPatients = Array.isArray(seeded.patients) ? seeded.patients : INITIAL_PATIENTS;
                setPatients(nextPatients);
                setAppointments(
                  Array.isArray(seeded.appointments) ? seeded.appointments : INITIAL_APPOINTMENTS
                );
                setActivePatientId(nextPatients[0]?.id || '');
              }
            } else {
              const nextPatients = Array.isArray(data.patients) ? data.patients : [];
              setPatients(nextPatients);
              setAppointments(Array.isArray(data.appointments) ? data.appointments : []);
              setActivePatientId(nextPatients[0]?.id || '');
            }
          }
        }
      } catch (err) {
        console.warn('Clinic server sync failed:', err);
      } finally {
        if (!cancelled) {
          setClinicLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, token]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('dentisflow_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('dentisflow_blind_mode', String(blindMode));
    } catch {
      // ignore storage errors
    }
  }, [blindMode]);

  // If blind mode was already saved as active on reload, unlock audio on first user gesture
  useEffect(() => {
    if (!blindMode) return;
    const unlockOnce = () => {
      unlockAudioContext();
      window.removeEventListener('pointerdown', unlockOnce, true);
      window.removeEventListener('keydown', unlockOnce, true);
    };
    window.addEventListener('pointerdown', unlockOnce, true);
    window.addEventListener('keydown', unlockOnce, true);
    return () => {
      window.removeEventListener('pointerdown', unlockOnce, true);
      window.removeEventListener('keydown', unlockOnce, true);
    };
  }, [blindMode]);

  const handleToggleTheme = () => {
    const nextTheme: AppTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    if (blindMode) {
      unlockAudioContext();
      playAccessibilityTone('toggle');
      const msg = nextTheme === 'dark' ? t.app.darkThemeEnabled : t.app.lightThemeEnabled;
      speakText(msg, lang, true);
      setLiveAnnouncement(msg);
    }
  };

  const handleToggleBlindMode = () => {
    const next = !blindMode;
    unlockAudioContext();
    setBlindMode(next);
    if (next) {
      playAccessibilityTone('welcome');
      const msg = t.app.blindModeWelcome;
      speakText(msg, lang, true);
      setLiveAnnouncement(msg);
    } else {
      playAccessibilityTone('toggle');
      stopSpeaking();
      setLiveAnnouncement(t.app.blindModeDisabled);
    }
  };

  const handleAuthSuccess = useCallback(
    (authenticatedUser: AuthUser) => {
      if (blindMode) {
        unlockAudioContext();
        playAccessibilityTone('success');
        const msg = authenticatedUser.isGuest
          ? t.auth.guestVoiceEntered
          : t.auth.voiceLoggedIn(authenticatedUser.fullName);
        speakText(msg, lang, true);
        setLiveAnnouncement(msg);
      }
    },
    [blindMode, lang, t.auth]
  );

  const handleLogout = useCallback(async () => {
    await logout();
    if (blindMode) {
      unlockAudioContext();
      playAccessibilityTone('toggle');
      const msg = t.auth.voiceLoggedOut;
      speakText(msg, lang, true);
      setLiveAnnouncement(msg);
    }
  }, [logout, blindMode, lang, t.auth]);

  const handleChangeLanguage = (nextLang: AppLanguage) => {
    setLang(nextLang);
    if (blindMode) {
      unlockAudioContext();
      playAccessibilityTone('toggle');
      const msg = TRANSLATIONS[nextLang].app.languageChangedMsg;
      speakText(msg, nextLang, true);
      setLiveAnnouncement(msg);
    }
  };

  // Load optional Supabase records for doctors if configured
  useEffect(() => {
    if (user?.role === 'doctor' && isSupabaseConfigured()) {
      dentalDb.loadPatients().then(({ patients: fetchedPatients, isSupabase }) => {
        if (isSupabase && fetchedPatients.length > 0) {
          setPatients(fetchedPatients);
        }
      });
      dentalDb.loadAppointments().then(({ appointments: fetchedApts, isSupabase }) => {
        if (isSupabase && fetchedApts.length > 0) {
          setAppointments(fetchedApts);
        }
      });
    }
  }, [user?.role]);

  // Handlers with Server + optional Supabase sync
  const handleUpdatePatient = async (updated: Patient) => {
    setPatients((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    dentalDb.savePatient(updated);
    if (token && user?.role === 'doctor') {
      try {
        const res = await authFetch(`/api/clinic/patients/${encodeURIComponent(updated.id)}`, {
          method: 'PUT',
          body: JSON.stringify(updated),
        });
        if (res.ok) {
          const data = (await res.json()) as { patient?: Patient };
          if (data.patient) {
            setPatients((prev) =>
              prev.map((p) => (p.id === data.patient!.id ? data.patient! : p))
            );
          }
        }
      } catch {
        // Keep optimistic state if network hiccups
      }
    }
  };

  const handleAddPatient = async (newPat: Patient) => {
    setPatients((prev) => [newPat, ...prev]);
    setActivePatientId(newPat.id);
    dentalDb.savePatient(newPat);
    if (token && user?.role === 'doctor') {
      try {
        const res = await authFetch('/api/clinic/patients', {
          method: 'POST',
          body: JSON.stringify(newPat),
        });
        if (res.ok) {
          const data = (await res.json()) as { patient?: Patient };
          if (data.patient) {
            setPatients((prev) =>
              prev.map((p) => (p.id === newPat.id ? data.patient! : p))
            );
          }
        }
      } catch {
        // Keep optimistic state if network hiccups
      }
    }
  };

  const handleBookAppointment = async (newApt: Appointment, newPatientData?: Partial<Patient>) => {
    // Booking requires an authenticated account
    if (!user || user.isGuest || !token) {
      return;
    }

    const boundApt: Appointment = {
      ...newApt,
      accountUserId: user.role === 'patient' ? user.id : newApt.accountUserId,
      patientId:
        user.role === 'patient' ? user.patientId || newApt.patientId : newApt.patientId,
      patientEmail: user.role === 'patient' ? user.email : newApt.patientEmail,
    };

    setAppointments((prev) => [boundApt, ...prev]);
    dentalDb.saveAppointment(boundApt);

    if (token) {
      try {
        const res = await authFetch('/api/clinic/appointments', {
          method: 'POST',
          body: JSON.stringify({
            ...boundApt,
            dni: newPatientData?.dni,
            preIntake: newPatientData?.preIntake,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            appointment?: Appointment;
            patient?: Patient;
          };
          if (data.appointment) {
            setAppointments((prev) => [
              data.appointment!,
              ...prev.filter((a) => a.id !== boundApt.id && a.id !== data.appointment!.id),
            ]);
          }
          if (data.patient) {
            setPatients((prev) => {
              const exists = prev.some((p) => p.id === data.patient!.id);
              return exists
                ? prev.map((p) => (p.id === data.patient!.id ? data.patient! : p))
                : [data.patient!, ...prev];
            });
            setActivePatientId(data.patient.id);
          }
        }
      } catch {
        // Fallback already applied optimistically
      }
    }

    if (blindMode) {
      playAccessibilityTone('success');
      const msg = t.app.bookingConfirmedVoice(boundApt.patientName, boundApt.date, boundApt.time);
      speakText(msg, lang, true);
      setLiveAnnouncement(msg);
    }
  };

  const handleUpdatePreIntake = async (patId: string, data: PreIntakeForm) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === patId ? { ...p, preIntake: data } : p))
    );
    if (!token) return;
    try {
      const res = await authFetch('/api/clinic/my-preintake', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const body = (await res.json()) as { patient?: Patient };
        if (body.patient) {
          setPatients((prev) =>
            prev.map((p) => (p.id === body.patient!.id ? body.patient! : p))
          );
        }
      }
    } catch {
      // Ignore network hiccup
    }
  };

  const handleRecordReminder = async (aptId: string, sentAt: string, message: string) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === aptId ? { ...a, reminderSentAt: sentAt, reminderMessage: message } : a
      )
    );
    if (!token) return;
    try {
      await authFetch(`/api/clinic/appointments/${encodeURIComponent(aptId)}/reminder`, {
        method: 'POST',
        body: JSON.stringify({ sentAt, message }),
      });
    } catch {
      // Ignore network hiccup
    }
  };

  const handleUpdateAppointmentStatus = async (aptId: string, status: Appointment['status']) => {
    setAppointments((prev) =>
      prev.map((a) => {
        if (a.id === aptId) {
          const updated = { ...a, status };
          dentalDb.saveAppointment(updated);
          return updated;
        }
        return a;
      })
    );
    if (token && user?.role === 'doctor') {
      try {
        await authFetch(`/api/clinic/appointments/${encodeURIComponent(aptId)}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        });
      } catch {
        // Ignore network hiccup
      }
    }
  };

  const handleSubmitSurvey = async (patientId: string, survey: SatisfactionSurvey) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === patientId) {
          const updated = {
            ...p,
            surveys: [survey, ...p.surveys],
          };
          if (!user?.isGuest) {
            dentalDb.savePatient(updated);
          }
          return updated;
        }
        return p;
      })
    );
    if (token) {
      try {
        if (user?.role === 'patient') {
          await authFetch('/api/clinic/my-survey', {
            method: 'POST',
            body: JSON.stringify(survey),
          });
        } else {
          const target = patients.find((p) => p.id === patientId);
          if (target) {
            await authFetch(`/api/clinic/patients/${encodeURIComponent(patientId)}`, {
              method: 'PUT',
              body: JSON.stringify({ ...target, surveys: [survey, ...target.surveys] }),
            });
          }
        }
      } catch {
        // Ignore network hiccup
      }
    }
    if (blindMode) {
      playAccessibilityTone('success');
      const msg = t.app.surveySuccessVoice;
      speakText(msg, lang, true);
      setLiveAnnouncement(msg);
    }
  };

  const handleDeletePatient = async (patientId: string) => {
    setPatients((prev) => {
      const remaining = prev.filter((p) => p.id !== patientId);
      if (activePatientId === patientId && remaining.length > 0) {
        setActivePatientId(remaining[0].id);
      }
      return remaining;
    });
    dentalDb.deletePatient(patientId);
    if (token && user?.role === 'doctor') {
      try {
        await authFetch(`/api/clinic/patients/${encodeURIComponent(patientId)}`, {
          method: 'DELETE',
        });
      } catch {
        // Ignore network hiccup
      }
    }
  };

  const handleDeleteAppointment = async (aptId: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== aptId));
    dentalDb.deleteAppointment(aptId);
    if (token && user?.role === 'doctor') {
      try {
        await authFetch(`/api/clinic/appointments/${encodeURIComponent(aptId)}`, {
          method: 'DELETE',
        });
      } catch {
        // Ignore network hiccup
      }
    }
  };

  const handleImportBackup = async (importedPatients: Patient[], importedAppointments: Appointment[]) => {
    setPatients(importedPatients);
    setAppointments(importedAppointments);
    if (importedPatients.length > 0) {
      setActivePatientId(importedPatients[0].id);
    }
    if (isSupabaseConfigured()) {
      dentalDb.syncAllData(importedPatients, importedAppointments);
    }
    if (token && user?.role === 'doctor') {
      try {
        const res = await authFetch('/api/clinic/import', {
          method: 'POST',
          body: JSON.stringify({
            patients: importedPatients,
            appointments: importedAppointments,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            patients?: Patient[];
            appointments?: Appointment[];
          };
          if (data.patients) setPatients(data.patients);
          if (data.appointments) setAppointments(data.appointments);
        }
      } catch {
        // Ignore network hiccup
      }
    }
  };

  const handleResetSampleData = async () => {
    setPatients(INITIAL_PATIENTS);
    setAppointments(INITIAL_APPOINTMENTS);
    setActivePatientId(INITIAL_PATIENTS[0].id);
    if (isSupabaseConfigured()) {
      dentalDb.syncAllData(INITIAL_PATIENTS, INITIAL_APPOINTMENTS);
    }
    if (token && user?.role === 'doctor') {
      try {
        const res = await authFetch('/api/clinic/import', {
          method: 'POST',
          body: JSON.stringify({
            patients: INITIAL_PATIENTS,
            appointments: INITIAL_APPOINTMENTS,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            patients?: Patient[];
            appointments?: Appointment[];
          };
          if (data.patients) setPatients(data.patients);
          if (data.appointments) setAppointments(data.appointments);
        }
      } catch {
        // Ignore network hiccup
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col text-slate-800 dark:text-slate-100 transition-colors duration-150">
      {/* Screen-reader live region for Blind Mode */}
      <div aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      {/* 3-Zone Header */}
      <Header
        user={user}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        blindMode={blindMode}
        onToggleBlindMode={handleToggleBlindMode}
        onChangeLanguage={handleChangeLanguage}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {!user ? (
          <AuthPortal onAuthSuccess={handleAuthSuccess} />
        ) : (
          <>
            {/* Banner with system context */}
            <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-teal-950 dark:from-slate-900 dark:via-teal-950 dark:to-slate-900 text-white p-5 sm:p-6 rounded-2xl shadow-sm border border-teal-800/40 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-teal-200 font-medium">
                  <span>{t.app.clinicSubtitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-300">
                    {user.isGuest
                      ? t.auth.guestBannerLabel
                      : user.role === 'patient'
                      ? t.app.patientPortalActive
                      : t.app.clinicDashboardLabel}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {user.role === 'patient'
                    ? t.app.patientHeadline
                    : t.app.clinicHeadline}
                </h1>
                <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                  {user.role === 'patient'
                    ? t.app.patientBannerDesc
                    : t.app.clinicBannerDesc}
                </p>
              </div>
            </div>

            {/* Role-Authenticated View: Patient Portal vs Clinic Dashboard */}
            {clinicLoading && patients.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 flex items-center justify-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                <Loader2 className="w-5 h-5 animate-spin text-teal-600 dark:text-teal-400" />
                <span>{t.auth.checkingSession}</span>
              </div>
            ) : user.role === 'patient' ? (
              <PatientPortal
                patients={patients}
                appointments={appointments}
                activePatientId={activePatientId}
                onSelectPatient={setActivePatientId}
                onBookAppointment={handleBookAppointment}
                onUpdatePreIntake={handleUpdatePreIntake}
                onSubmitSurvey={handleSubmitSurvey}
                lockedToAccount={true}
                blindMode={blindMode}
                onRecordReminder={handleRecordReminder}
                isGuest={Boolean(user.isGuest)}
                onRequireAccount={handleLogout}
              />
            ) : (
              <ClinicDashboard
                patients={patients}
                appointments={appointments}
                activePatientId={activePatientId}
                onSelectPatient={setActivePatientId}
                onUpdatePatient={handleUpdatePatient}
                onAddPatient={handleAddPatient}
                onDeletePatient={handleDeletePatient}
                onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
                onDeleteAppointment={handleDeleteAppointment}
                onImportBackup={handleImportBackup}
                onResetSampleData={handleResetSampleData}
                onSupabaseConnectedChange={() => {
                  if (isSupabaseConfigured()) {
                    dentalDb.loadPatients().then(({ patients: p, isSupabase }) => {
                      if (isSupabase && p && p.length > 0) setPatients(p);
                    });
                    dentalDb.loadAppointments().then(({ appointments: a, isSupabase }) => {
                      if (isSupabase && a && a.length > 0) setAppointments(a);
                    });
                  }
                }}
                initialTab={clinicStage}
              />
            )}
          </>
        )}

        {/* Educational Dental Video & Side Explanation (Bottom of Page) */}
        <section
          aria-labelledby="clinical-video-heading"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-6 transition-colors"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Left Side: Embedded YouTube Short */}
            <div className="md:col-span-5 lg:col-span-4 flex justify-center">
              <div className="w-full max-w-[270px] aspect-[9/16] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950 shadow-sm">
                <iframe
                  src="https://www.youtube.com/embed/c2P3CvmAyrU?rel=0"
                  title={t.app.videoIframeTitle}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>

            {/* Right Side: Explanation of what the video is about */}
            <div className="md:col-span-7 lg:col-span-8 space-y-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
                  <PlayCircle className="w-4 h-4 shrink-0" />
                  <span>{t.app.videoKicker}</span>
                </div>
                <h2
                  id="clinical-video-heading"
                  className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug"
                >
                  {t.app.videoTitle}
                </h2>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t.app.videoAuthor}
                </p>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {t.app.videoSummary}
              </p>

              <div className="space-y-2.5 pt-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.app.videoStepsTitle}
                </h3>
                <ul className="space-y-2.5">
                  <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {t.app.videoStep1Title}:
                      </span>{' '}
                      {t.app.videoStep1Desc}
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {t.app.videoStep2Title}:
                      </span>{' '}
                      {t.app.videoStep2Desc}
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {t.app.videoStep3Title}:
                      </span>{' '}
                      {t.app.videoStep3Desc}
                    </div>
                  </li>
                </ul>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200/80 dark:border-teal-900 px-3.5 py-3 text-xs text-teal-900 dark:text-teal-200">
                <Info className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                <span>{t.app.videoNote}</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700 dark:text-slate-200">{t.app.footerBrand}</span>
            <span>·</span>
            <span>{t.app.footerDesc}</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400 dark:text-slate-500">
            <span>{t.app.footerFdi}</span>
            <span>·</span>
            <span>{t.app.footerIcd}</span>
            <span>·</span>
            <span>{t.app.footerGdpr}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
