import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  User, 
  Filter, 
  Stethoscope, 
  Search, 
  Check, 
  AlertCircle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Appointment, Patient } from '../../types/dental';
import { DENTISTS, CLINICAL_SERVICES } from '../../data/mockData';
import { useLanguage } from '../../i18n/LanguageContext';

interface DoctorCalendarProps {
  appointments: Appointment[];
  patients: Patient[];
  onSelectPatient: (patientId: string) => void;
  onNavigateToConsultation?: () => void;
  onUpdateAppointmentStatus: (appointmentId: string, status: Appointment['status']) => void;
}

export const DoctorCalendar: React.FC<DoctorCalendarProps> = ({
  appointments,
  patients,
  onSelectPatient,
  onNavigateToConsultation,
  onUpdateAppointmentStatus,
}) => {
  const { t } = useLanguage();
  const now = new Date();
  const todayISO = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  // Filters & State
  const [selectedDentistId, setSelectedDentistId] = useState<string>('all');
  const [appointmentTypeFilter, setAppointmentTypeFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);
  const [viewMode, setViewMode] = useState<'month' | 'list'>('month');

  // Month navigation initialized to current month
  const [currentYear, setCurrentYear] = useState<number>(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(now.getMonth());

  const monthNames = t.calendar.months;

  const translateServiceName = (serviceName: string) => {
    const match = CLINICAL_SERVICES.find((s) => s.name === serviceName);
    return match && t.domain.services[match.id] ? t.domain.services[match.id].name : serviceName;
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleGoToToday = () => {
    const current = new Date();
    const iso = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
    setCurrentYear(current.getFullYear());
    setCurrentMonth(current.getMonth());
    setSelectedDate(iso);
  };

  // Filter appointments by selected dentist and type
  const filteredAppointments = appointments.filter((apt) => {
    const matchesDentist = selectedDentistId === 'all' || apt.dentistId === selectedDentistId;
    
    // Status classification:
    // 'finalizada' = cita que ya hizo
    // 'confirmada' | 'en_sala' | 'en_atencion' = cita que tiene
    const isCompleted = apt.status === 'finalizada';
    const isUpcoming = apt.status === 'confirmada' || apt.status === 'en_sala' || apt.status === 'en_atencion';

    if (appointmentTypeFilter === 'upcoming') {
      return matchesDentist && isUpcoming;
    }
    if (appointmentTypeFilter === 'completed') {
      return matchesDentist && isCompleted;
    }
    return matchesDentist;
  });

  // Metrics
  const totalDoctorApts = appointments.filter(
    (apt) => selectedDentistId === 'all' || apt.dentistId === selectedDentistId
  );
  const completedApts = totalDoctorApts.filter((apt) => apt.status === 'finalizada');
  const upcomingApts = totalDoctorApts.filter((apt) => apt.status !== 'finalizada' && apt.status !== 'cancelada');

  // Appointments for currently selected date
  const selectedDateAppointments = filteredAppointments
    .filter((apt) => apt.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  // Build calendar days for the currentMonth/currentYear
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday
  // Adjust so Monday is 0, Sunday is 6
  const adjustedFirstDay = (firstDayOfWeek + 6) % 7;

  const calendarDays = [];
  // Padding before 1st of month
  for (let i = 0; i < adjustedFirstDay; i++) {
    calendarDays.push(null);
  }
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    calendarDays.push({
      day,
      dateStr,
    });
  }

  const getAppointmentsForDate = (dateStr: string) => {
    return filteredAppointments.filter((apt) => apt.date === dateStr);
  };

  const handleMarkAsCompleted = (appointmentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateAppointmentStatus(appointmentId, 'finalizada');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t.calendar.title}
              </h3>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.calendar.subtitle}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.calendar.desc}
            </p>
          </div>

          {/* Quick Doctor Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="calendar-doctor-filter" className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t.calendar.filterByDoctor}</label>
            <select
              id="calendar-doctor-filter"
              value={selectedDentistId}
              onChange={(e) => setSelectedDentistId(e.target.value)}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold text-slate-800 dark:text-slate-200 focus:border-teal-500 outline-none"
            >
              <option value="all">{t.calendar.allDentistsOption}</option>
              {DENTISTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({t.domain.dentists[d.id]?.specialty || d.specialty})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* KPI Counter Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setAppointmentTypeFilter('all')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setAppointmentTypeFilter('all');
              }
            }}
            data-voice-label={`${t.calendar.totalAppointments}: ${totalDoctorApts.length}`}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
              appointmentTypeFilter === 'all'
                ? 'border-slate-800 dark:border-slate-500 bg-slate-900 dark:bg-slate-700 text-white shadow-xs'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-80">{t.calendar.totalAppointments}</span>
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div className="text-xl font-bold font-mono tabular-nums mt-1">{totalDoctorApts.length}</div>
            <div className="text-[11px] opacity-70 mt-0.5">{t.calendar.totalAppointmentsSub}</div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setAppointmentTypeFilter('upcoming')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setAppointmentTypeFilter('upcoming');
              }
            }}
            data-voice-label={`${t.calendar.upcomingAppointments}: ${upcomingApts.length}`}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
              appointmentTypeFilter === 'upcoming'
                ? 'border-teal-700 bg-teal-700 text-white shadow-xs'
                : 'border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/50 hover:bg-teal-100/70 dark:hover:bg-teal-900/50 text-teal-900 dark:text-teal-200'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-90">{t.calendar.upcomingAppointments}</span>
              <Clock className="w-4 h-4 text-teal-400" />
            </div>
            <div className="text-xl font-bold font-mono tabular-nums mt-1">{upcomingApts.length}</div>
            <div className="text-[11px] opacity-80 mt-0.5">{t.calendar.upcomingAppointmentsSub}</div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => setAppointmentTypeFilter('completed')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setAppointmentTypeFilter('completed');
              }
            }}
            data-voice-label={`${t.calendar.completedAppointments}: ${completedApts.length}`}
            className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
              appointmentTypeFilter === 'completed'
                ? 'border-emerald-700 bg-emerald-700 text-white shadow-xs'
                : 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/50 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/50 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-90">{t.calendar.completedAppointments}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-bold font-mono tabular-nums mt-1">{completedApts.length}</div>
            <div className="text-[11px] opacity-80 mt-0.5">{t.calendar.completedAppointmentsSub}</div>
          </div>
        </div>
      </div>

      {/* Calendar Header Bar & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        {/* Month Navigation */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label={t.calendar.prevMonth}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
              title={t.calendar.prevMonth}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={t.calendar.nextMonth}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
              title={t.calendar.nextMonth}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
            {monthNames[currentMonth]} {currentYear}
          </h4>

          <button
            type="button"
            onClick={handleGoToToday}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
          >
            {t.calendar.todayBtn}
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`px-3 py-1 font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'month'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.calendar.monthView}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.calendar.listView}
            </button>
          </div>
        </div>
      </div>

      {/* Main View: Month Grid vs List View */}
      {viewMode === 'month' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Grid (2 cols) */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3">
            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800">
              {t.calendar.weekdays.map((wd) => (
                <span key={wd}>{wd}</span>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {calendarDays.map((item, index) => {
                if (!item) {
                  return (
                    <div
                      key={`empty-${index}`}
                      className="min-h-[72px] sm:min-h-[85px] p-1.5 bg-slate-50/50 dark:bg-slate-800/30 rounded-lg border border-transparent"
                    />
                  );
                }

                const dayApts = getAppointmentsForDate(item.dateStr);
                const isSelected = selectedDate === item.dateStr;
                const isToday = item.dateStr === todayISO;

                return (
                  <div
                    key={item.dateStr}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedDate(item.dateStr)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedDate(item.dateStr);
                      }
                    }}
                    data-voice-label={`${item.day} ${monthNames[currentMonth]}, ${t.calendar.aptCount(dayApts.length)}`}
                    className={`min-h-[72px] sm:min-h-[88px] p-1.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between select-none ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/60 dark:bg-teal-950/50 ring-2 ring-teal-500/30 shadow-xs'
                        : isToday
                        ? 'border-slate-400 dark:border-slate-500 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {/* Day number & indicators */}
                    <div className="flex justify-between items-center">
                      <span
                        className={`text-xs font-mono font-bold w-5 h-5 flex items-center justify-center rounded-full ${
                          isToday
                            ? 'bg-slate-900 dark:bg-teal-500 text-white'
                            : isSelected
                            ? 'bg-teal-700 text-white'
                            : 'text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {item.day}
                      </span>

                      {dayApts.length > 0 && (
                        <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400">
                          {t.calendar.aptCount(dayApts.length)}
                        </span>
                      )}
                    </div>

                    {/* Small badges showing hours & status */}
                    <div className="space-y-1 mt-1">
                      {dayApts.slice(0, 2).map((apt) => (
                        <div
                          key={apt.id}
                          className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold truncate flex items-center justify-between gap-1 ${
                            apt.status === 'finalizada'
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                              : apt.status === 'en_atencion'
                              ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                              : apt.status === 'en_sala'
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                              : 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300'
                          }`}
                          title={`${apt.time} - ${apt.patientName} (${translateServiceName(apt.serviceName)})`}
                        >
                          <span>{apt.time}</span>
                          <span className="truncate">{apt.patientName.split(' ')[0]}</span>
                        </div>
                      ))}

                      {dayApts.length > 2 && (
                        <span className="text-[9px] text-slate-500 dark:text-slate-400 block text-right font-medium">
                          {t.calendar.moreCount(dayApts.length - 2)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{t.calendar.statusLegend}</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                <span>{t.calendar.legendCompleted}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                <span>{t.calendar.legendInCare}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span>{t.calendar.legendWaiting}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                <span>{t.calendar.legendScheduled}</span>
              </div>
            </div>
          </div>

          {/* Day Detail Sidebar (1 col) */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-800 pb-3 mb-3">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-teal-700 dark:text-teal-400 block">
                    {t.calendar.selectedDayAgenda}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {selectedDate}
                  </h4>
                </div>
                <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-lg">
                  {t.calendar.appointmentsChip(selectedDateAppointments.length)}
                </span>
              </div>

              {selectedDateAppointments.length > 0 ? (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {selectedDateAppointments.map((apt) => {
                    const isDone = apt.status === 'finalizada';
                    return (
                      <div
                        key={apt.id}
                        className={`p-3.5 rounded-xl border transition-all space-y-2 ${
                          isDone
                            ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/30'
                            : apt.status === 'en_atencion'
                            ? 'border-blue-300 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        {/* Time & Status Badge */}
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                            <Clock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                            <span>{apt.time} {t.common.hrs}</span>
                            <span className="text-slate-400 dark:text-slate-500 font-normal">({apt.durationMinutes} {t.common.min})</span>
                          </div>

                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              isDone
                                ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                                : apt.status === 'en_atencion'
                                ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                                : apt.status === 'en_sala'
                                ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                                : 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300'
                            }`}
                          >
                            {isDone ? t.calendar.doneBadge : (t.domain.aptStatus[apt.status] || apt.status.replace(/_/g, ' '))}
                          </span>
                        </div>

                        {/* Patient info & Service */}
                        <div>
                          <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            {apt.patientName}
                          </h5>
                          <p className="text-[11px] font-medium text-teal-700 dark:text-teal-300 mt-0.5">{translateServiceName(apt.serviceName)}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                            {t.clinic.reasonPrefix} {apt.reason}
                          </p>
                          <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                            {t.patient.doctorPrefix} {apt.dentistName}
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectPatient(apt.patientId);
                              if (onNavigateToConsultation) {
                                onNavigateToConsultation();
                              }
                            }}
                            className="px-2.5 py-1 text-[11px] font-semibold rounded bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 flex items-center gap-1 transition-colors"
                          >
                            <span>{t.clinic.viewRecordBtn}</span>
                            <ArrowRight className="w-3 h-3 text-slate-400" />
                          </button>

                          {!isDone && (
                            <button
                              type="button"
                              onClick={(e) => handleMarkAsCompleted(apt.id, e)}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1 transition-colors shadow-2xs"
                            >
                              <Check className="w-3 h-3" />
                              <span>{t.calendar.markDoneBtn}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-10 px-4 text-slate-500 dark:text-slate-400 space-y-2">
                  <CalendarIcon className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
                  <p className="text-xs">{t.calendar.noAptsForDay(selectedDate)}</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    {t.calendar.selectAnotherDay}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-between">
              <span>{t.app.footerBrand}</span>
              <span>{t.calendar.exactTimeNote}</span>
            </div>
          </div>
        </div>
      ) : (
        /* List View / Chronological Timeline */
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.calendar.listTitle}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.calendar.listDesc}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.calendar.filterLabel}</span>
              <div className="flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800 p-1 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setAppointmentTypeFilter('all')}
                  className={`px-2.5 py-1 rounded font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    appointmentTypeFilter === 'all' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.calendar.filterAll(totalDoctorApts.length)}
                </button>
                <button
                  type="button"
                  onClick={() => setAppointmentTypeFilter('upcoming')}
                  className={`px-2.5 py-1 rounded font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    appointmentTypeFilter === 'upcoming' ? 'bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-2xs' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.calendar.filterUpcoming(upcomingApts.length)}
                </button>
                <button
                  type="button"
                  onClick={() => setAppointmentTypeFilter('completed')}
                  className={`px-2.5 py-1 rounded font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    appointmentTypeFilter === 'completed' ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-2xs' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.calendar.filterCompleted(completedApts.length)}
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px] bg-slate-50/50 dark:bg-slate-800/40">
                  <th className="py-3 px-4">{t.calendar.colDateTime}</th>
                  <th className="py-3 px-4">{t.clinic.colPatient}</th>
                  <th className="py-3 px-4">{t.calendar.colTreatmentCheckup}</th>
                  <th className="py-3 px-4">{t.clinic.colDentist}</th>
                  <th className="py-3 px-4">{t.calendar.colDuration}</th>
                  <th className="py-3 px-4 text-center">{t.calendar.colClassification}</th>
                  <th className="py-3 px-4 text-right">{t.clinic.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {[...filteredAppointments]
                  .sort((a, b) => {
                    const dateCmp = b.date.localeCompare(a.date);
                    if (dateCmp !== 0) return dateCmp;
                    return a.time.localeCompare(b.time);
                  })
                  .map((apt) => {
                    const isDone = apt.status === 'finalizada';
                    return (
                      <tr key={apt.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors">
                        <td className="py-3 px-4 font-mono">
                          <div className="font-bold text-slate-900 dark:text-slate-100">{apt.date}</div>
                          <div className="text-teal-700 dark:text-teal-300 font-semibold flex items-center gap-1 text-[11px]">
                            <Clock className="w-3 h-3" />
                            {apt.time} {t.common.hrs}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 dark:text-slate-100">{apt.patientName}</div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">{apt.patientPhone}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-800 dark:text-slate-200">{translateServiceName(apt.serviceName)}</span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{apt.reason}</span>
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300 font-medium">{apt.dentistName}</td>
                        <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400">{apt.durationMinutes} {t.common.min}</td>
                        <td className="py-3 px-4 text-center">
                          {isDone ? (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              {t.calendar.badgeDone}
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                              {t.calendar.badgeScheduled}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onSelectPatient(apt.patientId);
                                if (onNavigateToConsultation) {
                                  onNavigateToConsultation();
                                }
                              }}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
                            >
                              {t.calendar.shortRecordBtn}
                            </button>
                            {!isDone && (
                              <button
                                type="button"
                                onClick={(e) => handleMarkAsCompleted(apt.id, e)}
                                aria-label={`${t.calendar.markDoneTitle} ${apt.patientName}`}
                                className="px-2 py-1 text-[11px] font-semibold rounded bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                                title={t.calendar.markDoneTitle}
                              >
                                <Check className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
