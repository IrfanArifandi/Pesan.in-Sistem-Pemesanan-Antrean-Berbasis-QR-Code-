import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Coffee, CheckCircle2, Wifi, UtensilsCrossed, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDateTimeWIB } from '../../utils/format';

export default function QueueDisplayView() {
  const { venue, store, orders } = useStore();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  const preparing = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'pending' || o.status === 'processing')
        .sort((a, b) => a.queueNumber - b.queueNumber),
    [orders]
  );

  const ready = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'ready')
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [orders]
  );

  const PrepIcon = venue.id === 'restoran' ? UtensilsCrossed : Coffee;

  return (
    <div className="min-h-[calc(100dvh-56px)] bg-[#0A0A0A] text-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="w-11 h-11 rounded-2xl bg-white p-1.5 flex items-center justify-center shrink-0">
              <img
                src="/images/pesanin-icon.png"
                alt="Pesan.in"
                className="w-full h-full object-contain"
              />
            </span>
            <div className="flex items-baseline gap-3 flex-wrap">
              <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold tracking-tight">
                {store.name}
              </h1>
              <span className="font-[family-name:var(--font-accent)] italic text-2xl sm:text-3xl text-white/70">
                {venue.terminology.queueTitle}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {venue.id === 'cafe' && store.wifiSsid && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-xs sm:text-sm font-semibold">
                <Wifi className="w-4 h-4 text-[#4ADE80]" />
                <span>
                  Wi-Fi: <strong>{store.wifiSsid}</strong> · Pass: <strong>{store.wifiPass}</strong>
                </span>
              </div>
            )}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-sm font-semibold tabular-nums">
              <Clock className="w-4 h-4" style={{ color: venue.accent }} />
              <span>{formatDateTimeWIB(now)}</span>
            </div>
          </div>
        </header>

        {/* Venue helper banner */}
        {venue.id === 'coffee-shop' && store.pickupNote && (
          <div
            className="px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2.5 border border-white/15"
            style={{ backgroundColor: `${venue.accent}33` }}
          >
            <ShoppingBag className="w-4 h-4 shrink-0 text-[#FCD34D]" />
            <span>{store.pickupNote}</span>
          </div>
        )}

        {/* Two Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" aria-live="polite">
          {/* Preparing */}
          <section className="rounded-[24px] bg-white/5 border border-white/15 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-full bg-[#3B82F6]/20 text-[#60A5FA] flex items-center justify-center">
                  <PrepIcon className="w-5 h-5" />
                </span>
                <h2 className="text-xl sm:text-2xl font-bold">
                  {venue.terminology.queuePreparingLabel}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/10 text-sm font-bold tabular-nums">
                {preparing.length}
              </span>
            </div>

            {preparing.length === 0 ? (
              <p className="py-12 text-center text-white/50 text-sm">
                Tidak ada pesanan dalam antrean persiapan.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {preparing.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl bg-white/10 border border-white/10 p-4 text-center space-y-1"
                  >
                    <p className="text-4xl font-extrabold tabular-nums text-white">
                      #{ord.queueNumber}
                    </p>
                    <p className="text-xs font-medium text-white/75 truncate">
                      {ord.customerName} · {ord.orderType === 'takeaway' ? 'Takeaway' : `Meja ${ord.tableNumber}`}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        ord.status === 'processing'
                          ? 'bg-[#3B82F6] text-white'
                          : 'bg-[#F59E0B] text-[#0A0A0A]'
                      }`}
                    >
                      {ord.status === 'processing' ? 'Diproses' : 'Antre'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Ready for pickup / table delivery */}
          <section className="rounded-[24px] bg-[#16A34A]/15 border-2 border-[#16A34A] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-full bg-[#16A34A] text-white flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#86EFAC]">
                  {venue.terminology.queueReadyLabel}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#16A34A] text-white text-sm font-bold tabular-nums">
                {ready.length}
              </span>
            </div>

            {ready.length === 0 ? (
              <p className="py-12 text-center text-white/60 text-sm">
                Pesanan yang sudah selesai akan tampil besar di sini.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ready.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl bg-white text-[#0A0A0A] p-5 flex items-center justify-between gap-3 shadow-lg"
                  >
                    <div>
                      <p className="text-5xl font-extrabold tabular-nums leading-none">
                        #{ord.queueNumber}
                      </p>
                      <p className="mt-2 text-sm font-bold text-[#0A0A0A]">
                        {ord.customerName}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-3 py-1.5 rounded-full bg-[#DCFCE7] text-[#166534] text-xs font-extrabold">
                        {ord.orderType === 'takeaway'
                          ? 'Takeaway'
                          : `Meja ${ord.tableNumber}${ord.pax ? ` · ${ord.pax} pax` : ''}`}
                      </span>
                      <p className="mt-1.5 text-[11px] text-[#6B6B70]">
                        {venue.id === 'restoran' ? 'Segera diantar' : 'Silakan ambil'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
