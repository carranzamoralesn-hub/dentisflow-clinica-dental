import React, { useState } from 'react';
import { X, CreditCard, CheckCircle2, Printer, ShieldCheck } from 'lucide-react';
import { Invoice, Patient } from '../../types/dental';
import { useLanguage } from '../../i18n/LanguageContext';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  onProcessPayment?: (invoice: Invoice) => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  patient,
  onProcessPayment,
}) => {
  const { t } = useLanguage();
  const [paymentMethod, setPaymentMethod] = useState<'Tarjeta' | 'Efectivo' | 'Transferencia' | 'Aseguradora'>('Tarjeta');
  const [insuranceCoverage, setInsuranceCoverage] = useState<number>(patient.insuranceProvider ? 30 : 0);
  const [paymentDone, setPaymentDone] = useState(false);

  if (!isOpen) return null;

  const pendingItems =
    patient.treatmentPlan.length > 0
      ? patient.treatmentPlan.slice(0, 3).map((tp) => ({
          description: tp.toothId ? `${tp.procedureName} (${t.common.toothPiece} ${tp.toothId})` : tp.procedureName,
          quantity: 1,
          unitPrice: tp.cost > 0 ? tp.cost : 25,
          total: tp.cost > 0 ? tp.cost : 25,
        }))
      : [
          {
            description: t.modals.defaultConsultItem,
            quantity: 1,
            unitPrice: 25,
            total: 25,
          },
        ];

  const totalAmount = pendingItems.reduce((acc, item) => acc + item.total, 0);
  const insuranceDiscount = (totalAmount * insuranceCoverage) / 100;
  const finalAmountToPay = Math.max(0, totalAmount - insuranceDiscount);

  const handleRegisterPayment = () => {
    const newInvoice: Invoice = {
      id: `FAC-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString().split('T')[0],
      items: pendingItems,
      totalAmount,
      paidAmount: finalAmountToPay,
      paymentMethod,
      status: 'Pagada',
    };

    if (onProcessPayment) {
      onProcessPayment(newInvoice);
    }
    setPaymentDone(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h3 id="invoice-modal-title" className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {t.modals.invoiceTitle}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {patient.fullName} · {patient.recordNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modals.closeInvoiceAria}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Invoice Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                {t.modals.fiscalReceipt}
              </div>
              <div className="font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {t.modals.holderLabel}: {patient.fullName}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.modals.coverageLabel}</div>
              <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1 justify-end">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>{patient.insuranceProvider || t.common.particular}</span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase text-slate-500 dark:text-slate-400">
                  <th className="py-2">{t.modals.colConcept}</th>
                  <th className="py-2 text-center">{t.modals.colQty}</th>
                  <th className="py-2 text-right">{t.modals.colPrice}</th>
                  <th className="py-2 text-right">{t.modals.colTotal}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingItems.map((item, idx) => (
                  <tr key={idx} className="text-slate-700 dark:text-slate-200">
                    <td className="py-2.5 font-medium">{item.description}</td>
                    <td className="py-2.5 text-center font-mono">{item.quantity}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums">{item.unitPrice.toFixed(2)} €</td>
                    <td className="py-2.5 text-right font-mono tabular-nums font-semibold">{item.total.toFixed(2)} €</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-1.5">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>{t.modals.subtotalLabel}</span>
              <span className="font-mono tabular-nums">{totalAmount.toFixed(2)} €</span>
            </div>
            {insuranceDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                <span>{t.modals.insuranceDiscountLabel(insuranceCoverage)}</span>
                <span className="font-mono tabular-nums">- {insuranceDiscount.toFixed(2)} €</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-slate-100 pt-1 border-t border-slate-100 dark:border-slate-800">
              <span>{t.modals.totalToPayLabel}</span>
              <span className="font-mono tabular-nums text-teal-700 dark:text-teal-400">
                {finalAmountToPay.toFixed(2)} €
              </span>
            </div>
          </div>

          {!paymentDone ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.modals.paymentMethodLabel}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['Tarjeta', 'Efectivo', 'Transferencia', 'Aseguradora'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {t.domain.paymentMethods[method] || method}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-slate-600 dark:text-slate-300 font-semibold mb-1.5">
                  {t.modals.copayLabel}
                </span>
                <select
                  value={insuranceCoverage}
                  onChange={(e) => setInsuranceCoverage(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-teal-500 outline-none"
                >
                  <option value={0}>{t.modals.cov0}</option>
                  <option value={30}>{t.modals.cov30}</option>
                  <option value={100}>{t.modals.cov100}</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3 text-emerald-900 dark:text-emerald-200 font-semibold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t.modals.paymentSuccess}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.common.print}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
            >
              {t.common.close}
            </button>

            {!paymentDone && (
              <button
                type="button"
                onClick={handleRegisterPayment}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-teal-600 hover:bg-teal-700 text-white shadow-xs cursor-pointer"
              >
                {t.modals.registerPaymentBtn(finalAmountToPay.toFixed(2))}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
