import React, { useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  Tag,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../utils/format';

export default function CartSummaryBody({ onCheckout, compact = false }) {
  const {
    venue,
    store,
    menu,
    promos,
    session,
    setOrderType,
    setPax,
    updateCartQty,
    removeFromCart,
    applyPromoCode,
    calculateCartSummary,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState(session.promoCode || '');
  const [promoFeedback, setPromoFeedback] = useState(null);

  const summary = calculateCartSummary();

  const activePromos = promos.filter((p) => p.active);
  const unusedVouchers = session.redeemedVouchers.filter((v) => !v.used);

  const hasOutOfStock = session.cart.some((ci) => {
    const live = menu.find((m) => m.id === ci.menuId);
    return !live || !live.inStock;
  });

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput, summary.subtotal);
    setPromoFeedback(res);
    if (!res.ok) {
      showToast(res.message, 'error');
    }
  };

  const handleQuickPickPromo = (code) => {
    if (session.promoCode === code) {
      setPromoInput('');
      const res = applyPromoCode('', summary.subtotal);
      setPromoFeedback(res);
      return;
    }
    setPromoInput(code);
    const res = applyPromoCode(code, summary.subtotal);
    setPromoFeedback(res);
    if (!res.ok) {
      showToast(res.message, 'error');
    }
  };

  if (session.cart.length === 0) {
    return (
      <div className="py-10 px-4 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#F4F4F5] border border-[#E4E4E7] flex items-center justify-center text-[#6B6B70]">
          <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
        </div>
        <p className="text-sm font-semibold text-[#0A0A0A]">Keranjangmu masih kosong</p>
        <p className="text-xs text-[#6B6B70] max-w-[230px] mx-auto leading-relaxed">
          Keranjangmu masih kosong. Yuk pilih menu favoritmu!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Order Type (Dine-In / Takeaway) & Pax (Restoran) */}
      {venue.terminology.supportsOrderType && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 p-1 rounded-full bg-[#F4F4F5] border border-[#E4E4E7]">
            {[
              { id: 'dine-in', label: 'Dine-In (Makan di Sini)' },
              { id: 'takeaway', label: venue.id === 'restoran' ? 'Bungkus' : 'Takeaway' },
            ].map((ot) => {
              const active = (session.orderType || venue.terminology.defaultOrderType) === ot.id;
              return (
                <button
                  key={ot.id}
                  type="button"
                  onClick={() => setOrderType(ot.id)}
                  className={`min-h-[36px] rounded-full text-[11px] font-bold transition cursor-pointer ${
                    active ? 'bg-[#0A0A0A] text-white' : 'text-[#6B6B70]'
                  }`}
                >
                  {ot.label}
                </button>
              );
            })}
          </div>

          {venue.terminology.supportsPax && session.orderType !== 'takeaway' && (
            <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-[#F4F4F5] text-xs">
              <span className="font-semibold text-[#52525B]">Jumlah Tamu (Pax)</span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPax((session.pax || 2) - 1)}
                  className="w-7 h-7 rounded-full bg-white border border-[#E4E4E7] flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-8 text-center font-bold tabular-nums">{session.pax || 2}</span>
                <button
                  type="button"
                  onClick={() => setPax((session.pax || 2) + 1)}
                  className="w-7 h-7 rounded-full bg-white border border-[#E4E4E7] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cart items */}
      <div className="divide-y divide-[#E4E4E7]">
        {session.cart.map((item) => {
          const liveMenu = menu.find((m) => m.id === item.menuId);
          const isUnavailable = !liveMenu || !liveMenu.inStock;

          return (
            <div
              key={item.id}
              className={`py-3 flex items-start gap-3 ${
                isUnavailable ? 'bg-[#FEF2F2] -mx-2 px-2 rounded-2xl' : ''
              }`}
            >
              {!compact && (
                <img
                  src={item.image}
                  alt={item.name}
                  className={`w-12 h-12 rounded-full object-cover bg-[#EDEDEE] border border-[#E4E4E7] shrink-0 ${
                    isUnavailable ? 'grayscale' : ''
                  }`}
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-[#0A0A0A] leading-snug">{item.name}</p>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Hapus ${item.name}`}
                    className="p-1.5 -mr-1.5 rounded-full text-[#6B6B70] hover:text-[#EF4444] hover:bg-[#FEE2E2] transition cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>

                {isUnavailable ? (
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#991B1B]">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Stok habis — hapus untuk lanjut
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="px-2.5 py-1 rounded-full bg-[#EF4444] text-white text-[11px] font-bold cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                ) : (
                  <>
                    {item.optionsText && (
                      <p className="text-[11px] text-[#6B6B70] mt-0.5 leading-snug">
                        {item.optionsText}
                      </p>
                    )}
                    {item.note && (
                      <p className="text-[11px] text-[#92400E] mt-0.5">Catatan: {item.note}</p>
                    )}

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center bg-[#F4F4F5] rounded-full border border-[#E4E4E7] p-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, -1)}
                          aria-label="Kurangi jumlah"
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#0A0A0A] hover:bg-white transition cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                        <span className="w-7 text-center text-xs font-bold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, 1)}
                          aria-label="Tambah jumlah"
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#0A0A0A] hover:bg-white transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#0A0A0A] tabular-nums">
                        {formatRupiah(item.unitPrice * item.qty)}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Promo Code + 1-tap Promo Chips */}
      <div className="space-y-2">
        <form onSubmit={handleApplyPromo} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Tag className="w-3.5 h-3.5 text-[#6B6B70] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
              placeholder="Kode promo"
              className="w-full min-h-[42px] pl-8 pr-3 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] text-xs font-medium text-[#0A0A0A] placeholder:text-[#6B6B70]"
            />
          </div>
          <button
            type="submit"
            className="px-4 min-h-[42px] rounded-full bg-[#EDEDEE] hover:bg-[#E4E4E7] text-xs font-bold text-[#0A0A0A] transition cursor-pointer shrink-0"
          >
            Pakai
          </button>
        </form>

        {(activePromos.length > 0 || unusedVouchers.length > 0) && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {activePromos.map((p) => {
              const applied = session.promoCode === p.code;
              return (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => handleQuickPickPromo(p.code)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border transition cursor-pointer shrink-0 ${
                    applied
                      ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                      : 'bg-[#F4F4F5] text-[#0A0A0A] border-[#E4E4E7] hover:bg-[#EDEDEE]'
                  }`}
                >
                  <span>
                    {p.code} · {p.type === 'percent' ? `${p.value}%` : formatRupiah(p.value)}
                  </span>
                  {applied && <X className="w-3 h-3" />}
                </button>
              );
            })}
            {unusedVouchers.map((v) => {
              const applied = session.promoCode === v.code;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleQuickPickPromo(v.code)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap border transition cursor-pointer shrink-0 ${
                    applied
                      ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                      : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                  }`}
                >
                  <span>{v.code}</span>
                  {applied && <X className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        )}

        {promoFeedback && (
          <p
            className={`text-[11px] px-1 ${
              promoFeedback.ok ? 'text-[#16A34A]' : 'text-[#EF4444]'
            }`}
          >
            {promoFeedback.message}
          </p>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="pt-3 border-t border-dashed border-[#D4D4D8] space-y-1.5 text-xs">
        <div className="flex justify-between text-[#6B6B70]">
          <span>Subtotal</span>
          <span className="tabular-nums">{formatRupiah(summary.subtotal)}</span>
        </div>
        <div className="flex justify-between text-[#6B6B70]">
          <span>Pajak ({store.taxPercent || 0}%)</span>
          <span className="tabular-nums">{formatRupiah(summary.tax)}</span>
        </div>
        {summary.serviceCharge > 0 && (
          <div className="flex justify-between text-[#6B6B70]">
            <span>Service Charge ({summary.servicePercent}%)</span>
            <span className="tabular-nums">{formatRupiah(summary.serviceCharge)}</span>
          </div>
        )}
        {summary.discount > 0 && (
          <div className="flex justify-between text-[#16A34A] font-semibold">
            <span>Diskon ({session.promoCode})</span>
            <span className="tabular-nums">-{formatRupiah(summary.discount)}</span>
          </div>
        )}
        <div className="flex justify-between items-baseline pt-2 border-t border-[#E4E4E7]">
          <span className="text-sm font-bold text-[#0A0A0A]">Total</span>
          <span className="text-xl font-extrabold text-[#0A0A0A] tabular-nums">
            {formatRupiah(summary.total)}
          </span>
        </div>
      </div>

      {/* Bonus Points Banner */}
      <div className="px-3.5 py-2.5 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] flex items-center gap-2 text-xs font-semibold">
        <Sparkles className="w-4 h-4 shrink-0" strokeWidth={2} />
        <span>Kamu akan dapat {summary.earnedPoints} poin bonus</span>
      </div>

      {/* Checkout CTA */}
      <button
        type="button"
        disabled={!store.isOpen || hasOutOfStock}
        onClick={onCheckout}
        className="w-full min-h-[48px] px-5 rounded-full bg-[#0A0A0A] text-white text-sm font-bold flex items-center justify-between gap-2 hover:bg-black/85 active:scale-[0.98] disabled:bg-[#D4D4D8] disabled:text-[#6B6B70] transition cursor-pointer"
      >
        <span>
          {!store.isOpen
            ? 'Toko Sedang Tutup'
            : hasOutOfStock
            ? 'Hapus Item Habis Dulu'
            : 'Lanjut ke Pembayaran'}
        </span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          {formatRupiah(summary.total)}
          <ArrowRight className="w-4 h-4" />
        </span>
      </button>
    </div>
  );
}
