import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Eye, Sun, Contrast, FileText, Image as ImageIcon } from 'lucide-react';
import { DentalXRay, Patient } from '../../types/dental';
import xrayPanoramicImg from '../../assets/images/xray_panoramic_dental_1794815434698.jpg';
import { useLanguage } from '../../i18n/LanguageContext';

interface XRayViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  initialXRay?: DentalXRay | null;
}

export const XRayViewerModal: React.FC<XRayViewerModalProps> = ({
  isOpen,
  onClose,
  patient,
  initialXRay,
}) => {
  const { t } = useLanguage();
  const [selectedXRay, setSelectedXRay] = useState<DentalXRay | null>(
    initialXRay || patient.xrays[0] || null
  );

  const [zoom, setZoom] = useState<number>(1);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [inverted, setInverted] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleResetFilters = () => {
    setZoom(1);
    setBrightness(100);
    setContrast(100);
    setInverted(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
      <div className="bg-slate-900 text-slate-100 rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden shadow-2xl border border-slate-800 flex flex-col">
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {t.modals.xrayTitle}
                {selectedXRay && (
                  <span className="text-xs font-normal text-slate-400">
                    · {selectedXRay.type} ({selectedXRay.date})
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400">
                {t.modals.rxPatientLabel}: <span className="font-semibold text-slate-200">{patient.fullName}</span> · {t.modals.rxRecordLabel}:{' '}
                {patient.recordNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeXrayAria}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Radiograph selector tabs if multiple */}
        {patient.xrays.length > 1 && (
          <div className="px-6 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center gap-2 overflow-x-auto">
            <span className="text-xs font-semibold text-slate-400 mr-2 shrink-0">{t.modals.availableStudies}</span>
            {patient.xrays.map((xray) => (
              <button
                key={xray.id}
                onClick={() => {
                  setSelectedXRay(xray);
                  handleResetFilters();
                }}
                className={`px-3 py-1 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
                  selectedXRay?.id === xray.id
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {xray.title}
              </button>
            ))}
          </div>
        )}

        {/* Main Body */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-3">
          {/* Visualizer Area (2 cols) */}
          <div className="lg:col-span-2 bg-black relative flex items-center justify-center overflow-hidden min-h-[360px] p-4 select-none">
            {selectedXRay ? (
              <div
                className="transition-transform duration-100 ease-out flex items-center justify-center"
                style={{
                  transform: `scale(${zoom})`,
                  filter: `brightness(${brightness}%) contrast(${contrast}%) ${inverted ? 'invert(1)' : ''}`,
                }}
              >
                <img
                  src={
                    selectedXRay.imageUrl.includes('unsplash.com')
                      ? xrayPanoramicImg
                      : selectedXRay.imageUrl
                  }
                  alt={selectedXRay.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[50vh] max-w-full object-contain rounded shadow-lg pointer-events-none"
                />
              </div>
            ) : (
              <div className="text-center p-8 text-slate-500">
                <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">{t.modals.noStudiesLoaded}</p>
              </div>
            )}

            {/* Floating toolbar controls */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-700 flex items-center gap-3 text-xs shadow-xl">
              <button
                type="button"
                onClick={() => setZoom((prev) => Math.min(prev + 0.25, 3))}
                title={t.modals.zoomInTitle}
                aria-label={t.modals.zoomInTitle}
                className="p-1 hover:text-teal-400"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <span className="font-mono tabular-nums text-slate-400">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((prev) => Math.max(prev - 0.25, 0.5))}
                title={t.modals.zoomOutTitle}
                aria-label={t.modals.zoomOutTitle}
                className="p-1 hover:text-teal-400"
              >
                <ZoomOut className="w-4 h-4" />
              </button>

              <div className="w-px h-4 bg-slate-700"></div>

              {/* Invert / Negative */}
              <button
                type="button"
                onClick={() => setInverted(!inverted)}
                aria-pressed={inverted}
                className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                  inverted ? 'bg-teal-500 text-slate-950' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
                title={t.modals.negativeTitle}
              >
                {t.modals.negativeBtn}
              </button>

              <div className="w-px h-4 bg-slate-700"></div>

              <button
                type="button"
                onClick={handleResetFilters}
                aria-label={t.modals.resetViewTitle}
                className="p-1 hover:text-teal-400 text-slate-400"
                title={t.modals.resetViewTitle}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Side Info & Report Area (1 col) */}
          <div className="bg-slate-900 p-6 border-l border-slate-800 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-teal-400">
                  {t.modals.radiologyStudyLabel}
                </span>
                <h4 className="text-base font-bold text-white mt-0.5">
                  {selectedXRay?.title || t.modals.unselectedStudy}
                </h4>
                <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                  <span>{t.modals.typePrefix} {selectedXRay?.type}</span>
                  <span>·</span>
                  <span>{t.patient.datePrefix} {selectedXRay?.date}</span>
                </div>
              </div>

              {/* Image adjustments */}
              <div className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60 space-y-3">
                <span className="text-xs font-semibold text-slate-300 block">{t.modals.opticalAdjustments}</span>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span className="flex items-center gap-1">
                      <Sun className="w-3 h-3" /> {t.modals.brightnessLabel}
                    </span>
                    <span className="font-mono">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    aria-label={t.modals.brightnessLabel}
                    min="50"
                    max="180"
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-teal-500 h-1 bg-slate-700 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span className="flex items-center gap-1">
                      <Contrast className="w-3 h-3" /> {t.modals.contrastLabel}
                    </span>
                    <span className="font-mono">{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    aria-label={t.modals.contrastLabel}
                    min="50"
                    max="200"
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-teal-500 h-1 bg-slate-700 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Radiologist Report / Findings */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1.5">
                  <FileText className="w-3.5 h-3.5 text-teal-400" />
                  {t.modals.findingsTitle}
                </span>
                <div className="text-xs text-slate-300 bg-slate-800/80 p-3 rounded-lg border border-slate-700 leading-relaxed">
                  {selectedXRay?.findings || t.modals.defaultFindings}
                </div>
              </div>

              <div className="text-xs text-slate-500">
                {t.modals.requestedByPrefix} <span className="text-slate-300 font-medium">{selectedXRay?.requestedBy}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 mt-6">
              <button
                onClick={onClose}
                className="w-full py-2 px-3 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
              >
                {t.modals.closeViewerBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
