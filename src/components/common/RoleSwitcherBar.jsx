import React from 'react';
import {
  Receipt,
  ChefHat,
  SlidersHorizontal,
  Tv,
  WifiOff,
  CheckCircle2,
  AlertTriangle,
  Info,
  X,
  LogOut,
  ExternalLink,
  LayoutGrid,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function GlobalFeedbackLayer() {
  const { isOnline, toasts, dismissToast } = useStore();

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          className="bg-[#FEF3C7] border-b border-[#FDE68A] text-[#92400E] px-4 py-2 text-xs font-medium flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>Koneksi terputus. Keranjang &amp; perubahan Anda tetap tersimpan secara lokal.</span>
        </div>
      )}
      <ToastStack toasts={toasts} dismissToast={dismissToast} />
    </>
  );
}

export default function RoleSwitcherBar({
  activeRole,
  onChangeRole,
  staffUser,
  onLogout,
  onOpenCustomerView,
  onChangeVenue,
}) {
  const { venue, orders, store } = useStore();

  const staffRoles = [
    { id: 'kasir', label: 'Kasir', icon: Receipt },
    { id: 'dapur', label: venue.terminology.kitchenNavLabel || 'Dapur (KDS)', icon: ChefHat },
    { id: 'antrean', label: 'Layar Antrean', icon: Tv },
    { id: 'admin', label: 'Admin', icon: SlidersHorizontal },
  ];

  const unpaidCount = orders.filter((o) => o.status === 'unpaid').length;
  const kitchenCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'processing'
  ).length;

  const visibleRoles = staffRoles.filter((r) =>
    staffUser?.allowedTabs?.includes(r.id)
  );

  return (
    <nav
      aria-label="Navigasi Dashboard Staf"
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E4E4E7]"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            type="button"
            onClick={onChangeVenue}
            title="Kembali ke Pilih Jenis Usaha"
            className="hidden md:inline-flex items-center gap-2 pr-3 mr-1 border-r border-[#E4E4E7] hover:opacity-80 transition cursor-pointer"
          >
            <img
              src="/images/pesanin-icon.png"
              alt="Pesan.in"
              className="w-7 h-7 object-contain shrink-0"
            />
            <span className="font-[family-name:var(--font-display)] text-sm font-extrabold text-[#0A0A0A]">
              {store.name}
            </span>
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-bold"
              style={{
                backgroundColor: venue.accentSoft,
                color: venue.accentSoftText,
              }}
            >
              {venue.label}
            </span>
          </button>

          {visibleRoles.map((role) => {
            const Icon = role.icon;
            const isActive = activeRole === role.id;
            const badge =
              role.id === 'kasir' && unpaidCount > 0
                ? unpaidCount
                : role.id === 'dapur' && kitchenCount > 0
                ? kitchenCount
                : null;

            return (
              <button
                key={role.id}
                type="button"
                onClick={() => onChangeRole(role.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 min-h-[38px] rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'text-white shadow-xs'
                    : 'text-[#6B6B70] hover:text-[#0A0A0A] hover:bg-[#F4F4F5]'
                }`}
                style={isActive ? { backgroundColor: venue.accent } : undefined}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
                <span>{role.label}</span>
                {badge !== null && (
                  <span
                    className={`ml-0.5 px-1.5 py-0.5 text-[10px] rounded-full tabular-nums font-bold ${
                      isActive ? 'bg-white text-[#0A0A0A]' : 'bg-[#EF4444] text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {staffUser && (
            <span className="hidden xl:inline-flex items-center px-3 py-1 rounded-full bg-[#F4F4F5] text-xs font-semibold text-[#0A0A0A]">
              {staffUser.name} · {staffUser.roleLabel}
            </span>
          )}

          <button
            type="button"
            onClick={onChangeVenue}
            title="Ganti Jenis Usaha"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-full border border-[#E4E4E7] bg-white text-xs font-semibold text-[#0A0A0A] hover:bg-[#F4F4F5] transition cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ganti Usaha</span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomerView}
            title="Buka Halaman Pelanggan"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-full border border-[#E4E4E7] bg-white text-xs font-semibold text-[#0A0A0A] hover:bg-[#F4F4F5] transition cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Menu Pelanggan</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Keluar dari Portal Staf"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-full bg-[#FEE2E2] border border-[#FECACA] text-xs font-semibold text-[#991B1B] hover:brightness-95 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

function ToastStack({ toasts, dismissToast }) {
  if (!toasts.length) return null;
  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 left-4 sm:left-auto sm:w-[360px] z-[80] flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((t) => {
        const Icon =
          t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertTriangle : Info;
        const tone =
          t.type === 'success'
            ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
            : t.type === 'error'
            ? 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]'
            : 'bg-white text-[#0A0A0A] border-[#E4E4E7]';
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border shadow-[0_12px_40px_rgba(0,0,0,0.12)] text-xs font-medium animate-modal-pop ${tone}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span className="truncate sm:whitespace-normal">{t.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Tutup notifikasi"
              className="p-1 rounded-full hover:bg-black/10 shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
