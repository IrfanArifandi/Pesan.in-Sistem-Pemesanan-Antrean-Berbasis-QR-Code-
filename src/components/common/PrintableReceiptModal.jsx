import React from 'react';
import { createPortal } from 'react-dom';
import { Printer, X, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PAYMENT_METHODS } from '../../data/initialData';
import { formatDateTimeWIB, formatRupiah } from '../../utils/format';
import StatusBadge from './StatusBadge';
import { useEscapeKey } from '../../utils/useEscapeKey';

function ReceiptContent({ order, store, isPrint = false }) {
  const payMethod = PAYMENT_METHODS.find((m) => m.id === order.paymentMethod);

  return (
    <div
      className={`bg-white border border-[#E4E4E7] ${
        isPrint
          ? 'w-full max-w-[340px] mx-auto p-5 rounded-2xl'
          : 'rounded-t-[20px] p-5 receipt-edge mb-4'
      }`}
    >
      <div className="text-center border-b border-dashed border-[#D4D4D8] pb-4 mb-4">
        <p className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight text-[#0A0A0A]">
          {store.name}
        </p>
        <p className="font-[family-name:var(--font-accent)] italic text-sm text-[#6B6B70]">
          {store.tagline}
        </p>
        <p className="mt-1 text-[11px] text-[#6B6B70]">{store.address}</p>
      </div>

      <div className="space-y-1.5 text-xs text-[#0A0A0A] border-b border-dashed border-[#D4D4D8] pb-3 mb-3">
        <div className="flex justify-between gap-2">
          <span className="text-[#6B6B70]">Antrean</span>
          <span className="font-bold tabular-nums">#{order.queueNumber}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#6B6B70]">Meja / Pemesan</span>
          <span className="font-semibold text-right">
            {order.orderType === 'takeaway' ? 'Takeaway' : `Meja ${order.tableNumber}`}
            {order.pax && order.orderType !== 'takeaway' ? ` (${order.pax} pax)` : ''} · {order.customerName}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#6B6B70]">Waktu</span>
          <span className="tabular-nums text-right">{formatDateTimeWIB(order.createdAt)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#6B6B70]">Kasir</span>
          <span>{store.cashierName || 'Kasir'}</span>
        </div>
        <div className="flex justify-between items-center gap-2 pt-1">
          <span className="text-[#6B6B70]">Status</span>
          <StatusBadge status={order.status} size="sm" />
        </div>
      </div>

      <div className="space-y-2.5 border-b border-dashed border-[#D4D4D8] pb-3 mb-3">
        {order.items.map((item) => (
          <div key={item.id} className="text-xs">
            <div className="flex justify-between gap-2 font-semibold text-[#0A0A0A]">
              <span>
                {item.qty}× {item.name}
              </span>
              <span className="tabular-nums shrink-0">
                {formatRupiah(item.unitPrice * item.qty)}
              </span>
            </div>
            {item.optionsText && (
              <p className="text-[11px] text-[#6B6B70] mt-0.5">{item.optionsText}</p>
            )}
            {item.note && (
              <p className="text-[11px] text-[#92400E] mt-0.5">Catatan: {item.note}</p>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between text-[#6B6B70]">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatRupiah(order.subtotal)}</span>
        </div>
        <div className="flex justify-between text-[#6B6B70]">
          <span>Pajak ({store.taxPercent || 0}%)</span>
          <span className="tabular-nums">{formatRupiah(order.tax)}</span>
        </div>
        {order.serviceCharge > 0 && (
          <div className="flex justify-between text-[#6B6B70]">
            <span>Service Charge ({store.serviceChargePercent || 5}%)</span>
            <span className="tabular-nums">{formatRupiah(order.serviceCharge)}</span>
          </div>
        )}
        {order.discount > 0 && (
          <div className="flex justify-between text-[#16A34A] font-medium">
            <span>Diskon {order.promoCode ? `(${order.promoCode})` : ''}</span>
            <span className="tabular-nums">-{formatRupiah(order.discount)}</span>
          </div>
        )}
        <div className="flex justify-between items-baseline pt-2 border-t border-[#E4E4E7] text-sm font-extrabold text-[#0A0A0A]">
          <span>Total</span>
          <span className="text-base tabular-nums">{formatRupiah(order.total)}</span>
        </div>
        <div className="flex justify-between items-center pt-1 text-[11px] text-[#6B6B70]">
          <span>Metode Pembayaran</span>
          <span className="font-semibold text-[#0A0A0A] inline-flex items-center gap-1">
            {order.paymentStatus === 'paid' && (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" strokeWidth={2} />
            )}
            {payMethod?.name || order.paymentMethod} (
            {order.paymentStatus === 'paid' ? 'Lunas' : 'Belum Bayar'})
          </span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-dashed border-[#D4D4D8] flex flex-col items-center gap-2 text-center text-[11px] text-[#6B6B70]">
        <p>
          Terima kasih telah memesan di {store.name}. Kamu memperoleh {order.earnedPoints || 0} poin loyalitas.
        </p>
        <img
          src="/images/pesanin-logo.png"
          alt="Pesan.in"
          className="h-6 w-auto object-contain opacity-90"
        />
      </div>
    </div>
  );
}

export default function PrintableReceiptModal({ order, onClose }) {
  useEscapeKey(onClose, Boolean(order));
  const { store } = useStore();
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <div
          className="w-full max-w-md bg-[#F4F4F5] rounded-[24px] p-4 sm:p-5 shadow-[0_12px_40px_rgba(0,0,0,0.18)] animate-modal-pop max-h-[90dvh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-3">
            <h2 id="receipt-modal-title" className="text-base font-bold text-[#0A0A0A]">
              Struk Pesanan #{order.queueNumber}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup struk"
              className="w-11 h-11 rounded-full bg-white border border-[#E4E4E7] flex items-center justify-center text-[#0A0A0A] hover:bg-[#EDEDEE] transition cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <ReceiptContent order={order} store={store} />

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 min-h-[48px] rounded-full bg-[#0A0A0A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-black/85 active:scale-[0.98] transition cursor-pointer"
            >
              <Printer className="w-4 h-4" strokeWidth={1.75} />
              <span>Cetak Struk</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 min-h-[48px] rounded-full bg-white border border-[#E4E4E7] text-sm font-semibold text-[#0A0A0A] hover:bg-[#EDEDEE] transition cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated full-flow print portal outside #root so it never clips or splits */}
      {createPortal(
        <div className="hidden print-only bg-white py-2">
          <ReceiptContent order={order} store={store} isPrint />
        </div>,
        document.body
      )}
    </>
  );
}
