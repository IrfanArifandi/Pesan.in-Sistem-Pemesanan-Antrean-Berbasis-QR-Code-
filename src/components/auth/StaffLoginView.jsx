import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ArrowLeft, ShieldCheck, AlertCircle, LayoutGrid } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export default function StaffLoginView({ onLoginSuccess, onBackToCustomer, onChangeVenue }) {
  const { venue, store, showToast, authenticateStaff } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const matched = authenticateStaff(username, password);

    if (!matched) {
      setError('Username atau kata sandi salah. Periksa kembali kredensial staf Anda.');
      return;
    }

    setError('');
    showToast(`Selamat datang, ${matched.name} (${matched.roleLabel})`, 'success');
    onLoginSuccess({
      username: matched.username,
      name: matched.name,
      roleLabel: matched.roleLabel,
      allowedTabs: matched.allowedTabs,
      defaultTab: matched.defaultTab,
    });
  };

  const handleQuickFill = (acc) => {
    setUsername(acc.username);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div
      className="min-h-dvh text-[#0A0A0A] flex flex-col items-center justify-center p-4"
      style={{ backgroundColor: venue.pageBg }}
    >
      <div className="w-full max-w-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onChangeVenue}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-full bg-white border border-[#E4E4E7] text-xs font-semibold text-[#0A0A0A] hover:bg-[#EDEDEE] transition cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Ganti Jenis Usaha</span>
          </button>
          <button
            type="button"
            onClick={onBackToCustomer}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-full bg-white border border-[#E4E4E7] text-xs font-semibold text-[#0A0A0A] hover:bg-[#EDEDEE] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Menu Pelanggan</span>
          </button>
        </div>

        <div className="bg-white rounded-[24px] p-6 sm:p-8 border border-[#E4E4E7] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <img
                src="/images/pesanin-logo.png"
                alt="Pesan.in — Sistem Pemesanan & Antrian"
                className="h-10 sm:h-11 w-auto object-contain select-none"
              />
              <span
                className="px-2.5 py-1 rounded-full text-[11px] font-bold border"
                style={{
                  backgroundColor: venue.accentSoft,
                  borderColor: venue.accentSoftBorder,
                  color: venue.accentSoftText,
                }}
              >
                {venue.label} · {store.name}
              </span>
            </div>
            <h1 className="text-xl font-bold text-[#0A0A0A]">
              Masuk Dashboard {venue.label}
            </h1>
            <p className="text-xs text-[#6B6B70] leading-relaxed">
              {venue.terminology.adminSubtitle}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-[#FEE2E2] border border-[#FECACA] text-[#991B1B] text-xs font-medium flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="staff-user" className="block text-xs font-bold text-[#0A0A0A]">
                Username Staf
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#6B6B70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="staff-user"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={venue.staffAccounts.map((a) => a.username).join(' / ')}
                  className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm text-[#0A0A0A] placeholder:text-[#6B6B70] focus:bg-white transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="staff-pass" className="block text-xs font-bold text-[#0A0A0A]">
                Kata Sandi / PIN
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6B6B70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="staff-pass"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full min-h-[46px] pl-10 pr-12 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm text-[#0A0A0A] placeholder:text-[#6B6B70] focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B6B70] hover:text-[#0A0A0A] absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-full text-white text-sm font-bold inline-flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.98] transition cursor-pointer"
              style={{ backgroundColor: venue.accent }}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Masuk ke Portal {venue.label}</span>
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="pt-4 border-t border-[#E4E4E7] space-y-2.5">
            <p className="text-[11px] font-semibold text-[#6B6B70]">
              Akun Demo {venue.label} (klik untuk isi otomatis):
            </p>
            <div className="flex flex-wrap gap-2">
              {venue.staffAccounts.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => handleQuickFill(acc)}
                  className="px-3 min-h-[36px] rounded-full bg-[#F4F4F5] border border-[#E4E4E7] hover:bg-[#EDEDEE] text-[11px] font-semibold text-[#0A0A0A] transition cursor-pointer"
                >
                  {acc.roleLabel} ({acc.username})
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
