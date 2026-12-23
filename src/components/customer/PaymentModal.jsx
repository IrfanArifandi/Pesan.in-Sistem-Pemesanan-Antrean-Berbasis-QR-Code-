import React, { useEffect, useState } from 'react';
import {
  X,
  QrCode,
  Wallet,
  Banknote,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Loader2,
  Clock,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PAYMENT_METHODS } from '../../data/initialData';
import { formatCountdown, formatRupiah } from '../../utils/format';
import QRCodeCanvas from '../common/QRCodeCanvas';
import { useEscapeKey } from '../../utils/useEscapeKey';

export default function PaymentModal({ onClose, onOrderSuccess }) {
  useEscapeKey(onClose);
  const { store, session, calculateCartSummary, placeOrder } = useStore();
  const summary = calculateCartSummary();

  const [selectedMethod, setSelectedMethod] = useState('qris');
  const [step, setStep] = useState('select'); // 'select' | 'qris_wait' | 'ewallet_wait'
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentRef, setPaymentRef] = useState(() => `QRIS-${Date.now().toString(36).toUpperCase()}`);

  useEffect(() => {
    if (step !== 'qris_wait') return;
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, secondsLeft]);

  const activeMethodObj = PAYMENT_METHODS.find((m) => m.id === selectedMethod);

  const handleContinue = () => {
    if (isSubmitting || summary.totalItems === 0) return;
    if (selectedMethod === 'qris') {
      setSecondsLeft(600);
      setPaymentRef(`QRIS-${Date.now().toString(36).toUpperCase()}`);
      setStep('qris_wait');
      return;
    }
    if (selectedMethod === 'kasir') {
      setIsSubmitting(true);
      const res = placeOrder('kasir', false);
      setIsSubmitting(false);
      if (res?.order) {
        onOrderSuccess(res.order);
      }
      return;
    }
    // E-wallet instant flow
    setStep('ewallet_wait');
  };

  const handleConfirmPaid = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setTimeout(() => {
      const res = placeOrder(selectedMethod, true);
      setIsSubmitting(false);
      if (res?.order) {
        onOrderSuccess(res.order);
      }
    }, 450);
  };

  const handleRefreshQR = () => {
    setSecondsLeft(600);
    setPaymentRef(`QRIS-${Date.now().toString(36).toUpperCase()}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-[2px] md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-lg bg-white rounded-t-[24px] md:rounded-[24px] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.18)] max-h-[92dvh] flex flex-col animate-sheet-up md:animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E4E4E7] flex items-center justify-between shrink-0">
          <div>
            <h2 id="payment-modal-title" className="text-lg font-bold text-[#0A0A0A]">
              {step === 'select'
                ? 'Pilih Pembayaran'
                : step === 'qris_wait'
                ? 'Scan QRIS untuk Membayar'
                : `Bayar dengan ${activeMethodObj?.name}`}
            </h2>
            <p className="text-xs text-[#6B6B70]">
              Meja {session.tableNumber} · {summary.totalItems} item
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pembayaran"
            className="w-11 h-11 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#0A0A0A] hover:bg-[#EDEDEE] transition cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Total Summary */}
          <div className="p-4 rounded-[20px] bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#6B6B70] font-medium">Total Pembayaran</p>
              <p className="text-[28px] sm:text-[32px] font-extrabold text-[#0A0A0A] tabular-nums leading-tight">
                {formatRupiah(summary.total)}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-semibold">
                +{summary.earnedPoints} poin
              </span>
            </div>
          </div>

          {step === 'select' && (
            <div className="space-y-2.5">
              {PAYMENT_METHODS.map((method) => {
                const isSelected = selectedMethod === method.id;
                const Icon =
                  method.type === 'qr' ? QrCode : method.type === 'cash' ? Banknote : Wallet;

                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedMethod(method.id)}
                    className={`w-full min-h-[60px] p-3.5 rounded-[18px] border text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                        : 'bg-white text-[#0A0A0A] border-[#E4E4E7] hover:bg-[#F4F4F5]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white"
                        style={{
                          backgroundColor: isSelected ? 'rgba(255,255,255,0.16)' : method.accent,
                        }}
                      >
                        <Icon className="w-5 h-5" strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold leading-snug">{method.name}</p>
                        <p
                          className={`text-xs truncate ${
                            isSelected ? 'text-white/75' : 'text-[#6B6B70]'
                          }`}
                        >
                          {method.subtitle}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-white bg-white' : 'border-[#D4D4D8]'
                      }`}
                    >
                      {isSelected && <span className="w-2.5 h-2.5 rounded-full bg-[#0A0A0A]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 'qris_wait' && (
            <div className="flex flex-col items-center text-center space-y-4">
              {secondsLeft > 0 ? (
                <>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-semibold tabular-nums">
                    <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Berlaku {formatCountdown(secondsLeft)}</span>
                  </div>
                  <QRCodeCanvas
                    value={`00020101021226610016ID.PESANIN.QRIS0118${store.slug}.${paymentRef}520458125303360540${summary.total}5802ID5912${store.name}`}
                    size={196}
                    caption={`NMID ${store.slug.toUpperCase()} · Ref ${paymentRef}`}
                  />
                  <p className="text-xs text-[#6B6B70] max-w-xs">
                    Pindai kode QRIS di atas dengan GoPay, DANA, OVO, ShopeePay, atau aplikasi m-banking Anda.
                  </p>
                </>
              ) : (
                <div className="p-6 rounded-[20px] bg-[#FEE2E2] border border-[#FECACA] text-[#991B1B] w-full space-y-3">
                  <p className="text-sm font-bold">Kode QRIS Kedaluwarsa</p>
                  <p className="text-xs">
                    Batas waktu pembayaran 10 menit telah habis. Buat ulang kode QRIS untuk melanjutkan.
                  </p>
                  <button
                    type="button"
                    onClick={handleRefreshQR}
                    className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-full bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Buat Ulang Pembayaran</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {step === 'ewallet_wait' && (
            <div className="p-5 rounded-[20px] border border-[#E4E4E7] bg-[#F4F4F5] space-y-3 text-center">
              <div
                className="w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: activeMethodObj?.accent || '#118EEA' }}
              >
                <Wallet className="w-7 h-7" strokeWidth={1.75} />
              </div>
              <h3 className="text-base font-bold text-[#0A0A0A]">
                Konfirmasi Pembayaran {activeMethodObj?.name}
              </h3>
              <p className="text-xs text-[#6B6B70] max-w-xs mx-auto leading-relaxed">
                Otorisasi pembayaran sebesar{' '}
                <strong className="text-[#0A0A0A]">{formatRupiah(summary.total)}</strong> ke{' '}
                <strong className="text-[#0A0A0A]">{store.name}</strong>. Pesanan langsung diteruskan ke antrean dapur.
              </p>
              <div className="inline-flex items-center gap-1.5 text-[11px] text-[#16A34A] font-medium">
                <ShieldCheck className="w-4 h-4" />
                <span>Simulasi gateway aman · Konfirmasi instan</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-[#E4E4E7] bg-white flex items-center gap-2.5 shrink-0">
          {step !== 'select' && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setStep('select')}
              className="px-4 min-h-[48px] rounded-full border border-[#E4E4E7] text-sm font-semibold text-[#0A0A0A] hover:bg-[#F4F4F5] transition cursor-pointer"
            >
              Ganti
            </button>
          )}

          {step === 'select' ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleContinue}
              className="flex-1 min-h-[48px] px-6 rounded-full bg-[#0A0A0A] text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-black/85 active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {selectedMethod === 'kasir'
                  ? 'Buat Pesanan & Bayar di Kasir'
                  : `Bayar dengan ${activeMethodObj?.name}`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting || (step === 'qris_wait' && secondsLeft <= 0)}
              onClick={handleConfirmPaid}
              className="flex-1 min-h-[48px] px-6 rounded-full text-white text-sm font-bold inline-flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 transition cursor-pointer"
              style={{
                backgroundColor:
                  step === 'ewallet_wait' && activeMethodObj?.accent
                    ? activeMethodObj.accent
                    : '#16A34A',
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
                  <span>
                    {step === 'qris_wait'
                      ? 'Saya Sudah Bayar'
                      : `Konfirmasi Bayar ${formatRupiah(summary.total)}`}
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
