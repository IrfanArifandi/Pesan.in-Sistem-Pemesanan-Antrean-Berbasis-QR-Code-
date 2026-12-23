import React, { useState } from 'react';
import { X, Sparkles, RotateCcw, Gift, User, Check, Copy } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatDateTimeWIB, formatRupiah } from '../../utils/format';
import StatusBadge from '../common/StatusBadge';
import { useEscapeKey } from '../../utils/useEscapeKey';

export default function HistoryRewardsModal({ initialTab = 'history', onClose, onSelectOrder }) {
  useEscapeKey(onClose);
  const {
    rewards,
    session,
    orders,
    tables,
    setCustomerName,
    setTableNumber,
    reorderFromPast,
    redeemReward,
    showToast,
  } = useStore();

  const [tab, setTab] = useState(initialTab); // 'history' | 'rewards' | 'profile'
  const [nameDraft, setNameDraft] = useState(session.customerName || 'Arul');

  const customerOrders = orders.filter(
    (o) =>
      o.id === session.activeOrderId ||
      o.customerName?.toLowerCase() === session.customerName?.toLowerCase() ||
      o.tableNumber === session.tableNumber
  );

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setCustomerName(nameDraft);
    showToast('Profil pelanggan diperbarui', 'success');
  };

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    showToast(`Kode voucher ${code} disalin! Tempel di keranjang.`, 'info');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-rewards-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-[2px] md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-xl bg-white rounded-t-[24px] md:rounded-[24px] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.18)] max-h-[92dvh] flex flex-col animate-sheet-up md:animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E4E4E7] flex items-center justify-between shrink-0">
          <div>
            <h2 id="history-rewards-title" className="text-lg font-bold text-[#0A0A0A]">
              Akun & Aktivitas
            </h2>
            <p className="text-xs text-[#6B6B70]">
              {session.customerName} · {session.points} poin loyalitas
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-11 h-11 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#0A0A0A] hover:bg-[#EDEDEE] transition cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-[#E4E4E7] flex items-center gap-2 shrink-0">
          {[
            { id: 'history', label: 'Riwayat Pesanan' },
            { id: 'rewards', label: 'Poin & Reward' },
            { id: 'profile', label: 'Profil & Meja' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 min-h-[40px] rounded-full text-xs font-semibold transition cursor-pointer ${
                tab === t.id
                  ? 'bg-[#0A0A0A] text-white'
                  : 'bg-[#F4F4F5] text-[#6B6B70] hover:text-[#0A0A0A]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {tab === 'history' && (
            <>
              {customerOrders.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#0A0A0A]">Belum ada riwayat pesanan</p>
                  <p className="text-xs text-[#6B6B70]">
                    Pesanan yang kamu buat akan muncul di sini beserta tombol Pesan Lagi.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {customerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-[20px] border border-[#E4E4E7] bg-white space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-base font-extrabold text-[#0A0A0A] tabular-nums">
                            Antrean #{ord.queueNumber} · Meja {ord.tableNumber}
                          </p>
                          <p className="text-[11px] text-[#6B6B70] tabular-nums">
                            {formatDateTimeWIB(ord.createdAt)}
                          </p>
                        </div>
                        <StatusBadge status={ord.status} size="sm" />
                      </div>

                      <div className="text-xs text-[#6B6B70] space-y-0.5">
                        {ord.items.map((i) => (
                          <p key={i.id}>
                            {i.qty}× {i.name}{' '}
                            {i.optionsText ? `(${i.optionsText})` : ''}
                          </p>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#E4E4E7]">
                        <span className="text-sm font-extrabold text-[#0A0A0A] tabular-nums">
                          {formatRupiah(ord.total)}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectOrder(ord.id);
                              onClose();
                            }}
                            className="px-3.5 min-h-[40px] rounded-full border border-[#E4E4E7] text-xs font-semibold text-[#0A0A0A] hover:bg-[#F4F4F5] transition cursor-pointer"
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              reorderFromPast(ord);
                              onClose();
                            }}
                            className="px-3.5 min-h-[40px] rounded-full bg-[#0A0A0A] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-black/85 transition cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Pesan Lagi</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'rewards' && (
            <div className="space-y-4">
              <div className="p-5 rounded-[20px] bg-[#0A0A0A] text-white flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/70">Saldo Poin Loyalitas</p>
                  <p className="text-3xl font-extrabold tabular-nums mt-0.5">
                    {session.points} <span className="text-sm font-medium text-white/75">poin</span>
                  </p>
                </div>
                <span className="w-12 h-12 rounded-full bg-[#F59E0B] text-[#0A0A0A] flex items-center justify-center">
                  <Sparkles className="w-6 h-6" strokeWidth={2} />
                </span>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-[#0A0A0A]">Tukarkan Poin</h3>
                {rewards.map((rew) => {
                  const enough = session.points >= rew.points;
                  return (
                    <div
                      key={rew.id}
                      className="p-3.5 rounded-[18px] border border-[#E4E4E7] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-full bg-[#FEF3C7] text-[#92400E] flex items-center justify-center shrink-0">
                          <Gift className="w-5 h-5" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0A0A0A] truncate">{rew.title}</p>
                          <p className="text-xs text-[#6B6B70] tabular-nums">{rew.points} poin</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!enough}
                        onClick={() => redeemReward(rew)}
                        className="px-4 min-h-[40px] rounded-full bg-[#0A0A0A] text-white text-xs font-semibold disabled:bg-[#E4E4E7] disabled:text-[#6B6B70] transition cursor-pointer shrink-0"
                      >
                        Tukar
                      </button>
                    </div>
                  );
                })}
              </div>

              {session.redeemedVouchers.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#0A0A0A]">Voucher Saya</h3>
                  {session.redeemedVouchers.map((v) => (
                    <div
                      key={v.id}
                      className="p-3 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#0A0A0A]">{v.title}</p>
                        <p className="text-[11px] font-mono text-[#6B6B70]">
                          {v.code} · {v.used ? 'Sudah dipakai' : `Potongan ${formatRupiah(v.discount)}`}
                        </p>
                      </div>
                      {!v.used && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(v.code)}
                          className="px-3 min-h-[36px] rounded-full bg-white border border-[#E4E4E7] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="cust-name-input" className="block text-sm font-bold text-[#0A0A0A]">
                  Nama Pelanggan
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <User className="w-4 h-4 text-[#6B6B70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="cust-name-input"
                      type="text"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm text-[#0A0A0A]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 min-h-[44px] rounded-full bg-[#0A0A0A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Simpan</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-bold text-[#0A0A0A]">Pilih Meja Manual</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {tables.map((t) => {
                    const active = session.tableNumber === t.number;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setTableNumber(t.number);
                          showToast(`Meja diubah ke Meja ${t.number}`, 'success');
                        }}
                        className={`min-h-[52px] p-2.5 rounded-2xl border text-left transition cursor-pointer ${
                          active
                            ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                            : 'bg-[#F4F4F5] text-[#0A0A0A] border-transparent hover:border-[#D4D4D8]'
                        }`}
                      >
                        <p className="text-xs font-bold">Meja {t.number}</p>
                        <p className={`text-[11px] ${active ? 'text-white/75' : 'text-[#6B6B70]'}`}>
                          {t.area}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
