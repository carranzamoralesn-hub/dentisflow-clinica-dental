import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  Stethoscope,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { AccountRole, AuthUser } from '../../types/auth';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';

interface AuthPortalProps {
  onAuthSuccess?: (user: AuthUser) => void;
}

export const AuthPortal: React.FC<AuthPortalProps> = ({ onAuthSuccess }) => {
  const { t } = useLanguage();
  const { authStatus, register, login, enterAsGuest } = useAuth();

  // Default to Registration Mode as requested
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [role, setRole] = useState<AccountRole>('patient');

  // Shared & Registration fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [dni, setDni] = useState('');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [doctorAccessCode, setDoctorAccessCode] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resolveErrorText = (code?: string) => {
    if (!code) return t.auth.errors.INVALID_INPUT;
    return t.auth.errors[code] || t.auth.errors.INVALID_INPUT;
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 8) {
      setErrorMsg(t.auth.errors.PASSWORD_TOO_SHORT);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t.auth.errors.PASSWORD_MISMATCH);
      return;
    }
    if (role === 'doctor') {
      if (authStatus.doctorClaimRequired && doctorAccessCode.trim().length < 6) {
        setErrorMsg(t.auth.errors.DOCTOR_CODE_CLAIM_REQUIRED);
        return;
      }
      if (!authStatus.doctorClaimRequired && !doctorAccessCode.trim()) {
        setErrorMsg(t.auth.errors.DOCTOR_CODE_REQUIRED);
        return;
      }
    }

    setSubmitting(true);
    const result = await register({
      fullName,
      email,
      password,
      role,
      dni,
      phone,
      specialty: role === 'doctor' ? specialty : undefined,
      doctorAccessCode: role === 'doctor' ? doctorAccessCode : undefined,
    });
    setSubmitting(false);

    if (!result.ok || !result.user) {
      setErrorMsg(resolveErrorText(result.errorCode));
      return;
    }
    onAuthSuccess?.(result.user);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg(t.auth.errors.INVALID_INPUT);
      return;
    }

    setSubmitting(true);
    const result = await login({ email, password });
    setSubmitting(false);

    if (!result.ok || !result.user) {
      setErrorMsg(resolveErrorText(result.errorCode));
      return;
    }
    onAuthSuccess?.(result.user);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Context Panel */}
      <div className="lg:col-span-5 bg-gradient-to-br from-teal-900 via-slate-900 to-teal-950 dark:from-slate-900 dark:via-teal-950 dark:to-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-teal-800/40 dark:border-slate-800 flex flex-col justify-between gap-6 shadow-sm">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-200">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t.auth.badge}</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {t.auth.headline}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {t.auth.subheadline}
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="rounded-xl bg-white/5 border border-white/10 p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-white uppercase tracking-wide">
                  {t.auth.rolePatientTitle}
                </h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {t.auth.rolePatientDesc}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0">
                <Stethoscope className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-white uppercase tracking-wide">
                  {t.auth.roleDoctorTitle}
                </h2>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {t.auth.roleDoctorDesc}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex items-start gap-2.5 text-xs text-slate-300">
          <Activity className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
          <span>{t.auth.securityNote}</span>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-8 flex flex-col justify-center">
        {/* Mode Tabs: Registration (Default) vs Sign In */}
        <div
          role="tablist"
          aria-label={t.header.accountAccessNav}
          className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            data-voice-label={t.auth.tabRegister}
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
            }}
            className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              mode === 'register'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>{t.auth.tabRegister}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            data-voice-label={t.auth.tabLogin}
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              mode === 'login'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>{t.auth.tabLogin}</span>
          </button>
        </div>

        {/* One-Click Guest Entry (No registration or login required) */}
        <button
          type="button"
          data-voice-label={t.auth.guestBtn}
          onClick={() => {
            setErrorMsg(null);
            const guestUser = enterAsGuest(t.auth.guestFullName);
            onAuthSuccess?.(guestUser);
          }}
          className="mb-5 w-full rounded-xl border border-teal-200 dark:border-teal-800/80 bg-teal-50/70 dark:bg-teal-950/35 hover:bg-teal-100/80 dark:hover:bg-teal-950/60 px-4 py-3 text-left transition-colors flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-teal-700 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.auth.guestBtn}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {t.auth.guestDesc}
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
        </button>

        {/* Inline Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 text-red-900 dark:text-red-200 text-xs flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {mode === 'register' ? (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {t.auth.registerTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.auth.registerSubtitle}
              </p>
            </div>

            {/* Role Selection */}
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.auth.accountTypeLabel}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  aria-pressed={role === 'patient'}
                  data-voice-label={t.auth.rolePatientTitle}
                  onClick={() => {
                    setRole('patient');
                    setErrorMsg(null);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                    role === 'patient'
                      ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/50 dark:border-teal-500'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <User className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <span>{t.auth.rolePatientTitle}</span>
                      {role === 'patient' && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {t.auth.rolePatientDesc}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  aria-pressed={role === 'doctor'}
                  data-voice-label={t.auth.roleDoctorTitle}
                  onClick={() => {
                    setRole('doctor');
                    setErrorMsg(null);
                  }}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                    role === 'doctor'
                      ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/50 dark:border-teal-500'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <Stethoscope className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <span>{t.auth.roleDoctorTitle}</span>
                      {role === 'doctor' && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {t.auth.roleDoctorDesc}
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Personal Credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label htmlFor="reg-fullname" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.fullNameLabel}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-fullname"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.auth.fullNamePh}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="reg-email" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    maxLength={160}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPh}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.auth.passwordPh}
                    className="w-full pl-9 pr-9 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.auth.hidePasswordAria : t.auth.showPasswordAria}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm-password" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.confirmPasswordLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.auth.confirmPasswordPh}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-dni" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.dniLabel}
                </label>
                <input
                  id="reg-dni"
                  type="text"
                  maxLength={32}
                  value={dni}
                  onChange={(e) => setDni(e.target.value)}
                  placeholder={t.auth.dniPh}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.phoneLabel}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="reg-phone"
                    type="tel"
                    maxLength={32}
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.auth.phonePh}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>
              </div>

              {role === 'doctor' && (
                <>
                  <div className="sm:col-span-2">
                    <label htmlFor="reg-specialty" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {t.auth.specialtyLabel}
                    </label>
                    <input
                      id="reg-specialty"
                      type="text"
                      maxLength={80}
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder={t.auth.specialtyPh}
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-2">
                    {authStatus.doctorClaimRequired && (
                      <div>
                        <div className="text-xs font-bold text-amber-950 dark:text-amber-200">
                          {t.auth.doctorClaimTitle}
                        </div>
                        <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                          {t.auth.doctorClaimDesc}
                        </p>
                      </div>
                    )}

                    <label
                      htmlFor="reg-doctor-code"
                      className="block font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {authStatus.doctorClaimRequired
                        ? t.auth.doctorClaimLabel
                        : t.auth.doctorCodeLabel}
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-amber-700 dark:text-amber-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="reg-doctor-code"
                        type="password"
                        required
                        minLength={authStatus.doctorClaimRequired ? 6 : 1}
                        maxLength={64}
                        value={doctorAccessCode}
                        onChange={(e) => setDoctorAccessCode(e.target.value)}
                        placeholder={
                          authStatus.doctorClaimRequired
                            ? t.auth.doctorClaimPh
                            : t.auth.doctorCodePh
                        }
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                      />
                    </div>
                    {!authStatus.doctorClaimRequired && (
                      <p className="text-[11px] text-amber-800 dark:text-amber-300">
                        {t.auth.doctorCodeHint}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>{submitting ? t.auth.submittingRegisterBtn : t.auth.submitRegisterBtn}</span>
            </button>

            <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-1">
              {t.auth.alreadyHaveAccount}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className="font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
              >
                {t.auth.goToLoginLink}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {t.auth.loginTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.auth.loginSubtitle}
              </p>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label htmlFor="login-email" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    maxLength={160}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPh}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    maxLength={128}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.auth.passwordPh}
                    className="w-full pl-9 pr-9 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-teal-600 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.auth.hidePasswordAria : t.auth.showPasswordAria}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{submitting ? t.auth.submittingLoginBtn : t.auth.submitLoginBtn}</span>
            </button>

            <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-1">
              {t.auth.noAccountYet}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                }}
                className="font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
              >
                {t.auth.goToRegisterLink}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
