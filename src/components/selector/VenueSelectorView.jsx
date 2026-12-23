import React from 'react';
import {
  Coffee,
  UtensilsCrossed,
  Croissant,
  ArrowRight,
  QrCode,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { VENUE_CONFIGS, VENUE_ORDER } from '../../data/venues';

const VENUE_ICONS = {
  'coffee-shop': Coffee,
  restoran: UtensilsCrossed,
  cafe: Croissant,
};

export default function VenueSelectorView({ onSelectStaff, onSelectCustomer }) {
  return (
    <div className="min-h-dvh bg-[#F4F4F5] text-[#0A0A0A] flex flex-col">
      <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 flex flex-col justify-center gap-8 sm:gap-10">
        {/* Top brand mark & headline */}
        <header className="max-w-2xl space-y-4">
          <div className="inline-flex items-center">
            <img
              src="/images/pesanin-logo.png"
              alt="Pesan.in — Sistem Pemesanan & Antrian"
              className="h-14 sm:h-16 md:h-[72px] w-auto object-contain select-none"
            />
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-[34px] sm:text-[46px] font-extrabold tracking-[-0.03em] leading-[1.06] text-[#0A0A0A]">
            Pilih jenis usaha yang ingin Anda kelola
          </h1>
          <p className="text-sm sm:text-base text-[#52525B] leading-relaxed max-w-[62ch]">
            Setiap pilihan memiliki dashboard operasional, SLA dapur, katalog menu, dan modul admin yang berbeda serta tersimpan terpisah.
          </p>
        </header>

        {/* Three distinct venue choices */}
        <section
          aria-label="Pilihan Jenis Usaha"
          className="grid grid-cols-1 lg:grid-cols-3 gap-5 xl:gap-6 items-stretch"
        >
          {VENUE_ORDER.map((id) => {
            const cfg = VENUE_CONFIGS[id];
            const Icon = VENUE_ICONS[id] || Coffee;

            return (
              <article
                key={cfg.id}
                className="group bg-white rounded-[24px] border border-[#E4E4E7] overflow-hidden flex flex-col shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.10)] hover:border-[#D4D4D8] transition duration-200"
              >
                {/* Photographic header */}
                <div
                  className="relative h-52 sm:h-56 overflow-hidden"
                  style={{ backgroundColor: cfg.pageBg }}
                >
                  <img
                    src={cfg.heroImage}
                    alt={`${cfg.store.name} — ${cfg.label}`}
                    className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3 text-white">
                    <div>
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold mb-2 text-white"
                        style={{ backgroundColor: cfg.accent }}
                      >
                        <Icon className="w-3.5 h-3.5" strokeWidth={2.2} />
                        <span>{cfg.label}</span>
                      </span>
                      <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-tight leading-tight">
                        {cfg.store.name}
                      </h2>
                      <p className="text-xs text-white/85">{cfg.concept}</p>
                    </div>
                  </div>
                </div>

                {/* Details & differentiators */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <p className="text-sm text-[#52525B] leading-relaxed">
                      {cfg.description}
                    </p>

                    <div className="space-y-2.5 pt-3 border-t border-[#F4F4F5]">
                      <p className="text-xs font-bold text-[#0A0A0A]">
                        Perbedaan Dashboard & Admin:
                      </p>
                      <ul className="space-y-2">
                        {cfg.highlights.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#3F3F46] leading-snug">
                            <span
                              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                              style={{ backgroundColor: cfg.accentSoft, color: cfg.accent }}
                            >
                              <Check className="w-3 h-3" strokeWidth={2.8} />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="space-y-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectStaff(cfg.id)}
                      className="w-full min-h-[48px] px-5 rounded-full text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
                      style={{ backgroundColor: cfg.accent }}
                    >
                      <ShieldCheck className="w-4 h-4" strokeWidth={2.1} />
                      <span>Masuk Dashboard {cfg.label}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectCustomer(cfg.id)}
                      className="w-full min-h-[44px] px-5 rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#0A0A0A] text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <QrCode className="w-4 h-4" strokeWidth={1.9} />
                      <span>Lihat Menu Pelanggan ({cfg.store.name})</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <footer className="pt-4 border-t border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6B70]">
          <span>
            Data pesanan, menu, meja, dan sesi login terpisah otomatis per jenis usaha via{' '}
            <code>localStorage</code> &amp; <code>BroadcastChannel</code>.
          </span>
          <span className="font-semibold text-[#0A0A0A]">
            Demo akun: admin / admin123
          </span>
        </footer>
      </div>
    </div>
  );
}
