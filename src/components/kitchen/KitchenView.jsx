import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  AlertTriangle,
  Play,
  CheckCircle2,
  Flame,
  Volume2,
  VolumeX,
  ChefHat,
  Coffee,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { useStore, playNotificationChime } from '../../context/StoreContext';
import { getElapsedMinutes } from '../../utils/format';
import StatusBadge from '../common/StatusBadge';

const STATION_LABELS = {
  hot_kitchen: 'Dapur Panas',
  grill: 'Bakar / Grill',
  bar: 'Bar Minuman',
};

export default function KitchenView() {
  const {
    venue,
    stations,
    orders,
    soundEnabled,
    setSoundEnabled,
    updateOrderStatus,
    showToast,
  } = useStore();
  const [tab, setTab] = useState('active'); // 'active' | 'ready'
  const [stationFilter, setStationFilter] = useState('all');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  const warnMin = venue.terminology.slaWarnMin || 10;
  const dangerMin = venue.terminology.slaDangerMin || 15;

  const activeQueue = useMemo(() => {
    return orders
      .filter((o) => {
        if (o.status !== 'pending' && o.status !== 'processing') return false;
        if (venue.terminology.supportsStations && stationFilter !== 'all') {
          return o.items.some((i) => (i.station || 'hot_kitchen') === stationFilter);
        }
        return true;
      })
      .sort((a, b) => {
        if (a.isPriority !== b.isPriority) return a.isPriority ? -1 : 1;
        return a.createdAt - b.createdAt;
      });
  }, [orders, stationFilter, venue.terminology.supportsStations]);

  const readyQueue = useMemo(() => {
    return orders
      .filter((o) => o.status === 'ready')
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [orders]);

  const list = tab === 'active' ? activeQueue : readyQueue;
  const EmptyIcon = venue.id === 'coffee-shop' ? Coffee : ChefHat;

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
              {venue.terminology.kitchenTitle}
            </h1>
            <p className="text-xs sm:text-sm text-[#52525B]">
              {venue.terminology.kitchenSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex bg-white p-1 rounded-full border border-[#E4E4E7]">
              <button
                type="button"
                onClick={() => setTab('active')}
                className={`px-4 min-h-[40px] rounded-full text-xs sm:text-sm font-bold transition cursor-pointer ${
                  tab === 'active' ? 'text-white' : 'text-[#6B6B70]'
                }`}
                style={tab === 'active' ? { backgroundColor: venue.accent } : undefined}
              >
                Antrean ({activeQueue.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('ready')}
                className={`px-4 min-h-[40px] rounded-full text-xs sm:text-sm font-bold transition cursor-pointer ${
                  tab === 'ready' ? 'bg-[#16A34A] text-white' : 'text-[#6B6B70]'
                }`}
              >
                {venue.terminology.queueReadyLabel} ({readyQueue.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playNotificationChime();
              }}
              aria-label={soundEnabled ? 'Bisukan suara KDS' : 'Aktifkan suara KDS'}
              className={`w-11 h-11 rounded-full border flex items-center justify-center transition cursor-pointer ${
                soundEnabled
                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                  : 'bg-white text-[#6B6B70] border-[#E4E4E7]'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Station Filter (Restoran KDS only) */}
        {venue.terminology.supportsStations && stations.length > 0 && tab === 'active' && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {stations.map((st) => {
              const active = stationFilter === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStationFilter(st.id)}
                  className={`px-4 min-h-[40px] rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#0A0A0A] text-white'
                      : 'bg-white border border-[#E4E4E7] text-[#52525B] hover:text-[#0A0A0A]'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        )}

        {/* KDS Cards Grid */}
        {list.length === 0 ? (
          <div className="bg-white rounded-[24px] border border-[#E4E4E7] py-16 text-center space-y-2">
            <EmptyIcon className="w-10 h-10 mx-auto text-[#A1A1AA]" strokeWidth={1.5} />
            <p className="text-lg font-bold text-[#0A0A0A]">
              {tab === 'active' ? 'Semua pesanan sudah diproses!' : 'Belum ada pesanan siap'}
            </p>
            <p className="text-xs text-[#6B6B70]">
              Pesanan terbayar akan langsung masuk ke layar ini secara berurutan (FIFO).
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {list.map((ord) => {
              const elapsed = getElapsedMinutes(ord.createdAt, now);
              const isDangerTime = tab === 'active' && elapsed > dangerMin;
              const isWarnTime = tab === 'active' && !isDangerTime && elapsed > warnMin;

              const cardTone = isDangerTime
                ? 'bg-[#FEF2F2] border-[#EF4444]'
                : isWarnTime
                ? 'bg-[#FFFBEB] border-[#F59E0B]'
                : 'bg-white border-[#E4E4E7]';

              const timerTone = isDangerTime
                ? 'bg-[#EF4444] text-white'
                : isWarnTime
                ? 'bg-[#F59E0B] text-[#0A0A0A]'
                : 'bg-[#F4F4F5] text-[#0A0A0A]';

              const isTakeaway = ord.orderType === 'takeaway';
              const visibleItems =
                venue.terminology.supportsStations && stationFilter !== 'all' && tab === 'active'
                  ? ord.items.filter((i) => (i.station || 'hot_kitchen') === stationFilter)
                  : ord.items;

              return (
                <article
                  key={ord.id}
                  className={`rounded-[24px] p-5 border-2 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] ${cardTone}`}
                >
                  <div className="space-y-4">
                    {/* Ticket Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[28px] font-extrabold text-[#0A0A0A] tabular-nums leading-none">
                            #{ord.queueNumber}
                          </span>
                          <span className="px-3 py-1 rounded-full bg-[#0A0A0A] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5">
                            {isTakeaway ? (
                              <>
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>Takeaway</span>
                              </>
                            ) : (
                              <span>Meja {ord.tableNumber}</span>
                            )}
                          </span>
                          {ord.isPriority && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EF4444] text-white text-xs font-bold">
                              <Flame className="w-3.5 h-3.5" />
                              PRIORITAS
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-[#52525B] inline-flex items-center gap-2">
                          <span>Pemesan: {ord.customerName}</span>
                          {venue.terminology.supportsPax && ord.pax && !isTakeaway && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0A0A0A]">
                              <Users className="w-3.5 h-3.5" />
                              {ord.pax} pax
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-extrabold tabular-nums whitespace-nowrap ${timerTone}`}
                        >
                          <Clock className="w-4 h-4 shrink-0" strokeWidth={2.2} />
                          <span>{elapsed} mnt</span>
                        </span>
                        <StatusBadge status={ord.status} size="sm" />
                      </div>
                    </div>

                    {/* Large High-Contrast Items */}
                    <div className="space-y-3 border-t border-[#E4E4E7] pt-3">
                      {visibleItems.map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-2xl bg-white border border-[#E4E4E7] space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-baseline gap-2.5">
                              <span className="text-[22px] font-extrabold text-[#0A0A0A] tabular-nums leading-none">
                                {item.qty}×
                              </span>
                              <span className="text-[19px] font-bold text-[#0A0A0A] leading-tight">
                                {item.name}
                              </span>
                            </div>
                            {venue.terminology.supportsStations && item.station && (
                              <span className="px-2 py-0.5 rounded-full bg-[#F4F4F5] text-[#52525B] text-[10px] font-bold shrink-0">
                                {STATION_LABELS[item.station] || item.station}
                              </span>
                            )}
                          </div>
                          {item.optionsText && (
                            <p className="text-sm font-medium text-[#404045] pl-8">
                              {item.optionsText}
                            </p>
                          )}
                          {item.note && (
                            <div className="mt-2 p-2.5 rounded-xl bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] flex items-start gap-2 text-sm font-bold">
                              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2.2} />
                              <span>{item.note}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Single-Tap Action */}
                  <div className="pt-1">
                    {ord.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateOrderStatus(ord.id, 'processing');
                          showToast(`Mulai menyiapkan pesanan #${ord.queueNumber}`, 'info');
                        }}
                        className="w-full min-h-[54px] rounded-full bg-[#3B82F6] text-white text-base font-extrabold inline-flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
                      >
                        <Play className="w-5 h-5 fill-white" />
                        <span>
                          {venue.id === 'coffee-shop' ? 'Mulai Seduh' : venue.id === 'restoran' ? 'Mulai Masak' : 'Mulai Siapkan'}
                        </span>
                      </button>
                    )}

                    {ord.status === 'processing' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateOrderStatus(ord.id, 'ready');
                          showToast(`Pesanan #${ord.queueNumber} siap!`, 'success');
                        }}
                        className="w-full min-h-[54px] rounded-full bg-[#16A34A] text-white text-base font-extrabold inline-flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-5 h-5" strokeWidth={2.2} />
                        <span>Tandai {venue.terminology.queueReadyLabel}</span>
                      </button>
                    )}

                    {ord.status === 'ready' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateOrderStatus(ord.id, 'completed');
                          showToast(`Pesanan #${ord.queueNumber} selesai`, 'success');
                        }}
                        className="w-full min-h-[54px] rounded-full bg-[#0A0A0A] text-white text-base font-extrabold inline-flex items-center justify-center gap-2 hover:bg-black/85 active:scale-[0.98] transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-5 h-5" strokeWidth={2.2} />
                        <span>
                          {venue.id === 'restoran' ? 'Sudah Diantar (Selesai)' : 'Sudah Diambil (Selesai)'}
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
