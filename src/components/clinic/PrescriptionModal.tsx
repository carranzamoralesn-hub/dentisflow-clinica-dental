import React, { useState } from 'react';
import { X, Printer, Plus, Trash2, Pill, Check, AlertCircle } from 'lucide-react';
import { Prescription, PrescriptionMedicine, Patient } from '../../types/dental';
import { COMMON_MEDICATIONS } from '../../data/mockData';
import { useLanguage } from '../../i18n/LanguageContext';
import { LANGUAGE_LOCALE } from '../../i18n/translations';

interface PrescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  onSavePrescription?: (prescription: Prescription) => void;
  existingPrescription?: Prescription | null;
}

export const PrescriptionModal: React.FC<PrescriptionModalProps> = ({
  isOpen,
  onClose,
  patient,
  onSavePrescription,
  existingPrescription,
}) => {
  const { lang, t } = useLanguage();
  const [medicines, setMedicines] = useState<PrescriptionMedicine[]>(
    existingPrescription?.medicines || [
      {
        id: 'med-new-1',
        name: 'Amoxicilina 500 mg',
        dose: '1 cápsula cada 8 horas',
        frequency: 'Cada 8 horas',
        duration: '7 días',
        instructions: 'Tomar después de las comidas con un vaso completo de agua.',
      },
    ]
  );

  const [indications, setIndications] = useState(
    existingPrescription?.generalIndications ||
      'No enjuagarse con fuerza las primeras 24 horas. Aplicar frío local intermitente si hay inflamación. Dieta blanda a temperatura ambiente.'
  );

  const [selectedQuickMed, setSelectedQuickMed] = useState('');

  if (!isOpen) return null;

  const handleAddQuickMed = (medName: string) => {
    const med = COMMON_MEDICATIONS.find((m) => m.name === medName);
    if (!med) return;

    setMedicines((prev) => [
      ...prev,
      {
        id: `med-${Date.now()}`,
        name: med.name,
        dose: med.defaultDose.split(' por ')[0] || '1 unidad',
        frequency: 'Según indicación',
        duration: '5 a 7 días',
        instructions: med.instructions,
      },
    ]);
    setSelectedQuickMed('');
  };

  const handleRemoveMed = (id: string) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSave = () => {
    if (!onSavePrescription) return;
    const newRx: Prescription = {
      id: existingPrescription?.id || `rx-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      dentistName: 'Dra. Valentina Arismendi',
      dentistLicense: 'COP-18492',
      medicines,
      generalIndications: indications,
    };
    onSavePrescription(newRx);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/75 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/90">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-400 flex items-center justify-center">
              <Pill className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                {existingPrescription ? t.modals.rxTitleExisting : t.modals.rxTitleNew}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modals.rxPatientLabel}: <span className="font-semibold text-slate-700 dark:text-slate-200">{patient.fullName}</span> · {t.modals.rxRecordLabel}: {patient.recordNumber}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.common.print}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.modals.closeRxAria}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Patient Allergy Warning Banner */}
        {patient.medicalBackground.allergies.length > 0 && (
          <div className="px-6 py-2.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>{t.modals.allergyWarningTitle}</strong>{' '}
              {patient.medicalBackground.allergies.join(', ')}. {t.modals.allergyWarningDesc}
            </span>
          </div>
        )}

        {/* Prescription Printable Canvas */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          <div id="printable-section" className="border border-slate-200 rounded-xl p-6 bg-white text-slate-900 shadow-xs">
            {/* Clinic letterhead */}
            <div className="flex justify-between items-start border-b border-slate-200 pb-4 mb-4">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-teal-800">{t.modals.clinicLetterhead}</h1>
                <p className="text-xs text-slate-500">{t.modals.clinicSubtitle}</p>
                <p className="text-xs text-slate-400">Paseo de la Castellana 204 · {t.patient.phoneLabel}: 910 234 567 · contacto@dentisflow.es</p>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-slate-800 uppercase">{t.modals.rxDocType}</div>
                <div className="text-xs font-mono text-slate-500">{t.patient.datePrefix} {new Date().toLocaleDateString(LANGUAGE_LOCALE[lang])}</div>
                <div className="text-xs text-slate-500">{t.modals.folioPrefix} RX-{patient.recordNumber.replace('EXP-', '')}-01</div>
              </div>
            </div>

            {/* Patient Header */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-5">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.modals.rxPatientLabel}</span>
                <span className="font-semibold text-slate-800">{patient.fullName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.modals.rxIdLabel}</span>
                <span className="font-mono text-slate-800">{patient.dni}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.modals.rxRecordLabel}</span>
                <span className="font-mono font-semibold text-teal-700">{patient.recordNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">{t.modals.rxAllergiesLabel}</span>
                <span className="font-semibold text-red-600">
                  {patient.medicalBackground.allergies.length > 0
                    ? patient.medicalBackground.allergies.join(', ')
                    : t.modals.noKnownAllergies}
                </span>
              </div>
            </div>

            {/* Prescribed Medications */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <span className="text-teal-600 text-sm font-serif">Rp.</span>
                  {t.modals.rxHeading}
                </h4>
              </div>

              {medicines.map((med, index) => (
                <div key={med.id} className="p-3 rounded-lg border border-slate-200 bg-white hover:border-slate-300">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-900">
                        {index + 1}. {med.name}
                      </span>
                      <div className="text-xs text-slate-600 mt-1">
                        <span className="font-medium text-slate-700">{t.modals.doseFreqLabel}</span> {med.dose} ({med.frequency}) ·{' '}
                        <span className="font-medium text-slate-700">{t.modals.durationLabel}</span> {med.duration}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        <span className="font-medium text-slate-600">{t.modals.indicationsLabel}</span> {med.instructions}
                      </div>
                    </div>
                    {!existingPrescription && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMed(med.id)}
                        aria-label={`${t.modals.removeMedTooltip} ${med.name}`}
                        className="text-slate-400 hover:text-red-500 p-1"
                        title={t.modals.removeMedTooltip}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* General Indications */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                {t.modals.generalCareHeading}
              </h4>
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                {indications}
              </p>
            </div>

            {/* Doctor Signature */}
            <div className="pt-6 border-t border-slate-200 flex justify-between items-end">
              <div className="text-[11px] text-slate-400">
                {t.modals.legalNote}
              </div>
              <div className="text-center">
                <div className="w-48 border-b border-slate-400 mb-1"></div>
                <div className="text-xs font-bold text-slate-800">Dra. Valentina Arismendi</div>
                <div className="text-[11px] text-slate-500">{t.modals.dentistTitleLicense}</div>
              </div>
            </div>
          </div>

          {/* Quick Add Form (Only if editing new prescription) */}
          {!existingPrescription && (
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                {t.modals.quickAddTitle}
              </h4>

              <div className="flex gap-2">
                <select
                  aria-label={t.modals.selectMedPlaceholder}
                  value={selectedQuickMed}
                  onChange={(e) => setSelectedQuickMed(e.target.value)}
                  className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-teal-500 outline-none"
                >
                  <option value="">{t.modals.selectMedPlaceholder}</option>
                  {COMMON_MEDICATIONS.map((m) => (
                    <option key={m.name} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleAddQuickMed(selectedQuickMed)}
                  disabled={!selectedQuickMed}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white disabled:opacity-40 transition-colors"
                >
                  {t.modals.addToRxBtn}
                </button>
              </div>

              <div>
                <label
                  htmlFor="rx-general-indications"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  {t.modals.extraIndicationsLabel}
                </label>
                <textarea
                  id="rx-general-indications"
                  rows={2}
                  value={indications}
                  onChange={(e) => setIndications(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 focus:border-teal-500 outline-none bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex justify-between items-center">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            {t.common.close}
          </button>
          {!existingPrescription && onSavePrescription && (
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-700 text-white shadow-xs flex items-center gap-1.5 transition-colors"
            >
              <Check className="w-4 h-4" />
              {t.modals.saveToRecordBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
