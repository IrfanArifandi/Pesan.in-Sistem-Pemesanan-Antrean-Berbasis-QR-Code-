import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Volume2,
  VolumeX,
  Banknote,
  Printer,
  CheckCircle2,
  XCircle,
  Flame,
  ChefHat,
  Clock,
  AlertTriangle,
  ShoppingBag,
  Utensils,
  Users,
} from 'lucide-react';
import { useStore, playNotificationChime } from '../../context/StoreContext';
import { PAYMENT_METHODS } from '../../data/initialData';
import { formatRupiah, formatTimeOnly, getElapsedMinutes } from '../../utils/format';
import StatusBadge from '../common/StatusBadge';
import PrintableReceiptModal from '../common/PrintableReceiptModal';

const CASHIER_FILTERS = [
  { id: 'all_active', label: 'Semua Aktif' },
  { id: 'unpaid', label: 'Menunggu Bayar' },
  { id: 'pending', label: 'Baru (Pending)' },
  { id: 'processing', label: 'Diproses' },
  { id: 'ready', label: 'Siap' },
  { id: 'completed', label: 'Selesai' },
];

export default function CashierView() {
  const {
    venue,
    orders,
    soundEnabled,
    setSoundEnabled,
    confirmOrderPayment,
    updateOrderStatus,
    toggleOrderPriority,
    showToast,
  } = useStore();

  const [filter, setFilter] = useState('all_active');
  const [orderTypeFilter, setOrderTypeFilter] = useState('all'); // 'all' | 'dine-in' | 'takeaway'
  const [search, setSearch] = useState('');
  const [receiptOrderId, setReceiptOrderId] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(id);
  }, []);

  const counts = useMemo(() => {
    return {
      all_active: orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled').length,
      unpaid: orders.filter((o) => o.status === 'unpaid').length,
      pending: orders.filter((o) => o.status === 'pending').length,
      processing: orders.filter((o) => o.status === 'processing').length,
      ready: orders.filter((o) => o.status === 'ready').length,
      completed: orders.filter((o) => o.status === 'completed').length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .filter((ord) => {
        if (filter === 'all_active') {
          if (ord.status === 'completed' || ord.status === 'cancelled') return false;
        } else if (ord.status !== filter) {
          return false;
        }
        if (orderTypeFilter !== 'all') {
          const type = ord.orderType || 'dine-in';
          if (type !== orderTypeFilter) return false;
        }
        if (q) {
          const hay = `#${ord.queueNumber} meja ${ord.tableNumber} ${ord.customerName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.isPriority !== b.isPriority) return a.isPriority ? -1 : 1;
        return b.createdAt - a.createdAt;
      });
  }, [orders, filter, orderTypeFilter, search]);

  const receiptOrder = useMemo(
    () => orders.find((o) => o.id === receiptOrderId) || null,
    [orders, receiptOrderId]
  );

  const activePaidRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.paymentStatus === 'paid' && o.status !== 'cancelled')
        .reduce((s, o) => s + o.total, 0),
    [orders]
  );

  const takeawayCount = useMemo(
    () => orders.filter((o) => o.orderType === 'takeaway' && o.status !== 'cancelled').length,
    [orders]
  );

  const dineInCount = useMemo(
    () => orders.filter((o) => (o.orderType || 'dine-in') === 'dine-in' && o.status !== 'cancelled').length,
    [orders]
  );

  const kitchenBtnLabel =
    venue.id === 'coffee-shop'
      ? 'Teruskan ke Bar'
      : venue.id === 'restoran'
      ? 'Kirim ke Dapur'
      : 'Teruskan ke Bar/Kitchen';

  return (
    <div
      className="min-h-[calc(100dvh-56px)] text-[#0A0A0A]"
      style={{ backgroundColor: venue.pageBg }}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-5 space-y-5">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A0A0A]">
              {venue.terminology.cashierTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#52525B]">
              {venue.terminology.cashierSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B6B70] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari #antrean / meja / nama..."
                className="min-h-[44px] w-56 sm:w-64 pl-10 pr-4 rounded-full bg-white border border-[#E4E4E7] text-xs sm:text-sm text-[#0A0A0A] placeholder:text-[#6B6B70]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playNotificationChime();
              }}
              aria-pressed={soundEnabled}
              className={`min-h-[44px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                soundEnabled
                  ? 'text-white border-transparent'
                  : 'bg-white text-[#6B6B70] border-[#E4E4E7]'
              }`}
              style={soundEnabled ? { backgroundColor: venue.accent } : undefined}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{soundEnabled ? 'Bunyi Aktif' : 'Bisukan'}</span>
            </button>
          </div>
        </header>

        {/* Venue-specific compact operational summary strip */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="px-3.5 py-2 rounded-full bg-white border border-[#E4E4E7] font-semibold text-[#0A0A0A] tabular-nums">
            Omzet Lunas: <strong>{formatRupiah(activePaidRevenue)}</strong>
          </span>
          <span className="px-3.5 py-2 rounded-full bg-white border border-[#E4E4E7] font-semibold text-[#0A0A0A] tabular-nums">
            Dine-In: <strong>{dineInCount}</strong> · Takeaway: <strong>{takeawayCount}</strong>
          </span>
          {venue.id === 'restoran' && (
            <span
              className="px-3.5 py-2 rounded-full border font-semibold tabular-nums"
              style={{
                backgroundColor: venue.accentSoft,
                borderColor: venue.accentSoftBorder,
                color: venue.accentSoftText,
              }}
            >
              Total Tamu Aktif:{' '}
              {orders
                .filter((o) => o.status !== 'completed' && o.status !== 'cancelled')
                .reduce((s, o) => s + (o.pax || 1), 0)}{' '}
              pax
            </span>
          )}
          {venue.id === 'coffee-shop' && (
            <span
              className="px-3.5 py-2 rounded-full border font-semibold tabular-nums"
              style={{
                backgroundColor: venue.accentSoft,
                borderColor: venue.accentSoftBorder,
                color: venue.accentSoftText,
              }}
            >
              Target Barista: ≤ {venue.terminology.slaWarnMin} mnt / gelas
            </span>
          )}
        </div>

        {/* Status & Order Type Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CASHIER_FILTERS.map((f) => {
              const active = filter === f.id;
              const count = counts[f.id] || 0;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-4 min-h-[44px] rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap inline-flex items-center gap-2 transition cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'bg-white border border-[#E4E4E7] text-[#6B6B70] hover:text-[#0A0A0A]'
                  }`}
                  style={active ? { backgroundColor: venue.accent } : undefined}
                >
                  <span>{f.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                      active ? 'bg-white/25 text-white' : 'bg-[#F4F4F5] text-[#0A0A0A]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {venue.terminology.supportsOrderType && (
            <div className="inline-flex bg-white p-1 rounded-full border border-[#E4E4E7] shrink-0">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'dine-in', label: 'Dine-In' },
                { id: 'takeaway', label: 'Takeaway' },
              ].map((ot) => {
                const active = orderTypeFilter === ot.id;
                return (
                  <button
                    key={ot.id}
                    type="button"
                    onClick={() => setOrderTypeFilter(ot.id)}
                    className={`px-3 min-h-[36px] rounded-full text-xs font-semibold transition cursor-pointer ${
                      active ? 'bg-[#0A0A0A] text-white' : 'text-[#6B6B70] hover:text-[#0A0A0A]'
                    }`}
                  >
                    {ot.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Orders Grid */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-[24px] border border-[#E4E4E7] py-16 text-center space-y-2">
            <p className="text-base font-bold text-[#0A0A0A]">Tidak ada pesanan pada filter ini</p>
            <p className="text-xs text-[#6B6B70]">
              Pesanan baru dari QR {venue.label} akan muncul otomatis di sini secara real-time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredOrders.map((ord) => {
              const elapsed = getElapsedMinutes(ord.createdAt, now);
              const payMethod = PAYMENT_METHODS.find((m) => m.id === ord.paymentMethod);
              const isTakeaway = ord.orderType === 'takeaway';

              return (
                <article
                  key={ord.id}
                  className={`bg-white rounded-[24px] p-5 border flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.05)] ${
                    ord.status === 'unpaid'
                      ? 'border-[#F59E0B] bg-[#FFFBEB]/40'
                      : 'border-[#E4E4E7]'
                  }`}
                >
                  <div className="space-y-3.5">
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-2xl font-extrabold text-[#0A0A0A] tabular-nums leading-none">
                            #{ord.queueNumber}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-[#F4F4F5] text-xs font-bold text-[#0A0A0A] inline-flex items-center gap-1">
                            {isTakeaway ? (
                              <>
                                <ShoppingBag className="w-3 h-3" />
                                <span>Takeaway</span>
                              </>
                            ) : (
                              <>
                                <Utensils className="w-3 h-3" />
                                <span>Meja {ord.tableNumber}</span>
                              </>
                            )}
                          </span>
                          {venue.terminology.supportsPax && ord.pax && !isTakeaway && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F4F4F5] text-[#52525B] text-[11px] font-bold">
                              <Users className="w-3 h-3" />
                              {ord.pax} pax
                            </span>
                          )}
                          {ord.isPriority && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#991B1B] text-[10px] font-bold">
                              <Flame className="w-3 h-3" />
                              Prioritas
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#6B6B70] tabular-nums">
                          {ord.customerName} · {formatTimeOnly(ord.createdAt)} WIB ·{' '}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {elapsed} mnt lalu
                          </span>
                        </p>
                      </div>
                      <StatusBadge status={ord.status} size="sm" />
                    </div>

                    {/* Items list */}
                    <div className="divide-y divide-[#F4F4F5] border-y border-[#E4E4E7] py-1">
                      {ord.items.map((item) => (
                        <div key={item.id} className="py-2 text-xs">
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
                            <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-[11px] font-medium">
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              <span>{item.note}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Total & Payment method */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-[#6B6B70]">
                          {payMethod?.name || ord.paymentMethod} ·{' '}
                          <span
                            className={
                              ord.paymentStatus === 'paid'
                                ? 'text-[#16A34A] font-semibold'
                                : 'text-[#92400E] font-semibold'
                            }
                          >
                            {ord.paymentStatus === 'paid' ? 'Lunas' : 'Belum Dibayar'}
                          </span>
                          {ord.serviceCharge > 0 && ` · SC ${formatRupiah(ord.serviceCharge)}`}
                        </p>
                        <p className="text-lg font-extrabold text-[#0A0A0A] tabular-nums">
                          {formatRupiah(ord.total)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {(ord.status === 'pending' || ord.status === 'processing') && (
                          <button
                            type="button"
                            onClick={() => toggleOrderPriority(ord.id)}
                            title="Tandai Prioritas"
                            aria-pressed={ord.isPriority}
                            className={`w-10 h-10 rounded-full border flex items-center justify-center transition cursor-pointer ${
                              ord.isPriority
                                ? 'bg-[#FEE2E2] border-[#FECACA] text-[#EF4444]'
                                : 'bg-white border-[#E4E4E7] text-[#6B6B70] hover:text-[#0A0A0A]'
                            }`}
                          >
                            <Flame className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setReceiptOrderId(ord.id)}
                          title="Cetak Struk"
                          aria-label={`Cetak struk pesanan #${ord.queueNumber}`}
                          className="w-10 h-10 rounded-full bg-white border border-[#E4E4E7] flex items-center justify-center text-[#0A0A0A] hover:bg-[#F4F4F5] transition cursor-pointer"
                        >
                          <Printer className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Primary Action Row */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {ord.status === 'unpaid' && (
                      <>
                        <button
                          type="button"
                          onClick={() => confirmOrderPayment(ord.id)}
                          className="flex-1 min-h-[44px] px-4 rounded-full bg-[#16A34A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
                        >
                          <Banknote className="w-4 h-4" />
                          <span>Terima Tunai &amp; Teruskan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderStatus(ord.id, 'cancelled');
                            showToast(`Pesanan #${ord.queueNumber} dibatalkan`, 'info');
                          }}
                          aria-label="Batalkan pesanan"
                          className="w-11 h-11 rounded-full border border-[#FECACA] bg-[#FEE2E2] text-[#991B1B] flex items-center justify-center hover:brightness-95 transition cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    {ord.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderStatus(ord.id, 'processing');
                            showToast(`Pesanan #${ord.queueNumber} mulai diproses`, 'success');
                          }}
                          className="flex-1 min-h-[44px] px-4 rounded-full bg-[#3B82F6] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
                        >
                          <ChefHat className="w-4 h-4" />
                          <span>{kitchenBtnLabel}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateOrderStatus(ord.id, 'cancelled');
                            showToast(`Pesanan #${ord.queueNumber} dibatalkan`, 'info');
                          }}
                          aria-label="Batalkan pesanan"
                          className="w-11 h-11 rounded-full border border-[#FECACA] bg-[#FEE2E2] text-[#991B1B] flex items-center justify-center hover:brightness-95 transition cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    {ord.status === 'processing' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateOrderStatus(ord.id, 'ready');
                          showToast(`Pesanan #${ord.queueNumber} ditandai Siap`, 'success');
                        }}
                        className="flex-1 min-h-[44px] px-4 rounded-full bg-[#16A34A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Tandai Siap</span>
                      </button>
                    )}

                    {ord.status === 'ready' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateOrderStatus(ord.id, 'completed');
                          showToast(`Pesanan #${ord.queueNumber} selesai diserahkan`, 'success');
                        }}
                        className="flex-1 min-h-[44px] px-4 rounded-full bg-[#0A0A0A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-black/85 active:scale-[0.98] transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {venue.id === 'restoran' ? 'Diantar & Selesai' : 'Serahkan & Selesai'}
                        </span>
                      </button>
                    )}

                    {ord.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => setReceiptOrderId(ord.id)}
                        className="flex-1 min-h-[44px] px-4 rounded-full bg-[#F4F4F5] text-[#0A0A0A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#E4E4E7] transition cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Lihat / Cetak Struk</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {receiptOrder && (
        <PrintableReceiptModal
          order={receiptOrder}
          onClose={() => setReceiptOrderId(null)}
        />
      )}
    </div>
  );
}
