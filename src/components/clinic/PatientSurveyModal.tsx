import React, { useState } from 'react';
import { X, Star, Heart, CheckCircle2 } from 'lucide-react';
import { SatisfactionSurvey, Patient } from '../../types/dental';
import { useLanguage } from '../../i18n/LanguageContext';

interface PatientSurveyModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  onSubmitSurvey: (survey: SatisfactionSurvey) => void;
}

export const PatientSurveyModal: React.FC<PatientSurveyModalProps> = ({
  isOpen,
  onClose,
  patient,
  onSubmitSurvey,
}) => {
  const { t } = useLanguage();
  const [ratingOverall, setRatingOverall] = useState(5);
  const [ratingDentist, setRatingDentist] = useState(5);
  const [ratingFacilities, setRatingFacilities] = useState(5);
  const [punctuality, setPunctuality] = useState<'Excelente' | 'Aceptable' | 'Con demora'>('Excelente');
  const [npsScore, setNpsScore] = useState(10);
  const [comments, setComments] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const survey: SatisfactionSurvey = {
      id: `srv-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      ratingOverall,
      ratingDentist,
      ratingFacilities,
      punctuality,
      comments: comments || 'Atención de primer nivel, personal muy amable.',
      npsScore,
    };

    onSubmitSurvey(survey);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/75 backdrop-blur-xs">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-teal-50/50 dark:bg-teal-950/30">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                {t.modals.surveyTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modals.surveySubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeSurveyAria}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-10 text-center space-y-3">
            <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">{t.modals.surveyThanksTitle}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.modals.surveyThanksDesc}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Overall experience */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                {t.modals.q1Label}
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={t.modals.starAria(t.modals.q1Label, star)}
                    aria-pressed={star <= ratingOverall}
                    onClick={() => setRatingOverall(star)}
                    className="p-2 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= ratingOverall ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Dentist care */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                {t.modals.q2Label}
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={t.modals.starAria(t.modals.q2Label, star)}
                    aria-pressed={star <= ratingDentist}
                    onClick={() => setRatingDentist(star)}
                    className="p-2 rounded-lg hover:bg-amber-50 dark:hover:bg-teal-950/40 transition-colors"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= ratingDentist ? 'fill-teal-500 text-teal-500' : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Punctuality */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                {t.modals.q3Label}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Excelente', 'Aceptable', 'Con demora'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={punctuality === opt}
                    onClick={() => setPunctuality(opt)}
                    className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
                      punctuality === opt
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {t.modals.punctualityOpts[opt]}
                  </button>
                ))}
              </div>
            </div>

            {/* NPS Scale 0 to 10 */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label
                  htmlFor="survey-nps-range"
                  className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
                >
                  {t.modals.q4Label}
                </label>
                <span className="text-xs font-bold font-mono text-teal-700 dark:text-teal-400">{npsScore} / 10</span>
              </div>
              <input
                id="survey-nps-range"
                type="range"
                min="0"
                max="10"
                value={npsScore}
                onChange={(e) => setNpsScore(Number(e.target.value))}
                className="w-full accent-teal-600 h-2 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                <span>{t.modals.npsLow}</span>
                <span>{t.modals.npsHigh}</span>
              </div>
            </div>

            {/* Comments */}
            <div>
              <label
                htmlFor="survey-comments-textarea"
                className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1"
              >
                {t.modals.commentsLabel}
              </label>
              <textarea
                id="survey-comments-textarea"
                rows={2}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder={t.modals.commentsPlaceholder}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-teal-500 outline-none"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t.modals.skipBtn}
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-bold rounded-lg bg-teal-600 hover:bg-teal-700 text-white shadow-xs transition-colors"
              >
                {t.modals.submitSurveyBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
