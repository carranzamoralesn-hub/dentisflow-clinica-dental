import React from 'react';
import { Activity, Globe, LogOut, Moon, Stethoscope, Sun, User, Volume2, VolumeX } from 'lucide-react';
import { AppLanguage } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';
import { AuthUser } from '../types/auth';

export type AppTheme = 'light' | 'dark';

interface HeaderProps {
  user: AuthUser | null;
  onLogout: () => void;
  theme: AppTheme;
  onToggleTheme: () => void;
  blindMode: boolean;
  onToggleBlindMode: () => void;
  onChangeLanguage: (lang: AppLanguage) => void;
}

const LANGUAGE_OPTIONS: { code: AppLanguage; shortLabel: string; nativeLabel: string }[] = [
  { code: 'es', shortLabel: 'ES', nativeLabel: 'Español' },
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English' },
  { code: 'zh', shortLabel: '中文', nativeLabel: '中文' },
];

export const Header: React.FC<HeaderProps> = ({
  user,
  onLogout,
  theme,
  onToggleTheme,
  blindMode,
  onToggleBlindMode,
  onChangeLanguage,
}) => {
  const { lang, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-2xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-5">
        {/* Zone 1: Brand wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
            <Activity className="w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            DentisFlow
          </span>
        </div>

        {/* Zone 2: Authenticated context status (No free view switcher) */}
        <div className="hidden xl:flex items-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          {user ? (
            <span className="text-teal-700 dark:text-teal-400">
              {user.isGuest
                ? t.auth.guestBannerLabel
                : user.role === 'doctor'
                ? t.header.clinicManagementNav
                : t.header.patientPortalNav}
            </span>
          ) : (
            <span>{t.header.accountAccessNav}</span>
          )}
        </div>

        {/* Zone 3: Language + Theme + Blind Mode + Authenticated Account */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Language Switcher (ES / EN / 中文) */}
          <div
            role="group"
            aria-label={t.header.languageGroupLabel}
            className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 ml-1.5 mr-1 hidden md:block shrink-0" />
            {LANGUAGE_OPTIONS.map((opt) => {
              const voiceLabel =
                opt.code === 'es'
                  ? t.header.voiceLangEs
                  : opt.code === 'en'
                  ? t.header.voiceLangEn
                  : t.header.voiceLangZh;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  aria-pressed={lang === opt.code}
                  aria-label={opt.nativeLabel}
                  data-voice-label={voiceLabel}
                  title={opt.nativeLabel}
                  className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === opt.code
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Theme Switcher */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? t.header.switchToLight : t.header.switchToDark}
            data-voice-label={theme === 'dark' ? t.header.voiceDarkActive : t.header.voiceLightActive}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="hidden md:inline">{t.header.light}</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                <span className="hidden md:inline">{t.header.dark}</span>
              </>
            )}
          </button>

          {/* Blind / Audio Mode Toggle */}
          <button
            type="button"
            onClick={onToggleBlindMode}
            aria-pressed={blindMode}
            aria-label={blindMode ? t.header.disableBlindMode : t.header.enableBlindMode}
            data-voice-label={blindMode ? t.header.voiceBlindOn : t.header.voiceBlindOff}
            className={`px-2.5 py-1.5 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              blindMode
                ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {blindMode ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden md:inline">{t.header.blindMode}</span>
          </button>

          {/* Signed-in Account Badge & Sign Out */}
          {user && (
            <div className="flex items-center gap-1.5 pl-1 border-l border-slate-200 dark:border-slate-700 shrink-0">
              <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {user.role === 'doctor' ? (
                  <Stethoscope className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                ) : (
                  <User className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                )}
                <div className="leading-tight">
                  <div className="text-[11px] font-bold text-slate-900 dark:text-slate-100 max-w-[130px] truncate">
                    {user.fullName}
                  </div>
                  <div className="text-[10px] text-teal-700 dark:text-teal-400 font-semibold">
                    {user.isGuest
                      ? t.header.roleGuest
                      : user.role === 'doctor'
                      ? t.header.roleDoctor
                      : t.header.rolePatient}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                data-voice-label={user.isGuest ? t.header.voiceLogoutGuest : t.header.voiceLogout}
                aria-label={user.isGuest ? t.header.logoutGuest : t.header.logout}
                className="px-2.5 py-1.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:hover:bg-red-950/50 dark:hover:text-red-300 dark:hover:border-red-900 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden md:inline">
                  {user.isGuest ? t.header.logoutGuest : t.header.logout}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
