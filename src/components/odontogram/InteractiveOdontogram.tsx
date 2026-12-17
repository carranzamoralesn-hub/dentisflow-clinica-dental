import React, { useState } from 'react';
import { Odontogram, ToothCondition, ToothData, ToothSurface } from '../../types/dental';
import { useLanguage } from '../../i18n/LanguageContext';

interface InteractiveOdontogramProps {
  odontogram: Odontogram;
  onChange?: (updated: Odontogram) => void;
  readOnly?: boolean;
}

const CONDITION_STYLES: Record<ToothCondition, { bg: string; border: string; text: string }> = {
  sano: { bg: '#ffffff', border: '#cbd5e1', text: '#475569' },
  caries: { bg: '#ef4444', border: '#b91c1c', text: '#b91c1c' },
  obturacion: { bg: '#3b82f6', border: '#1d4ed8', text: '#1d4ed8' },
  corona: { bg: '#eab308', border: '#a16207', text: '#a16207' },
  endodoncia: { bg: '#f97316', border: '#c2410c', text: '#c2410c' },
  ausente: { bg: '#94a3b8', border: '#475569', text: '#475569' },
  implante: { bg: '#10b981', border: '#047857', text: '#047857' },
  sellador: { bg: '#a855f7', border: '#7e22ce', text: '#7e22ce' },
  fractura: { bg: '#dc2626', border: '#991b1b', text: '#991b1b' },
};

export const InteractiveOdontogram: React.FC<InteractiveOdontogramProps> = ({
  odontogram,
  onChange,
  readOnly = false,
}) => {
  const { t } = useLanguage();
  const [selectedTool, setSelectedTool] = useState<ToothCondition>('caries');
  const [activeToothId, setActiveToothId] = useState<number | null>(16);

  const handleSurfaceClick = (toothId: number, surface: ToothSurface, e: React.MouseEvent) => {
    e.stopPropagation();
    if (readOnly || !onChange) return;

    const currentTooth = odontogram[toothId] || {
      id: toothId,
      generalCondition: 'sano',
      surfaces: {},
    };

    const currentSurfaceCondition = currentTooth.surfaces?.[surface];
    const newCondition = currentSurfaceCondition === selectedTool ? 'sano' : selectedTool;

    const updatedTooth: ToothData = {
      ...currentTooth,
      surfaces: {
        ...currentTooth.surfaces,
        [surface]: newCondition,
      },
    };

    // If whole tooth condition was set to absent or implant, revert it
    if (updatedTooth.generalCondition === 'ausente') {
      updatedTooth.generalCondition = 'sano';
    }

    onChange({
      ...odontogram,
      [toothId]: updatedTooth,
    });

    setActiveToothId(toothId);
  };

  const handleWholeToothAction = (toothId: number, condition: ToothCondition) => {
    if (readOnly || !onChange) return;
    const currentTooth = odontogram[toothId] || { id: toothId, surfaces: {} };

    const updatedTooth: ToothData = {
      ...currentTooth,
      generalCondition: currentTooth.generalCondition === condition ? 'sano' : condition,
      surfaces:
        condition === 'ausente' || condition === 'sano'
          ? {
              oclusal: condition,
              vestibular: condition,
              lingual: condition,
              mesial: condition,
              distal: condition,
            }
          : currentTooth.surfaces,
    };

    onChange({
      ...odontogram,
      [toothId]: updatedTooth,
    });
  };

  const handleToothNotesChange = (toothId: number, notes: string) => {
    if (readOnly || !onChange) return;
    const currentTooth = odontogram[toothId] || { id: toothId, surfaces: {} };
    onChange({
      ...odontogram,
      [toothId]: {
        ...currentTooth,
        notes,
      },
    });
  };

  // Quadrants FDI
  const quad1 = [18, 17, 16, 15, 14, 13, 12, 11]; // Superior Derecho
  const quad2 = [21, 22, 23, 24, 25, 26, 27, 28]; // Superior Izquierdo
  const quad4 = [48, 47, 46, 45, 44, 43, 42, 41]; // Inferior Derecho
  const quad3 = [31, 32, 33, 34, 35, 36, 37, 38]; // Inferior Izquierdo

  const renderToothSVG = (toothId: number, isUpper: boolean) => {
    const tooth = odontogram[toothId] || { id: toothId, surfaces: {} };
    const surfaces = tooth.surfaces || {};
    const isSelected = activeToothId === toothId;
    const isAbsent = tooth.generalCondition === 'ausente';
    const isImplant = tooth.generalCondition === 'implante';
    const isCrown = tooth.generalCondition === 'corona' || surfaces.oclusal === 'corona';
    const isEndo = tooth.generalCondition === 'endodoncia';

    const getSurfaceColor = (surf: ToothSurface) => {
      const cond = surfaces[surf] || 'sano';
      return CONDITION_STYLES[cond]?.bg || '#ffffff';
    };

    const findingList = Object.entries(surfaces)
      .filter(([, val]) => val && val !== 'sano')
      .map(([surf, val]) => `${surf} ${t.domain.conditions[val as ToothCondition] || val}`)
      .join(', ');
    const condLabel =
      tooth.generalCondition && tooth.generalCondition !== 'sano'
        ? t.domain.conditions[tooth.generalCondition] || tooth.generalCondition
        : '';
    const toothVoiceSummary = `${t.odontogram.toothVoicePrefix} ${toothId}${
      condLabel ? `, ${t.odontogram.conditionVoicePrefix} ${condLabel}` : ''
    }${findingList ? `, ${t.odontogram.surfacesVoicePrefix} ${findingList}` : `, ${t.odontogram.healthyToothVoice}`}`;

    return (
      <div
        key={toothId}
        role="button"
        tabIndex={0}
        onClick={() => setActiveToothId(toothId)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setActiveToothId(toothId);
          }
        }}
        aria-label={toothVoiceSummary}
        aria-pressed={isSelected}
        data-voice-label={toothVoiceSummary}
        className={`relative flex flex-col items-center p-1 rounded-lg transition-all cursor-pointer select-none ${
          isSelected
            ? 'bg-teal-50 dark:bg-teal-950/60 ring-2 ring-teal-500 shadow-xs'
            : 'hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
        }`}
        title={`${t.common.toothPiece} ${toothId}${tooth.notes ? ` - ${tooth.notes}` : ''}`}
      >
        {/* Tooth number */}
        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 font-mono tabular-nums mb-1">
          {toothId}
        </span>

        {/* Tooth 5-surface Anatomical Graphic (Cross/Pentagon schematic) */}
        <div className="relative w-9 h-9">
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xs">
            {/* Vestibular (Top for upper, bottom for lower) */}
            <polygon
              points="0,0 100,0 75,25 25,25"
              fill={getSurfaceColor(isUpper ? 'vestibular' : 'lingual')}
              stroke="#94a3b8"
              strokeWidth="2.5"
              className="transition-colors hover:opacity-80"
              onClick={(e) => handleSurfaceClick(toothId, isUpper ? 'vestibular' : 'lingual', e)}
            />

            {/* Lingual / Palatino */}
            <polygon
              points="0,100 100,100 75,75 25,75"
              fill={getSurfaceColor(isUpper ? 'lingual' : 'vestibular')}
              stroke="#94a3b8"
              strokeWidth="2.5"
              className="transition-colors hover:opacity-80"
              onClick={(e) => handleSurfaceClick(toothId, isUpper ? 'lingual' : 'vestibular', e)}
            />

            {/* Mesial (Left or Right depending on quadrant) */}
            <polygon
              points="0,0 25,25 25,75 0,100"
              fill={getSurfaceColor('mesial')}
              stroke="#94a3b8"
              strokeWidth="2.5"
              className="transition-colors hover:opacity-80"
              onClick={(e) => handleSurfaceClick(toothId, 'mesial', e)}
            />

            {/* Distal */}
            <polygon
              points="100,0 75,25 75,75 100,100"
              fill={getSurfaceColor('distal')}
              stroke="#94a3b8"
              strokeWidth="2.5"
              className="transition-colors hover:opacity-80"
              onClick={(e) => handleSurfaceClick(toothId, 'distal', e)}
            />

            {/* Oclusal / Incisal Center */}
            <polygon
              points="25,25 75,25 75,75 25,75"
              fill={getSurfaceColor('oclusal')}
              stroke="#94a3b8"
              strokeWidth="2.5"
              className="transition-colors hover:opacity-80"
              onClick={(e) => handleSurfaceClick(toothId, 'oclusal', e)}
            />

            {/* Crown Overlay */}
            {isCrown && (
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#eab308"
                strokeWidth="5"
                strokeDasharray="4 2"
              />
            )}

            {/* Absent Tooth Diagonal Cross */}
            {isAbsent && (
              <g stroke="#334155" strokeWidth="6" strokeLinecap="round">
                <line x1="10" y1="10" x2="90" y2="90" />
                <line x1="90" y1="10" x2="10" y2="90" />
              </g>
            )}

            {/* Implant indicator */}
            {isImplant && (
              <g fill="#10b981">
                <rect x="44" y="15" width="12" height="70" rx="3" fill="#059669" />
                <line x1="38" y1="35" x2="62" y2="35" stroke="#047857" strokeWidth="4" />
                <line x1="38" y1="50" x2="62" y2="50" stroke="#047857" strokeWidth="4" />
                <line x1="38" y1="65" x2="62" y2="65" stroke="#047857" strokeWidth="4" />
              </g>
            )}

            {/* Endodontic indicator line in root */}
            {isEndo && (
              <line
                x1="50"
                y1="5"
                x2="50"
                y2="95"
                stroke="#f97316"
                strokeWidth="7"
                strokeLinecap="round"
              />
            )}
          </svg>
        </div>

        {/* Mini indicator badge if piece has pathology */}
        <div className="h-4 mt-0.5 flex items-center justify-center">
          {tooth.generalCondition === 'endodoncia' ? (
            <span className="text-[9px] font-bold text-orange-600">ENDO</span>
          ) : tooth.generalCondition === 'implante' ? (
            <span className="text-[9px] font-bold text-emerald-600">IMP</span>
          ) : tooth.generalCondition === 'ausente' ? (
            <span className="text-[9px] font-bold text-slate-500">AUS</span>
          ) : surfaces.oclusal === 'caries' || surfaces.mesial === 'caries' || surfaces.distal === 'caries' ? (
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
          ) : surfaces.oclusal === 'obturacion' ? (
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
          ) : null}
        </div>
      </div>
    );
  };

  const activeTooth = activeToothId ? odontogram[activeToothId] : null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
      {/* Header bar with controls */}
      <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/80">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-teal-500"></div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {t.odontogram.title}
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">{t.odontogram.subtitle}</span>
        </div>

        {readOnly && (
          <span className="text-xs font-medium text-slate-500 dark:text-slate-300 bg-slate-200/60 dark:bg-slate-800 px-2 py-0.5 rounded">
            {t.odontogram.readOnlyBadge}
          </span>
        )}
      </div>

      {/* Tool Palette (when editable) */}
      {!readOnly && onChange && (
        <div className="px-5 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">{t.odontogram.toolPaletteLabel}</span>
          {(['caries', 'obturacion', 'corona', 'endodoncia', 'ausente', 'implante', 'sellador', 'sano'] as ToothCondition[]).map(
            (cond) => {
              const meta = CONDITION_STYLES[cond];
              const condName = (t.domain.conditions[cond] || cond).split(' / ')[0];
              const isActive = selectedTool === cond;
              return (
                <button
                  key={cond}
                  type="button"
                  aria-pressed={isActive}
                  data-voice-label={`${t.odontogram.toolVoicePrefix} ${condName}${isActive ? `, ${t.odontogram.selectedVoiceSuffix}` : ''}`}
                  onClick={() => setSelectedTool(cond)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md font-medium transition-all ${
                    isActive
                      ? 'bg-slate-900 dark:bg-teal-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/10 dark:border-white/20 shrink-0"
                    style={{ backgroundColor: meta.bg }}
                  ></span>
                  <span>{condName}</span>
                </button>
              );
            }
          )}
        </div>
      )}

      {/* Dental Arch Graphic Display */}
      <div className="p-4 sm:p-6 overflow-x-auto">
        <div className="min-w-[700px] flex flex-col gap-4">
          {/* Upper Jaw (Maxilar Superior) */}
          <div className="bg-slate-50/60 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
            <div className="flex justify-between items-center text-xs font-medium text-slate-500 dark:text-slate-400 mb-2 px-2">
              <span>{t.odontogram.q1Label}</span>
              <span className="font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider text-[11px]">{t.odontogram.upperArchLabel}</span>
              <span>{t.odontogram.q2Label}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Q1: 18 -> 11 */}
              <div className="flex justify-end gap-1">
                {quad1.map((id) => renderToothSVG(id, true))}
              </div>

              {/* Midline separator */}
              <div className="flex justify-start gap-1 pl-2 border-l-2 border-dashed border-teal-300 dark:border-teal-700">
                {/* Q2: 21 -> 28 */}
                {quad2.map((id) => renderToothSVG(id, true))}
              </div>
            </div>
          </div>

          {/* Lower Jaw (Mandíbula Inferior) */}
          <div className="bg-slate-50/60 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
            <div className="grid grid-cols-2 gap-4">
              {/* Q4: 48 -> 41 */}
              <div className="flex justify-end gap-1">
                {quad4.map((id) => renderToothSVG(id, false))}
              </div>

              {/* Midline separator */}
              <div className="flex justify-start gap-1 pl-2 border-l-2 border-dashed border-teal-300 dark:border-teal-700">
                {/* Q3: 31 -> 38 */}
                {quad3.map((id) => renderToothSVG(id, false))}
              </div>
            </div>

            <div className="flex justify-between items-center text-xs font-medium text-slate-500 dark:text-slate-400 mt-2 px-2">
              <span>{t.odontogram.q4Label}</span>
              <span className="font-semibold text-teal-700 dark:text-teal-400 uppercase tracking-wider text-[11px]">{t.odontogram.lowerArchLabel}</span>
              <span>{t.odontogram.q3Label}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Tooth Detail / Quick Editor */}
      {activeToothId && (
        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center font-mono font-bold text-base shrink-0 shadow-xs">
              {activeToothId}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {t.common.toothPiece} {activeToothId}
                </h4>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  · {activeToothId >= 11 && activeToothId <= 18 ? t.odontogram.q1Name :
                     activeToothId >= 21 && activeToothId <= 28 ? t.odontogram.q2Name :
                     activeToothId >= 31 && activeToothId <= 38 ? t.odontogram.q3Name : t.odontogram.q4Name}
                </span>
                {activeTooth?.generalCondition && activeTooth.generalCondition !== 'sano' && (
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: CONDITION_STYLES[activeTooth.generalCondition].bg }}
                  >
                    {t.domain.conditions[activeTooth.generalCondition] || activeTooth.generalCondition}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.odontogram.surfacesWithFindings}{' '}
                {activeTooth?.surfaces &&
                Object.entries(activeTooth.surfaces).some(([_, val]) => val && val !== 'sano') ? (
                  Object.entries(activeTooth.surfaces)
                    .filter(([_, val]) => val && val !== 'sano')
                    .map(([surf, val]) => `${surf.toUpperCase()} (${t.domain.conditions[val as ToothCondition] || val})`)
                    .join(', ')
                ) : (
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">{t.odontogram.allSurfacesHealthy}</span>
                )}
              </div>
            </div>
          </div>

          {!readOnly && onChange && (
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <button
                type="button"
                onClick={() => handleWholeToothAction(activeToothId, 'ausente')}
                className="px-2.5 py-1.5 text-xs font-medium rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
              >
                {t.odontogram.markAbsentBtn}
              </button>
              <button
                type="button"
                onClick={() => handleWholeToothAction(activeToothId, 'implante')}
                className="px-2.5 py-1.5 text-xs font-medium rounded border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300"
              >
                {t.odontogram.implantBtn}
              </button>
              <button
                type="button"
                onClick={() => handleWholeToothAction(activeToothId, 'endodoncia')}
                className="px-2.5 py-1.5 text-xs font-medium rounded border border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/60 hover:bg-orange-100 dark:hover:bg-orange-900/60 text-orange-800 dark:text-orange-300"
              >
                {t.odontogram.endoBtn}
              </button>
              <button
                type="button"
                onClick={() => handleWholeToothAction(activeToothId, 'sano')}
                className="px-2.5 py-1.5 text-xs font-medium rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
              >
                {t.odontogram.clearHealthyBtn}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Clinical Notes for selected tooth */}
      {activeToothId && !readOnly && onChange && (
        <div className="px-5 py-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
          <label
            htmlFor={`tooth-note-${activeToothId}`}
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
          >
            {t.odontogram.noteLabel(activeToothId)}
          </label>
          <input
            id={`tooth-note-${activeToothId}`}
            type="text"
            value={activeTooth?.notes || ''}
            onChange={(e) => handleToothNotesChange(activeToothId, e.target.value)}
            placeholder={t.odontogram.notePlaceholder}
            className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
          />
        </div>
      )}

      {/* Legend */}
      <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="font-semibold text-slate-700 dark:text-slate-200">{t.odontogram.legendTitle}</span>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-red-500"></span>
          <span>{t.odontogram.legendCaries}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-blue-500"></span>
          <span>{t.odontogram.legendFilling}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-yellow-500"></span>
          <span>{t.odontogram.legendCrown}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-orange-500"></span>
          <span>{t.odontogram.legendEndo}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-emerald-500"></span>
          <span>{t.odontogram.legendImplant}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-slate-400"></span>
          <span>{t.odontogram.legendAbsent}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-purple-500"></span>
          <span>{t.odontogram.legendSealant}</span>
        </div>
      </div>
    </div>
  );
};
