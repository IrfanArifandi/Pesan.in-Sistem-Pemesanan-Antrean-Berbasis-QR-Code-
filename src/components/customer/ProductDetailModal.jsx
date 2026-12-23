import React, { useMemo, useState } from 'react';
import { X, Minus, Plus, Heart, Clock } from 'lucide-react';
import { formatRupiah } from '../../utils/format';
import { useEscapeKey } from '../../utils/useEscapeKey';

export default function ProductDetailModal({
  item,
  isFavorite,
  onToggleFavorite,
  onClose,
  onAddToCart,
}) {
  useEscapeKey(onClose);
  const [singleSelections, setSingleSelections] = useState(() => {
    const initial = {};
    (item.variantGroups || []).forEach((g) => {
      if (g.type === 'single' && g.options?.length > 0) {
        initial[g.id] = g.options[0].id;
      }
    });
    return initial;
  });

  const [multiSelections, setMultiSelections] = useState({});
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(1);

  const toggleMulti = (groupId, optId) => {
    setMultiSelections((prev) => {
      const current = prev[groupId] || [];
      const exists = current.includes(optId);
      return {
        ...prev,
        [groupId]: exists ? current.filter((id) => id !== optId) : [...current, optId],
      };
    });
  };

  const { unitPrice, optionsText } = useMemo(() => {
    let delta = 0;
    const labels = [];

    (item.variantGroups || []).forEach((group) => {
      if (group.type === 'single') {
        const selectedId = singleSelections[group.id];
        const found = group.options.find((o) => o.id === selectedId) || group.options[0];
        if (found) {
          delta += found.priceDelta || 0;
          labels.push(found.label);
        }
      } else {
        const pickedIds = multiSelections[group.id] || [];
        group.options.forEach((opt) => {
          if (pickedIds.includes(opt.id)) {
            delta += opt.priceDelta || 0;
            labels.push(opt.label);
          }
        });
      }
    });

    return {
      unitPrice: item.price + delta,
      optionsText: labels.length > 0 ? labels.join(', ') : 'Standar',
    };
  }, [item, singleSelections, multiSelections]);

  const handleConfirm = () => {
    onAddToCart({
      menuItem: item,
      qty,
      unitPrice,
      optionsText,
      note,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-[2px] md:p-4"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-lg bg-white rounded-t-[24px] md:rounded-[24px] overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.18)] max-h-[92dvh] flex flex-col animate-sheet-up md:animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top image & controls */}
        <div className="relative bg-[#EDEDEE] px-6 pt-6 pb-5 flex items-center justify-center shrink-0">
          <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden bg-white shadow-xs border border-[#E4E4E7]">
            <img
              src={item.image}
              alt={item.alt || item.name}
              className="w-full h-full object-cover"
            />
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            aria-label={isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
            className="absolute top-4 left-4 w-11 h-11 rounded-full bg-white/95 border border-[#E4E4E7] flex items-center justify-center text-[#0A0A0A] hover:scale-105 transition cursor-pointer"
          >
            <Heart
              className={`w-5 h-5 ${isFavorite ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#0A0A0A]'}`}
              strokeWidth={1.75}
            />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail menu"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/95 border border-[#E4E4E7] flex items-center justify-center text-[#0A0A0A] hover:bg-white transition cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h2 id="product-detail-title" className="text-xl font-bold text-[#0A0A0A] leading-tight">
                {item.name}
              </h2>
              <span className="text-lg font-extrabold text-[#0A0A0A] tabular-nums shrink-0">
                {formatRupiah(item.price)}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#6B6B70] leading-relaxed">{item.description}</p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#6B6B70] bg-[#F4F4F5] px-2.5 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Estimasi siap ± {item.prepMinutes || 4} menit</span>
            </div>
          </div>

          {(item.variantGroups || []).map((group) => (
            <div key={group.id} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0A0A0A]">{group.label}</h3>
                <span className="text-xs text-[#6B6B70]">
                  {group.required ? 'Wajib pilih 1' : 'Opsional'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {group.options.map((opt) => {
                  const isSelected =
                    group.type === 'single'
                      ? singleSelections[group.id] === opt.id
                      : (multiSelections[group.id] || []).includes(opt.id);

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (group.type === 'single') {
                          setSingleSelections((prev) => ({ ...prev, [group.id]: opt.id }));
                        } else {
                          toggleMulti(group.id, opt.id);
                        }
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-2xl border text-left flex items-center justify-between gap-2 text-xs sm:text-[13px] font-medium transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                          : 'bg-[#F4F4F5] text-[#0A0A0A] border-transparent hover:border-[#D4D4D8]'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {opt.priceDelta > 0 && (
                        <span
                          className={`tabular-nums text-[11px] shrink-0 ${
                            isSelected ? 'text-white/80' : 'text-[#6B6B70]'
                          }`}
                        >
                          +{formatRupiah(opt.priceDelta)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="space-y-2">
            <label htmlFor="product-note" className="block text-sm font-bold text-[#0A0A0A]">
              Catatan Khusus (Opsional)
            </label>
            <input
              id="product-note"
              type="text"
              maxLength={80}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: sedikit es, alergi kacang, pisah gula..."
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm text-[#0A0A0A] placeholder:text-[#6B6B70] focus:bg-white transition"
            />
          </div>
        </div>

        {/* Sticky footer */}
        <div className="border-t border-[#E4E4E7] bg-white px-5 py-4 flex items-center gap-3 shrink-0">
          <div className="inline-flex items-center bg-[#F4F4F5] rounded-full border border-[#E4E4E7] p-1">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Kurangi jumlah"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#0A0A0A] hover:bg-white transition cursor-pointer"
            >
              <Minus className="w-4 h-4" strokeWidth={2} />
            </button>
            <span className="w-8 text-center text-sm font-bold tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(20, q + 1))}
              aria-label="Tambah jumlah"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#0A0A0A] hover:bg-white transition cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>

          <button
            type="button"
            disabled={!item.inStock}
            onClick={handleConfirm}
            className="flex-1 min-h-[48px] px-5 rounded-full bg-[#0A0A0A] text-white text-sm font-bold flex items-center justify-between gap-2 hover:bg-black/85 active:scale-[0.98] disabled:bg-[#D4D4D8] disabled:text-[#6B6B70] transition cursor-pointer"
          >
            <span>{item.inStock ? 'Tambah ke Pesanan' : 'Habis untuk hari ini'}</span>
            <span className="tabular-nums">{formatRupiah(unitPrice * qty)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
