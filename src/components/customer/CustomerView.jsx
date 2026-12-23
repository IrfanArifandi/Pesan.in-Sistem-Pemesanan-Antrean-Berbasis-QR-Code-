import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Heart,
  Plus,
  ChevronRight,
  ChevronDown,
  Bell,
  User,
  Wallet,
  Home,
  Maximize2,
  Minimize2,
  MapPin,
  AlertTriangle,
  Clock,
  Sparkles,
  X,
  ShoppingBag,
  Lock,
  LayoutGrid,
  Wifi,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupiah, formatTimeOnly } from '../../utils/format';
import { useEscapeKey } from '../../utils/useEscapeKey';
import ProductDetailModal from './ProductDetailModal';
import CartSummaryBody from './CartSummaryBody';
import PaymentModal from './PaymentModal';
import OrderStatusModal, { LiveInvoiceCard } from './OrderStatusModal';
import HistoryRewardsModal from './HistoryRewardsModal';
import PrintableReceiptModal from '../common/PrintableReceiptModal';

export default function CustomerView({ kioskMode, onToggleKiosk, onOpenStaffPortal, onChangeVenue }) {
  const {
    venue,
    categories,
    store,
    menu,
    tables,
    orders,
    session,
    activeOrder,
    currentlyServingOrder,
    toggleFavorite,
    addToCart,
    clearCart,
    calculateCartSummary,
    setActiveOrderId,
    setTableNumber,
    showToast,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  // Modals / Bottom sheets
  const [detailItem, setDetailItem] = useState(null);
  const [cartSheetOpen, setCartSheetOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [statusModalOrderId, setStatusModalOrderId] = useState(null);
  const [receiptOrderId, setReceiptOrderId] = useState(null);
  const [historyModalTab, setHistoryModalTab] = useState(null);

  useEscapeKey(() => setCartSheetOpen(false), cartSheetOpen);

  // Live clock & Kiosk idle auto-reset (60s)
  const [now, setNow] = useState(() => Date.now());
  const [kioskIdleSeconds, setKioskIdleSeconds] = useState(60);

  const urlTableParam = useMemo(() => {
    const p = new URLSearchParams(window.location.search).get('meja');
    return p ? String(p).padStart(2, '0') : null;
  }, []);

  const currentTableObj = useMemo(
    () => tables.find((t) => t.number === session.tableNumber) || null,
    [tables, session.tableNumber]
  );

  const isInvalidUrlTable = useMemo(() => {
    if (!urlTableParam) return false;
    return !tables.some((t) => t.number === urlTableParam);
  }, [urlTableParam, tables]);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!kioskMode) return;
    const resetTimer = () => setKioskIdleSeconds(60);
    window.addEventListener('pointerdown', resetTimer);
    window.addEventListener('keydown', resetTimer);

    const tick = setInterval(() => {
      setKioskIdleSeconds((prev) => {
        if (prev <= 1) {
          clearCart();
          setDetailItem(null);
          setCartSheetOpen(false);
          setPaymentOpen(false);
          setStatusModalOrderId(null);
          setHistoryModalTab(null);
          setSelectedCategory('semua');
          setSearchQuery('');
          setOnlyFavorites(false);
          showToast('Sesi Kiosk direset otomatis karena tidak ada aktivitas', 'info');
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.removeEventListener('pointerdown', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      clearInterval(tick);
    };
  }, [kioskMode, clearCart, showToast]);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.filter((item) => {
      if (selectedCategory !== 'semua' && item.categoryId !== selectedCategory) return false;
      if (onlyFavorites && !session.favorites.includes(item.id)) return false;
      if (q) {
        const hay = `${item.name} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menu, selectedCategory, onlyFavorites, searchQuery, session.favorites]);

  const cartSummary = calculateCartSummary();
  const cartQtyByMenuId = useMemo(() => {
    const map = {};
    session.cart.forEach((c) => {
      map[c.menuId] = (map[c.menuId] || 0) + c.qty;
    });
    return map;
  }, [session.cart]);
  const activeCatLabel =
    categories.find((c) => c.id === selectedCategory)?.label || 'Semua';

  const statusOrder = useMemo(
    () => orders.find((o) => o.id === statusModalOrderId) || null,
    [orders, statusModalOrderId]
  );

  const receiptOrder = useMemo(
    () => orders.find((o) => o.id === receiptOrderId) || null,
    [orders, receiptOrderId]
  );

  const hasReadyAlert = activeOrder?.status === 'ready';

  const handleQuickAdd = (e, item) => {
    e.stopPropagation();
    if (!item.inStock) {
      showToast('Maaf, menu ini habis untuk hari ini.', 'error');
      return;
    }
    const defaultLabels = (item.variantGroups || [])
      .filter((g) => g.type === 'single' && g.options?.length > 0)
      .map((g) => g.options[0].label);
    addToCart({
      menuItem: item,
      qty: 1,
      unitPrice: item.price,
      optionsText: defaultLabels.join(', ') || 'Standar',
      note: '',
    });
  };

  const handleOrderSuccess = (order) => {
    setPaymentOpen(false);
    setCartSheetOpen(false);
    setStatusModalOrderId(order.id);
  };

  const handleHomeReset = () => {
    setSelectedCategory('semua');
    setOnlyFavorites(false);
    setSearchQuery('');
    setShowSearch(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className="min-h-dvh text-[#0A0A0A]"
      style={{ backgroundColor: venue.pageBg }}
    >
      {/* Kiosk banner */}
      {kioskMode && (
        <div className="bg-[#0A0A0A] text-white px-4 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse-soft" />
            <span className="font-semibold">
              Mode Kiosk Aktif · Meja {session.tableNumber}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-white/75 tabular-nums">
              Reset otomatis: {kioskIdleSeconds} dtk
            </span>
            <button
              type="button"
              onClick={onToggleKiosk}
              className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Keluar Kiosk</span>
            </button>
          </div>
        </div>
      )}

      {/* Store Closed Banner */}
      {!store.isOpen && (
        <div className="bg-[#FEE2E2] border-b border-[#FECACA] text-[#991B1B] px-4 py-2.5 text-xs font-medium flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {store.name} saat ini sedang tutup (Jam buka: {store.openHours}). Pemesanan sementara dinonaktifkan.
          </span>
        </div>
      )}

      {/* Invalid QR Table fallback banner */}
      {isInvalidUrlTable && !currentTableObj && (
        <div className="max-w-[1440px] mx-auto px-4 pt-4">
          <div className="p-4 rounded-[20px] bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>
                QR Meja ({urlTableParam}) tidak ditemukan. Silakan pilih meja Anda secara manual.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setHistoryModalTab('profile')}
              className="px-4 min-h-[40px] rounded-full bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer"
            >
              Pilih Meja Manual
            </button>
          </div>
        </div>
      )}

      {/* Main Responsive Shell: Desktop 2-panel + Rail */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-6 pb-28 lg:pb-8">
        <div className="flex flex-col lg:flex-row gap-5 xl:gap-6 items-start">
          {/* LEFT PANEL (~62% on lg+): Greeting, Search, Categories, Product Grid */}
          <main className="w-full lg:flex-1 min-w-0 space-y-4">
            {/* Top Brand & Table Header */}
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <h1 className="font-[family-name:var(--font-display)] text-[32px] sm:text-[40px] font-extrabold tracking-[-0.03em] leading-none text-[#0A0A0A]">
                    {store.name}
                  </h1>
                  <span className="font-[family-name:var(--font-accent)] italic text-[28px] sm:text-[34px] leading-none text-[#6B6B70]">
                    {venue.terminology.menuAccentWord}
                  </span>
                </div>
                <p className="mt-1.5 text-sm sm:text-[15px] text-[#6B6B70]">
                  Hai, <span className="font-semibold text-[#0A0A0A]">{session.customerName}</span>. {venue.terminology.customerGreeting}
                </p>
                {venue.id === 'cafe' && store.wifiSsid && (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#166534]">
                    <Wifi className="w-3.5 h-3.5" />
                    <span>Wi-Fi Gratis: {store.wifiSsid}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHistoryModalTab('profile')}
                  className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-full bg-white border border-[#E4E4E7] text-xs font-semibold text-[#0A0A0A] hover:bg-[#EDEDEE] transition cursor-pointer shadow-2xs"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" strokeWidth={2} />
                  <span>
                    Meja {session.tableNumber}
                    {currentTableObj ? ` · ${currentTableObj.area}` : ''}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#6B6B70]" strokeWidth={2} />
                </button>

                {/* Mobile quick actions */}
                <button
                  type="button"
                  onClick={() => setHistoryModalTab('rewards')}
                  aria-label="Poin loyalitas dan reward"
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-full bg-[#0A0A0A] text-white text-xs font-bold tabular-nums cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                  <span>{session.points}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryModalTab('history')}
                  aria-label="Riwayat pesanan"
                  className="lg:hidden w-11 h-11 rounded-full bg-white border border-[#E4E4E7] flex items-center justify-center text-[#0A0A0A] cursor-pointer"
                >
                  <Wallet className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </header>

            {/* Live Queue Ticker strip for mobile/tablet when activeOrder exists */}
            {activeOrder && (
              <button
                type="button"
                onClick={() => setStatusModalOrderId(activeOrder.id)}
                aria-live="polite"
                className="lg:hidden w-full p-3.5 rounded-[20px] bg-white border border-[#E4E4E7] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-extrabold text-xs tabular-nums ${
                      activeOrder.status === 'ready'
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : 'bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    #{activeOrder.queueNumber}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0A0A0A] truncate">
                      {activeOrder.status === 'ready'
                        ? `Pesanan #${activeOrder.queueNumber} sudah siap diambil!`
                        : `Antrean Anda: #${activeOrder.queueNumber} · Dilayani: ${
                            currentlyServingOrder ? `#${currentlyServingOrder.queueNumber}` : '—'
                          }`}
                    </p>
                    <p className="text-[11px] text-[#6B6B70]">Ketuk untuk pantau progres real-time</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#6B6B70] shrink-0" />
              </button>
            )}

            {/* Menu Surface Container (like the rounded white card canvas in Hiddenfolk reference) */}
            <section className="bg-white rounded-[24px] p-4 sm:p-5 border border-[#E4E4E7] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] space-y-4">
              {/* Sticky Toolbar: Search, Favorite, Category Chips */}
              <div className="sticky top-0 lg:static z-20 bg-white/95 backdrop-blur-xs -mx-4 px-4 sm:-mx-5 sm:px-5 py-2 border-b border-transparent">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  <button
                    type="button"
                    onClick={() => setShowSearch((v) => !v)}
                    aria-label="Cari menu"
                    aria-expanded={showSearch}
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                      showSearch || searchQuery
                        ? 'bg-[#0A0A0A] text-white'
                        : 'bg-[#EDEDEE] text-[#0A0A0A] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    <Search className="w-4 h-4" strokeWidth={1.85} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setOnlyFavorites((v) => !v)}
                    aria-label="Filter menu favorit"
                    aria-pressed={onlyFavorites}
                    className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                      onlyFavorites
                        ? 'bg-[#FEE2E2] text-[#EF4444] border border-[#FECACA]'
                        : 'bg-[#EDEDEE] text-[#0A0A0A] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${onlyFavorites ? 'fill-[#EF4444]' : ''}`}
                      strokeWidth={1.85}
                    />
                  </button>

                  <div className="h-6 w-px bg-[#E4E4E7] shrink-0 mx-0.5" aria-hidden="true" />

                  {categories.map((cat) => {
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-4 min-h-[44px] rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap transition cursor-pointer shrink-0 ${
                          active
                            ? 'bg-[#0A0A0A] text-white'
                            : 'bg-[#EDEDEE] text-[#6B6B70] hover:text-[#0A0A0A] hover:bg-[#E4E4E7]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {showSearch && (
                  <div className="mt-2.5 relative">
                    <Search className="w-4 h-4 text-[#6B6B70] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari kopi, matcha, toast, atau pastry..."
                      className="w-full min-h-[44px] pl-10 pr-10 rounded-full bg-[#F4F4F5] border border-[#E4E4E7] text-sm text-[#0A0A0A] placeholder:text-[#6B6B70]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Hapus pencarian"
                        className="w-9 h-9 rounded-full flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#6B6B70] hover:bg-[#E4E4E7] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Category Heading */}
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg sm:text-[22px] font-bold text-[#0A0A0A] tracking-tight">
                  {onlyFavorites ? 'Menu Favorit' : selectedCategory === 'semua' ? 'Semua Menu' : activeCatLabel}
                </h2>
                <span className="text-xs text-[#6B6B70] tabular-nums">
                  {filteredMenu.length} pilihan
                </span>
              </div>

              {/* Product Grid */}
              {filteredMenu.length === 0 ? (
                <div className="py-14 text-center space-y-2.5">
                  <p className="text-sm font-bold text-[#0A0A0A]">Menu tidak ditemukan</p>
                  <p className="text-xs text-[#6B6B70]">
                    Coba ubah kata kunci pencarian atau pilih kategori lain.
                  </p>
                  <button
                    type="button"
                    onClick={handleHomeReset}
                    className="px-4 min-h-[42px] rounded-full bg-[#0A0A0A] text-white text-xs font-semibold cursor-pointer"
                  >
                    Tampilkan Semua Menu
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                  {filteredMenu.map((item) => {
                    const isFav = session.favorites.includes(item.id);
                    const qtyInCart = cartQtyByMenuId[item.id] || 0;
                    return (
                      <article
                        key={item.id}
                        onClick={() => setDetailItem(item)}
                        className={`group relative rounded-[22px] border bg-white p-3 flex flex-col justify-between transition hover:border-[#D4D4D8] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] cursor-pointer ${
                          qtyInCart > 0 ? 'border-[#0A0A0A]' : 'border-[#E4E4E7]'
                        } ${!item.inStock ? 'opacity-75' : ''}`}
                      >
                        {/* Top actions */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            {qtyInCart > 0 ? (
                              <span className="px-2 py-0.5 rounded-full bg-[#0A0A0A] text-white text-[10px] font-bold tabular-nums">
                                {qtyInCart} di keranjang
                              </span>
                            ) : item.isRecommended && item.inStock ? (
                              <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[10px] font-bold">
                                Favorit Tamu
                              </span>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(item.id);
                              }}
                              aria-label={
                                isFav
                                  ? `Hapus ${item.name} dari favorit`
                                  : `Tambah ${item.name} ke favorit`
                              }
                              className="w-9 h-9 -mr-1 -mt-1 rounded-full flex items-center justify-center hover:bg-[#F4F4F5] transition cursor-pointer"
                            >
                              <Heart
                                className={`w-4 h-4 ${
                                  isFav ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#A1A1AA]'
                                }`}
                                strokeWidth={1.85}
                              />
                            </button>
                          </div>

                          {/* Circular pedestal image */}
                          <div className="relative mx-auto w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#EDEDEE] p-1.5 overflow-hidden mb-3">
                            <img
                              src={item.image}
                              alt={item.alt || item.name}
                              loading="lazy"
                              className={`w-full h-full object-cover rounded-full transition duration-300 group-hover:scale-105 ${
                                !item.inStock ? 'grayscale' : ''
                              }`}
                            />
                            {!item.inStock && (
                              <div className="absolute inset-0 bg-black/45 flex items-center justify-center p-2">
                                <span className="px-2 py-1 rounded-full bg-white text-[#0A0A0A] text-[10px] font-bold text-center leading-tight">
                                  Habis hari ini
                                </span>
                              </div>
                            )}
                          </div>

                          <h3 className="text-sm font-bold text-[#0A0A0A] leading-snug line-clamp-2">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-[11px] text-[#6B6B70] leading-relaxed line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        {/* Price chip + Quick Add button (44x44px) */}
                        <div className="mt-3 pt-2 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1.5 rounded-full bg-[#F4F4F5] text-xs sm:text-[13px] font-bold text-[#0A0A0A] tabular-nums">
                            {formatRupiah(item.price)}
                          </span>
                          <button
                            type="button"
                            disabled={!item.inStock || !store.isOpen}
                            onClick={(e) => handleQuickAdd(e, item)}
                            aria-label={`Tambah ${item.name} ke keranjang`}
                            className="w-11 h-11 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center hover:bg-black/85 active:scale-95 disabled:bg-[#E4E4E7] disabled:text-[#A1A1AA] transition cursor-pointer shrink-0"
                          >
                            <Plus className="w-5 h-5" strokeWidth={2.2} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </main>

          {/* CENTER/RIGHT PANEL (≥1024px, ~30%): Live Paper Receipt + Floating Invoice Card */}
          <aside className="hidden lg:flex lg:w-[340px] xl:w-[370px] shrink-0 flex-col gap-4 sticky top-6">
            <div className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)]">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-dashed border-[#D4D4D8]">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-base font-extrabold tracking-tight text-[#0A0A0A]">
                    STRUK PESANAN
                  </h2>
                  <p className="text-[11px] text-[#6B6B70]">
                    Meja {session.tableNumber} · {session.customerName}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#F4F4F5] text-[11px] font-bold text-[#0A0A0A] tabular-nums">
                  {cartSummary.totalItems} item
                </span>
              </div>

              <CartSummaryBody compact onCheckout={() => setPaymentOpen(true)} />
            </div>

            {activeOrder && (
              <LiveInvoiceCard
                order={activeOrder}
                onOpenDetail={() => setStatusModalOrderId(activeOrder.id)}
                onOpenReceipt={() => setReceiptOrderId(activeOrder.id)}
              />
            )}
          </aside>

          {/* RIGHT VERTICAL RAIL (≥1024px): Time, Kiosk, Notifications, Profile/Points, Wallet, Home */}
          <nav
            aria-label="Navigasi Cepat Pelanggan"
            className="hidden lg:flex w-[64px] shrink-0 sticky top-6 bg-white rounded-[24px] py-3 border border-[#E4E4E7] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)] flex-col items-center gap-2.5"
          >
            <div className="flex flex-col items-center py-1 text-[11px] font-bold text-[#0A0A0A] tabular-nums">
              <Clock className="w-4 h-4 text-[#6B6B70] mb-0.5" strokeWidth={1.75} />
              <span>{formatTimeOnly(now)}</span>
            </div>

            <button
              type="button"
              onClick={onToggleKiosk}
              title={kioskMode ? 'Keluar Mode Kiosk' : 'Mode Kiosk Layar Penuh'}
              aria-label={kioskMode ? 'Keluar Mode Kiosk' : 'Aktifkan Mode Kiosk'}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer ${
                kioskMode
                  ? 'bg-[#0A0A0A] text-white'
                  : 'text-[#6B6B70] hover:bg-[#F4F4F5] hover:text-[#0A0A0A]'
              }`}
            >
              {kioskMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <div className="w-8 h-px bg-[#E4E4E7]" />

            <button
              type="button"
              onClick={() =>
                activeOrder
                  ? setStatusModalOrderId(activeOrder.id)
                  : showToast('Belum ada pesanan aktif saat ini.', 'info')
              }
              title="Status Antrean"
              aria-label="Notifikasi status pesanan"
              className="relative w-11 h-11 rounded-full flex items-center justify-center text-[#6B6B70] hover:bg-[#F4F4F5] hover:text-[#0A0A0A] transition cursor-pointer"
            >
              <Bell className="w-5 h-5" strokeWidth={1.75} />
              {(hasReadyAlert || activeOrder) && (
                <span
                  className={`absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full ring-2 ring-white ${
                    hasReadyAlert ? 'bg-[#16A34A]' : 'bg-[#EF4444]'
                  }`}
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setHistoryModalTab('rewards')}
              title="Profil & Poin Loyalitas"
              aria-label="Profil dan poin loyalitas"
              className="flex flex-col items-center gap-0.5 py-1.5 px-2 rounded-2xl hover:bg-[#F4F4F5] transition cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full bg-[#0A0A0A] text-white flex items-center justify-center">
                <User className="w-4 h-4" strokeWidth={1.75} />
              </span>
              <span className="text-[11px] font-extrabold text-[#0A0A0A] tabular-nums">
                {session.points}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setHistoryModalTab('history')}
              title="Riwayat Pesanan"
              aria-label="Riwayat pesanan"
              className="w-11 h-11 rounded-full flex items-center justify-center text-[#6B6B70] hover:bg-[#F4F4F5] hover:text-[#0A0A0A] transition cursor-pointer"
            >
              <Wallet className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={handleHomeReset}
              title="Beranda Menu"
              aria-label="Kembali ke beranda menu"
              className="w-11 h-11 rounded-full flex items-center justify-center bg-[#F4F4F5] text-[#0A0A0A] hover:bg-[#E4E4E7] transition cursor-pointer"
            >
              <Home className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </nav>
        </div>

        {/* Discreet Staff / Admin Portal Entry */}
        {!kioskMode && (onOpenStaffPortal || onChangeVenue) && (
          <footer className="mt-8 pt-4 border-t border-[#E4E4E7] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6B70]">
            <span className="inline-flex items-center gap-2">
              <img
                src="/images/pesanin-logo.png"
                alt="Pesan.in"
                className="h-6 w-auto object-contain shrink-0"
              />
              <span>
                {store.name} ({venue.label}) · {store.address} · Buka {store.openHours}
              </span>
            </span>
            <div className="flex items-center gap-2">
              {onChangeVenue && (
                <button
                  type="button"
                  onClick={onChangeVenue}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-full hover:bg-white hover:text-[#0A0A0A] font-semibold transition cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Ganti Usaha</span>
                </button>
              )}
              {onOpenStaffPortal && (
                <button
                  type="button"
                  onClick={onOpenStaffPortal}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-full hover:bg-white hover:text-[#0A0A0A] font-semibold transition cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Login Staf / Admin</span>
                </button>
              )}
            </div>
          </footer>
        )}
      </div>

      {/* MOBILE / TABLET FLOATING CART BAR (<1024px) */}
      {cartSummary.totalItems > 0 && (
        <div className="lg:hidden fixed bottom-4 inset-x-4 z-30 flex justify-center pointer-events-none">
          <button
            type="button"
            onClick={() => setCartSheetOpen(true)}
            className="pointer-events-auto w-full max-w-md min-h-[54px] px-5 rounded-full bg-[#0A0A0A] text-white shadow-[0_12px_40px_rgba(0,0,0,0.22)] flex items-center justify-between gap-3 active:scale-[0.98] transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" strokeWidth={2} />
              </span>
              <span className="text-sm font-bold tabular-nums">
                {cartSummary.totalItems} item
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-extrabold tabular-nums">
              <span>{formatRupiah(cartSummary.total)}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}

      {/* Mobile Bottom Sheet / Tablet Slide-over Cart Drawer (<1024px) */}
      {cartSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang Pesanan"
          className="lg:hidden fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-black/50 backdrop-blur-[2px]"
          onClick={() => setCartSheetOpen(false)}
        >
          <div
            className="w-full md:max-w-[420px] bg-white rounded-t-[24px] md:rounded-l-[24px] md:rounded-tr-none max-h-[90dvh] md:max-h-dvh md:h-full flex flex-col overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.2)] animate-sheet-up md:animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#0A0A0A]">Keranjang Saya</h2>
                <p className="text-xs text-[#6B6B70]">
                  Meja {session.tableNumber} · {cartSummary.totalItems} item
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartSheetOpen(false)}
                aria-label="Tutup keranjang"
                className="w-11 h-11 rounded-full bg-[#F4F4F5] flex items-center justify-center text-[#0A0A0A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <CartSummaryBody
                onCheckout={() => {
                  setCartSheetOpen(false);
                  setPaymentOpen(true);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {detailItem && (
        <ProductDetailModal
          item={detailItem}
          isFavorite={session.favorites.includes(detailItem.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setDetailItem(null)}
          onAddToCart={addToCart}
        />
      )}

      {paymentOpen && (
        <PaymentModal
          onClose={() => setPaymentOpen(false)}
          onOrderSuccess={handleOrderSuccess}
        />
      )}

      {statusOrder && (
        <OrderStatusModal
          order={statusOrder}
          onClose={() => setStatusModalOrderId(null)}
          onOpenReceipt={() => setReceiptOrderId(statusOrder.id)}
        />
      )}

      {receiptOrder && (
        <PrintableReceiptModal
          order={receiptOrder}
          onClose={() => setReceiptOrderId(null)}
        />
      )}

      {historyModalTab && (
        <HistoryRewardsModal
          initialTab={historyModalTab}
          onClose={() => setHistoryModalTab(null)}
          onSelectOrder={(orderId) => {
            setActiveOrderId(orderId);
            setStatusModalOrderId(orderId);
          }}
        />
      )}
    </div>
  );
}
