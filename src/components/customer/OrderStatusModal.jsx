import React from 'react';
import {
  X,
  Receipt,
  BellRing,
  Star,
  Sparkles,
  Check,
  Clock,
  XCircle,
  Banknote,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ORDER_STATUS_META, PAYMENT_METHODS } from '../../data/initialData';
import { formatDateTimeWIB, formatRupiah } from '../../utils/format';
import StatusBadge from '../common/StatusBadge';
import { useEscapeKey } from '../../utils/useEscapeKey';

const STEPS = [
  { key: 'paid', label: 'Dibayar' },
  { key: 'processing', label: 'Diproses' },
  { key: 'ready', label: 'Siap' },
  { key: 'completed', label: 'Selesai' },
];

function getStepIndex(order) {
  if (!order) return 0;
  if (order.status === 'unpaid') return -1;
  if (order.status === 'pending') return 0;
  if (order.status === 'processing') return 1;
  if (order.status === 'ready') return 2;
  if (order.status === 'completed') return 3;
  return -1;
}

export function LiveInvoiceCard({ order, onOpenDetail, onOpenReceipt }) {
  const { currentlyServingOrder, orders } = useStore();
  if (!order) return null;

  const payMethod = PAYMENT_METHODS.find((m) => m.id === order.paymentMethod);
  const aheadCount = orders.filter(
    (o) =>
      (o.status === 'pending' || o.status === 'processing') &&
      o.queueNumber < order.queueNumber
  ).length;
  const estMinutes = Math.max(2, aheadCount * 4 + 3);

  return (
    <div
      className="bg-white rounded-[24px] p-4 border border-[#E4E4E7] shadow-[0_12px_40px_rgba(0,0,0,0.10)] space-y-3"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#6B6B70]">Invoice Aktif</p>
          <p className="text-xl font-extrabold text-[#0A0A0A] tabular-nums leading-tight">
            #{order.queueNumber}
          </p>
        </div>
        <StatusBadge status={order.status} size="sm" />
      </div>

      <p className="text-[11px] text-[#6B6B70] tabular-nums">
        {formatDateTimeWIB(order.createdAt)} · Meja {order.tableNumber}
      </p>

      {order.status !== 'completed' && order.status !== 'cancelled' && (
        <div className="px-3 py-2 rounded-2xl bg-[#F4F4F5] flex items-center justify-between text-xs">
          <span className="text-[#6B6B70]">
            Sedang dilayani:{' '}
            <strong className="text-[#0A0A0A] tabular-nums">
              {currentlyServingOrder ? `#${currentlyServingOrder.queueNumber}` : '—'}
            </strong>
          </span>
          <span className="font-semibold text-[#0A0A0A] tabular-nums">
            {order.status === 'ready' ? 'Siap diambil' : `± ${estMinutes} mnt`}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between pt-1 border-t border-[#E4E4E7]">
        <div>
          <p className="text-[11px] text-[#6B6B70]">
            {payMethod?.name || order.paymentMethod} · {order.items.reduce((s, i) => s + i.qty, 0)} item
          </p>
          <p className="text-base font-extrabold text-[#0A0A0A] tabular-nums">
            {formatRupiah(order.total)}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenReceipt}
            aria-label="Lihat struk pesanan"
            className="w-10 h-10 rounded-full border border-[#E4E4E7] flex items-center justify-center text-[#0A0A0A] hover:bg-[#F4F4F5] transition cursor-pointer"
          >
            <Receipt className="w-4 h-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={onOpenDetail}
            className="px-3.5 min-h-[40px] rounded-full bg-[#0A0A0A] text-white text-xs font-semibold hover:bg-black/85 transition cursor-pointer"
          >
            Pantau
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OrderStatusModal({ order, onClose, onOpenReceipt }) {
  useEscapeKey(onClose, Boolean(order));
  const {
    currentlyServingOrder,
    orders,
    updateOrderStatus,
    submitOrderRating,
    showToast,
  } = useStore();

  if (!order) return null;

  const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
  const payMethod = PAYMENT_METHODS.find((m) => m.id === order.paymentMethod);
  const stepIdx = getStepIndex(order);

  const aheadCount = orders.filter(
    (o) =>
      (o.status === 'pending' || o.status === 'processing') &&
      o.queueNumber < order.queueNumber
  ).length;
  const estMinutes = Math.max(2, aheadCount * 4 + 3);
  const canCancel = order.status === 'unpaid' || order.status === 'pending';

  const handleCallCashier = () => {
    showToast(
      `Panggilan untuk Meja ${order.tableNumber} (#${order.queueNumber}) telah dikirim ke kasir.`,
      'info'
    );
  };

  const handleCancelOrder = () => {
    updateOrderStatus(order.id, 'cancelled');
    showToast(`Pesanan #${order.queueNumber} dibatalkan.`, 'info');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-status-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-[2px] md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-lg bg-white rounded-t-[24px] md:rounded-[24px] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.18)] max-h-[92dvh] flex flex-col animate-sheet-up md:animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h2
                id="order-status-title"
                className="text-xl font-extrabold text-[#0A0A0A] tabular-nums"
              >
                Invoice #{order.queueNumber}
              </h2>
              <StatusBadge status={order.status} size="sm" />
            </div>
            <p className="mt-0.5 text-xs text-[#6B6B70] tabular-nums">
              {formatDateTimeWIB(order.createdAt)} · Meja {order.tableNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup status pesanan"
            className="w-11 h-11 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#0A0A0A] hover:bg-[#EDEDEE] transition cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5" aria-live="polite">
          {/* Queue Ticker */}
          <div className="p-4 rounded-[20px] bg-[#F4F4F5] border border-[#E4E4E7] space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[#6B6B70]">Antrean Anda</p>
                <p className="text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                  #{order.queueNumber}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#6B6B70]">Sedang Dilayani</p>
                <p className="text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                  {currentlyServingOrder ? `#${currentlyServingOrder.queueNumber}` : '—'}
                </p>
              </div>
            </div>

            {order.status === 'unpaid' ? (
              <div className="p-3 rounded-2xl bg-white border border-[#E4E4E7] flex items-center gap-2.5 text-xs text-[#0A0A0A]">
                <Banknote className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span>
                  Silakan selesaikan pembayaran di meja kasir agar pesananmu langsung masuk dapur.
                </span>
              </div>
            ) : order.status === 'cancelled' ? (
              <div className="p-3 rounded-2xl bg-[#FEE2E2] border border-[#FECACA] flex items-center gap-2.5 text-xs text-[#991B1B]">
                <XCircle className="w-4 h-4 shrink-0" />
                <span>Pesanan ini telah dibatalkan.</span>
              </div>
            ) : (
              <>
                {/* 4-step Progress */}
                <div className="pt-1">
                  <div className="grid grid-cols-4 gap-1">
                    {STEPS.map((st, idx) => {
                      const done = stepIdx >= idx;
                      const current = stepIdx === idx;
                      return (
                        <div key={st.key} className="flex flex-col items-center text-center">
                          <div className="w-full flex items-center">
                            <div
                              className={`h-1 flex-1 rounded-full ${
                                idx === 0
                                  ? 'bg-transparent'
                                  : done
                                  ? 'bg-[#0A0A0A]'
                                  : 'bg-[#D4D4D8]'
                              }`}
                            />
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold transition ${
                                done
                                  ? 'bg-[#0A0A0A] text-white'
                                  : 'bg-white border-2 border-[#D4D4D8] text-[#6B6B70]'
                              } ${current ? 'ring-4 ring-black/10' : ''}`}
                            >
                              {done ? <Check className="w-3.5 h-3.5" strokeWidth={2.5} /> : idx + 1}
                            </div>
                            <div
                              className={`h-1 flex-1 rounded-full ${
                                idx === STEPS.length - 1
                                  ? 'bg-transparent'
                                  : stepIdx > idx
                                  ? 'bg-[#0A0A0A]'
                                  : 'bg-[#D4D4D8]'
                              }`}
                            />
                          </div>
                          <span
                            className={`mt-1.5 text-[11px] font-semibold ${
                              done ? 'text-[#0A0A0A]' : 'text-[#6B6B70]'
                            }`}
                          >
                            {st.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E4E4E7]">
                  <span className="text-[#6B6B70]">{meta.description}</span>
                  {order.status !== 'completed' && order.status !== 'ready' && (
                    <span className="inline-flex items-center gap-1 font-bold text-[#0A0A0A] tabular-nums shrink-0 ml-2">
                      <Clock className="w-3.5 h-3.5" />
                      ± {estMinutes} mnt
                    </span>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Items list */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-[#0A0A0A]">
              Item Pesanan ({order.items.reduce((s, i) => s + i.qty, 0)})
            </h3>
            <div className="divide-y divide-[#E4E4E7] rounded-[20px] border border-[#E4E4E7] bg-white px-4">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-11 h-11 rounded-full object-cover bg-[#EDEDEE] border border-[#E4E4E7] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0A0A0A] truncate">
                      {item.qty}× {item.name}
                    </p>
                    {item.optionsText && (
                      <p className="text-xs text-[#6B6B70] truncate">{item.optionsText}</p>
                    )}
                    {item.note && (
                      <p className="text-[11px] text-[#92400E] mt-0.5">Catatan: {item.note}</p>
                    )}
                  </div>
                  <span className="text-sm font-bold text-[#0A0A0A] tabular-nums shrink-0">
                    {formatRupiah(item.unitPrice * item.qty)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment & Points */}
          <div className="flex items-center justify-between p-4 rounded-[20px] border border-[#E4E4E7]">
            <div>
              <p className="text-xs text-[#6B6B70]">Total · {payMethod?.name || order.paymentMethod}</p>
              <p className="text-lg font-extrabold text-[#0A0A0A] tabular-nums">
                {formatRupiah(order.total)}
              </p>
            </div>
            {order.earnedPoints > 0 && order.status !== 'cancelled' && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>+{order.earnedPoints} poin</span>
              </div>
            )}
          </div>

          {/* Rating when completed */}
          {order.status === 'completed' && (
            <div className="p-4 rounded-[20px] bg-[#F4F4F5] border border-[#E4E4E7] text-center space-y-2">
              <p className="text-sm font-bold text-[#0A0A0A]">
                {order.rating ? 'Penilaian Anda untuk pesanan ini' : 'Bagaimana pengalamanmu?'}
              </p>
              <div className="flex items-center justify-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = (order.rating || 0) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => submitOrderRating(order.id, star)}
                      aria-label={`Beri bintang ${star}`}
                      className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-white transition cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          active ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#A1A1AA]'
                        }`}
                        strokeWidth={1.75}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-[#E4E4E7] bg-white flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenReceipt}
            className="flex-1 min-h-[46px] px-4 rounded-full bg-[#0A0A0A] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-black/85 transition cursor-pointer"
          >
            <Receipt className="w-4 h-4" />
            <span>Lihat Struk</span>
          </button>
          <button
            type="button"
            onClick={handleCallCashier}
            className="flex-1 min-h-[46px] px-4 rounded-full bg-white border border-[#E4E4E7] text-[#0A0A0A] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#F4F4F5] transition cursor-pointer"
          >
            <BellRing className="w-4 h-4" />
            <span>Hubungi Kasir</span>
          </button>
          {canCancel && (
            <button
              type="button"
              onClick={handleCancelOrder}
              className="w-full sm:w-auto min-h-[46px] px-4 rounded-full text-[#EF4444] hover:bg-[#FEE2E2] text-xs font-semibold transition cursor-pointer"
            >
              Batalkan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
