import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  UtensilsCrossed,
  QrCode,
  Tag,
  BarChart3,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Download,
  Printer,
  RotateCcw,
  X,
  Check,
  ExternalLink,
  Coffee,
  CalendarDays,
  PackageCheck,
  PlugZap,
  Minus,
  Users,
  Wifi,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupiah } from '../../utils/format';
import { useEscapeKey } from '../../utils/useEscapeKey';
import QRCodeCanvas from '../common/QRCodeCanvas';

const TABLE_STATUS_META = {
  empty: { label: 'Kosong', bg: 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]' },
  occupied: { label: 'Terisi', bg: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]' },
  reserved: { label: 'Reservasi', bg: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]' },
  cleaning: { label: 'Dibersihkan', bg: 'bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]' },
};

const ING_STATUS_META = {
  safe: { label: 'Aman', bg: 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]' },
  low: { label: 'Menipis', bg: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]' },
  empty: { label: 'Habis', bg: 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]' },
};

const STATION_LABELS = {
  hot_kitchen: 'Dapur Panas',
  grill: 'Bakar / Grill',
  bar: 'Bar Minuman',
};

export default function AdminView({ onOpenTablePreview }) {
  const {
    venueId,
    venue,
    categories,
    stations,
    store,
    menu,
    tables,
    promos,
    beans,
    ingredients,
    events,
    orders,
    toggleMenuStock,
    upsertMenuItem,
    deleteMenuItem,
    addTable,
    deleteTable,
    updateTableStatus,
    updateBeanStock,
    addBean,
    updateIngredientStatus,
    addIngredient,
    addEvent,
    toggleEventActive,
    deleteEvent,
    addPromo,
    togglePromoActive,
    updateStoreSettings,
    resetDemoData,
    showToast,
  } = useStore();

  const adminTabs = useMemo(() => {
    if (venueId === 'coffee-shop') {
      return [
        { id: 'menu', label: 'Menu & Stok', icon: UtensilsCrossed },
        { id: 'beans', label: 'Roasting & Biji Kopi', icon: Coffee },
        { id: 'tables', label: 'Meja & QR Counter', icon: QrCode },
        { id: 'promos', label: 'Promo & Loyalty', icon: Tag },
        { id: 'reports', label: 'Laporan', icon: BarChart3 },
        { id: 'settings', label: 'Pengaturan', icon: Settings },
      ];
    }
    if (venueId === 'restoran') {
      return [
        { id: 'menu', label: 'Menu & Paket', icon: UtensilsCrossed },
        { id: 'tables', label: 'Denah Meja & Reservasi', icon: Users },
        { id: 'ingredients', label: 'Bahan Dapur', icon: PackageCheck },
        { id: 'promos', label: 'Promo & Poin', icon: Tag },
        { id: 'reports', label: 'Laporan', icon: BarChart3 },
        { id: 'settings', label: 'Pengaturan', icon: Settings },
      ];
    }
    return [
      { id: 'menu', label: 'Menu & Stok', icon: UtensilsCrossed },
      { id: 'tables', label: 'Meja & Work Corner', icon: QrCode },
      { id: 'events', label: 'Event & Bundling', icon: CalendarDays },
      { id: 'promos', label: 'Promo & Poin', icon: Tag },
      { id: 'reports', label: 'Laporan', icon: BarChart3 },
      { id: 'settings', label: 'Pengaturan', icon: Settings },
    ];
  }, [venueId]);

  const [activeTab, setActiveTab] = useState('menu');
  const [storeDraft, setStoreDraft] = useState(store);

  // Sync draft when venue or store resets
  useEffect(() => {
    setStoreDraft(store);
  }, [store]);

  useEffect(() => {
    if (!adminTabs.some((t) => t.id === activeTab)) {
      setActiveTab('menu');
    }
  }, [adminTabs, activeTab]);

  const defaultCatId = categories.find((c) => c.id !== 'semua')?.id || 'kopi';
  const defaultImgPath = venue.imagePresets?.[0]?.path || '/images/aren-latte.jpg';

  // Menu form modal state
  const [editingMenu, setEditingMenu] = useState(null);
  const [menuForm, setMenuForm] = useState({
    name: '',
    categoryId: defaultCatId,
    station: 'hot_kitchen',
    description: '',
    price: 25000,
    prepMinutes: 4,
    image: defaultImgPath,
    inStock: true,
    isRecommended: false,
  });

  // Table form
  const [tableForm, setTableForm] = useState({
    number: '',
    area: venueId === 'coffee-shop' ? 'Brew Bar' : venueId === 'restoran' ? 'Main Dining' : 'Work Corner',
    seats: 4,
    hasPowerOutlet: venueId === 'cafe',
  });
  const [printTable, setPrintTable] = useState(null);

  useEscapeKey(() => {
    setEditingMenu(null);
    setPrintTable(null);
  }, Boolean(editingMenu || printTable));

  // Promo form
  const [promoForm, setPromoForm] = useState({
    code: '',
    title: '',
    type: 'percent',
    value: 10,
    minOrder: 40000,
  });

  // Coffee Shop bean form
  const [beanForm, setBeanForm] = useState({
    name: '',
    origin: '',
    roast: 'Medium',
    stockKg: 2.0,
    minKg: 1.5,
    roastDate: 'Hari ini',
  });

  // Restoran ingredient form
  const [ingForm, setIngForm] = useState({
    name: '',
    unit: 'kg',
    qty: 5,
  });

  // Cafe event form
  const [eventForm, setEventForm] = useState({
    title: '',
    schedule: '',
    zone: 'Semi-Outdoor',
    note: '',
  });

  const openNewMenuModal = () => {
    setEditingMenu('new');
    setMenuForm({
      name: '',
      categoryId: defaultCatId,
      station: 'hot_kitchen',
      description: '',
      price: venueId === 'restoran' ? 35000 : 25000,
      prepMinutes: venueId === 'coffee-shop' ? 3 : venueId === 'restoran' ? 10 : 4,
      image: defaultImgPath,
      inStock: true,
      isRecommended: false,
    });
  };

  const openEditMenuModal = (item) => {
    setEditingMenu(item.id);
    setMenuForm({
      id: item.id,
      name: item.name,
      categoryId: item.categoryId,
      station: item.station || 'hot_kitchen',
      description: item.description,
      price: item.price,
      prepMinutes: item.prepMinutes || 4,
      image: item.image,
      inStock: item.inStock,
      isRecommended: !!item.isRecommended,
      variantGroups: item.variantGroups,
      alt: item.alt,
    });
  };

  const handleSaveMenu = (e) => {
    e.preventDefault();
    if (!menuForm.name.trim()) return;
    upsertMenuItem({
      ...menuForm,
      station: venue.terminology.supportsStations ? menuForm.station : undefined,
      price: Number(menuForm.price) || 0,
      prepMinutes: Number(menuForm.prepMinutes) || 4,
      alt: menuForm.alt || menuForm.name,
      variantGroups: menuForm.variantGroups || menu[0]?.variantGroups || [],
    });
    setEditingMenu(null);
  };

  const handleAddTable = (e) => {
    e.preventDefault();
    if (!tableForm.number.trim()) return;
    addTable(tableForm);
    setTableForm({
      number: '',
      area: venueId === 'coffee-shop' ? 'Brew Bar' : venueId === 'restoran' ? 'Main Dining' : 'Work Corner',
      seats: 4,
      hasPowerOutlet: venueId === 'cafe',
    });
  };

  const handleAddPromo = (e) => {
    e.preventDefault();
    if (!promoForm.code.trim() || !promoForm.title.trim()) return;
    addPromo({
      ...promoForm,
      value: Number(promoForm.value) || 0,
      minOrder: Number(promoForm.minOrder) || 0,
    });
    setPromoForm({ code: '', title: '', type: 'percent', value: 10, minOrder: 40000 });
  };

  const handleAddBean = (e) => {
    e.preventDefault();
    if (!beanForm.name.trim()) return;
    addBean(beanForm);
    setBeanForm({ name: '', origin: '', roast: 'Medium', stockKg: 2.0, minKg: 1.5, roastDate: 'Hari ini' });
  };

  const handleAddIngredient = (e) => {
    e.preventDefault();
    if (!ingForm.name.trim()) return;
    addIngredient(ingForm);
    setIngForm({ name: '', unit: 'kg', qty: 5 });
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!eventForm.title.trim() || !eventForm.schedule.trim()) return;
    addEvent(eventForm);
    setEventForm({ title: '', schedule: '', zone: 'Semi-Outdoor', note: '' });
  };

  // Report computations
  const reportStats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const paidOrders = validOrders.filter((o) => o.paymentStatus === 'paid');
    const revenue = paidOrders.reduce((s, o) => s + o.total, 0);
    const avgOrder = paidOrders.length ? Math.round(revenue / paidOrders.length) : 0;
    const takeawayOrders = validOrders.filter((o) => o.orderType === 'takeaway').length;
    const dineInOrders = validOrders.length - takeawayOrders;
    const takeawayPct = validOrders.length ? Math.round((takeawayOrders / validOrders.length) * 100) : 0;

    const itemTally = {};
    const categoryRevenue = {};
    const stationRevenue = {};

    validOrders.forEach((ord) => {
      ord.items.forEach((it) => {
        itemTally[it.name] = (itemTally[it.name] || 0) + it.qty;
        const menuObj = menu.find((m) => m.id === it.menuId);
        const catId = menuObj?.categoryId || 'lainnya';
        categoryRevenue[catId] = (categoryRevenue[catId] || 0) + it.unitPrice * it.qty;
        if (it.station || menuObj?.station) {
          const stKey = it.station || menuObj.station;
          stationRevenue[stKey] = (stationRevenue[stKey] || 0) + it.unitPrice * it.qty;
        }
      });
    });

    const topItems = Object.entries(itemTally)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const maxCatRev = Math.max(1, ...Object.values(categoryRevenue));
    const maxStationRev = Math.max(1, ...Object.values(stationRevenue));
    const occupiedSeats = tables
      .filter((t) => t.tableStatus === 'occupied')
      .reduce((s, t) => s + (t.currentPax || t.seats || 0), 0);
    const totalSeats = tables.reduce((s, t) => s + (t.seats || 0), 0) || store.totalCapacity || 1;
    const occupancyPct = Math.round((occupiedSeats / totalSeats) * 100);

    return {
      totalOrders: validOrders.length,
      paidCount: paidOrders.length,
      revenue,
      avgOrder,
      takeawayOrders,
      dineInOrders,
      takeawayPct,
      topItems,
      categoryRevenue,
      maxCatRev,
      stationRevenue,
      maxStationRev,
      occupiedSeats,
      totalSeats,
      occupancyPct,
    };
  }, [orders, menu, tables, store.totalCapacity]);

  const handleExportCSV = () => {
    const headers = ['No Antrean', 'Tipe', 'Meja', 'Pelanggan', 'Status', 'Pembayaran', 'Metode', 'Service Charge', 'Total', 'Waktu'];
    const rows = orders.map((o) => [
      `#${o.queueNumber}`,
      o.orderType || 'dine-in',
      o.tableNumber,
      `"${o.customerName}"`,
      o.status,
      o.paymentStatus,
      o.paymentMethod,
      o.serviceCharge || 0,
      o.total,
      new Date(o.createdAt).toISOString(),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-${store.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Laporan CSV berhasil diunduh', 'success');
  };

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
              {venue.terminology.adminTitle} · {store.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#52525B]">
              {venue.terminology.adminSubtitle}
            </p>
          </div>
          <span
            className="px-3.5 py-1.5 rounded-full text-xs font-bold border"
            style={{
              backgroundColor: venue.accentSoft,
              borderColor: venue.accentSoftBorder,
              color: venue.accentSoftText,
            }}
          >
            {venue.concept}
          </span>
        </header>

        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {adminTabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 min-h-[44px] rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap inline-flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'bg-white border border-[#E4E4E7] text-[#6B6B70] hover:text-[#0A0A0A]'
                }`}
                style={active ? { backgroundColor: venue.accent } : undefined}
              >
                <Icon className="w-4 h-4" strokeWidth={1.75} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MENU & STOK */}
        {activeTab === 'menu' && (
          <section className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.05)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#0A0A0A]">
                Daftar Menu {venue.label} ({menu.length})
              </h2>
              <button
                type="button"
                onClick={openNewMenuModal}
                className="px-4 min-h-[44px] rounded-full text-white text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-95 transition cursor-pointer"
                style={{ backgroundColor: venue.accent }}
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Menu</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4E4E7] text-xs text-[#6B6B70]">
                    <th className="py-3 pr-4 font-semibold">Produk</th>
                    <th className="py-3 px-3 font-semibold">Kategori</th>
                    {venue.terminology.supportsStations && (
                      <th className="py-3 px-3 font-semibold">Station Dapur</th>
                    )}
                    <th className="py-3 px-3 font-semibold">Estimasi</th>
                    <th className="py-3 px-3 font-semibold">Harga</th>
                    <th className="py-3 px-3 font-semibold">Stok Harian</th>
                    <th className="py-3 pl-3 text-right font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F5] text-sm">
                  {menu.map((item) => {
                    const cat = categories.find((c) => c.id === item.categoryId);
                    return (
                      <tr key={item.id}>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-11 h-11 rounded-full object-cover bg-[#EDEDEE] border border-[#E4E4E7] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-[#0A0A0A] truncate">{item.name}</p>
                              <p className="text-xs text-[#6B6B70] truncate max-w-xs">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs font-medium text-[#6B6B70]">
                          {cat?.label || item.categoryId}
                        </td>
                        {venue.terminology.supportsStations && (
                          <td className="py-3 px-3">
                            <span className="px-2.5 py-1 rounded-full bg-[#F4F4F5] text-[#0A0A0A] text-[11px] font-bold">
                              {STATION_LABELS[item.station] || 'Dapur Panas'}
                            </span>
                          </td>
                        )}
                        <td className="py-3 px-3 text-xs font-semibold text-[#52525B] tabular-nums">
                          {item.prepMinutes || 4} mnt
                        </td>
                        <td className="py-3 px-3 font-bold tabular-nums whitespace-nowrap">
                          {formatRupiah(item.price)}
                        </td>
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() => toggleMenuStock(item.id)}
                            className={`px-3 min-h-[36px] rounded-full text-xs font-bold border transition cursor-pointer ${
                              item.inStock
                                ? 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]'
                                : 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]'
                            }`}
                          >
                            {item.inStock ? 'Tersedia' : 'Habis'}
                          </button>
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditMenuModal(item)}
                              aria-label={`Edit ${item.name}`}
                              className="w-10 h-10 rounded-full border border-[#E4E4E7] flex items-center justify-center text-[#0A0A0A] hover:bg-[#F4F4F5] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteMenuItem(item.id)}
                              aria-label={`Hapus ${item.name}`}
                              className="w-10 h-10 rounded-full border border-[#E4E4E7] flex items-center justify-center text-[#EF4444] hover:bg-[#FEE2E2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* COFFEE SHOP UNIQUE TAB: ROASTING & BIJI KOPI */}
        {activeTab === 'beans' && venueId === 'coffee-shop' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <form
              onSubmit={handleAddBean}
              className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-4 self-start"
            >
              <h2 className="text-lg font-bold text-[#0A0A0A]">Tambah Batch Roasting</h2>
              <div className="space-y-1.5">
                <label htmlFor="bn-name" className="block text-xs font-bold">Nama Biji / Blend</label>
                <input
                  id="bn-name"
                  type="text"
                  required
                  placeholder="Flores Bajawa Washed"
                  value={beanForm.name}
                  onChange={(e) => setBeanForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="bn-origin" className="block text-xs font-bold">Origin / Daerah</label>
                <input
                  id="bn-origin"
                  type="text"
                  placeholder="NTT, Flores"
                  value={beanForm.origin}
                  onChange={(e) => setBeanForm((p) => ({ ...p, origin: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="bn-roast" className="block text-xs font-bold">Level Sangrai</label>
                  <select
                    id="bn-roast"
                    value={beanForm.roast}
                    onChange={(e) => setBeanForm((p) => ({ ...p, roast: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  >
                    <option>Light</option>
                    <option>Light-Medium</option>
                    <option>Medium</option>
                    <option>Medium-Dark</option>
                    <option>Dark</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="bn-stock" className="block text-xs font-bold">Stok Awal (kg)</label>
                  <input
                    id="bn-stock"
                    type="number"
                    step="0.2"
                    min="0"
                    value={beanForm.stockKg}
                    onChange={(e) => setBeanForm((p) => ({ ...p, stockKg: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-full text-white text-sm font-bold cursor-pointer"
                style={{ backgroundColor: venue.accent }}
              >
                Simpan Batch Kopi
              </button>
            </form>

            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {beans.map((b) => {
                const isLow = b.stockKg <= b.minKg;
                return (
                  <div
                    key={b.id}
                    className={`bg-white rounded-[24px] p-5 border space-y-3 ${
                      isLow ? 'border-[#F59E0B]' : 'border-[#E4E4E7]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#0A0A0A]">{b.name}</h3>
                        <p className="text-xs text-[#6B6B70]">
                          {b.origin} · Sangrai {b.roast}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          isLow
                            ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                            : 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]'
                        }`}
                      >
                        {isLow ? 'Perlu Restock' : 'Aman'}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between pt-2 border-t border-[#F4F4F5]">
                      <div>
                        <p className="text-[11px] text-[#6B6B70]">Tanggal Sangrai: {b.roastDate}</p>
                        <p className="text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                          {b.stockKg.toFixed(1)} <span className="text-xs font-semibold text-[#6B6B70]">kg</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateBeanStock(b.id, -0.5)}
                          aria-label={`Kurangi stok ${b.name}`}
                          className="w-10 h-10 rounded-full bg-[#F4F4F5] hover:bg-[#E4E4E7] flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBeanStock(b.id, 0.5)}
                          aria-label={`Tambah stok ${b.name}`}
                          className="w-10 h-10 rounded-full text-white flex items-center justify-center cursor-pointer"
                          style={{ backgroundColor: venue.accent }}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* RESTORAN UNIQUE TAB: BAHAN DAPUR */}
        {activeTab === 'ingredients' && venueId === 'restoran' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <form
              onSubmit={handleAddIngredient}
              className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-4 self-start"
            >
              <h2 className="text-lg font-bold text-[#0A0A0A]">Tambah Bahan Dapur</h2>
              <div className="space-y-1.5">
                <label htmlFor="ing-name" className="block text-xs font-bold">Nama Bahan</label>
                <input
                  id="ing-name"
                  type="text"
                  required
                  placeholder="Daging Sapi Sirloin"
                  value={ingForm.name}
                  onChange={(e) => setIngForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="ing-qty" className="block text-xs font-bold">Jumlah</label>
                  <input
                    id="ing-qty"
                    type="number"
                    min="0"
                    value={ingForm.qty}
                    onChange={(e) => setIngForm((p) => ({ ...p, qty: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="ing-unit" className="block text-xs font-bold">Satuan</label>
                  <input
                    id="ing-unit"
                    type="text"
                    value={ingForm.unit}
                    onChange={(e) => setIngForm((p) => ({ ...p, unit: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-full text-white text-sm font-bold cursor-pointer"
                style={{ backgroundColor: venue.accent }}
              >
                Simpan Bahan
              </button>
            </form>

            <div className="lg:col-span-2 bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-3">
              <h2 className="text-lg font-bold text-[#0A0A0A]">Kesiapan Bahan Dapur Hari Ini</h2>
              <div className="divide-y divide-[#F4F4F5]">
                {ingredients.map((ing) => {
                  const meta = ING_STATUS_META[ing.status] || ING_STATUS_META.safe;
                  return (
                    <div
                      key={ing.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#0A0A0A]">{ing.name}</p>
                        <p className="text-xs text-[#6B6B70] tabular-nums">
                          Sisa stok: {ing.qty} {ing.unit}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(['safe', 'low', 'empty']).map((stKey) => {
                          const active = ing.status === stKey;
                          return (
                            <button
                              key={stKey}
                              type="button"
                              onClick={() => updateIngredientStatus(ing.id, stKey)}
                              className={`px-3 min-h-[36px] rounded-full text-xs font-bold border transition cursor-pointer ${
                                active
                                  ? meta.bg
                                  : 'bg-[#F4F4F5] text-[#6B6B70] border-transparent hover:border-[#D4D4D8]'
                              }`}
                            >
                              {ING_STATUS_META[stKey].label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* CAFE UNIQUE TAB: EVENT & BUNDLING */}
        {activeTab === 'events' && venueId === 'cafe' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <form
              onSubmit={handleAddEvent}
              className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-4 self-start"
            >
              <h2 className="text-lg font-bold text-[#0A0A0A]">Buat Event / Bundling</h2>
              <div className="space-y-1.5">
                <label htmlFor="ev-title" className="block text-xs font-bold">Nama Event / Paket</label>
                <input
                  id="ev-title"
                  type="text"
                  required
                  placeholder="Jazz Sunday Afternoon"
                  value={eventForm.title}
                  onChange={(e) => setEventForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="ev-sched" className="block text-xs font-bold">Jadwal</label>
                <input
                  id="ev-sched"
                  type="text"
                  required
                  placeholder="Minggu · 16.00 WIB"
                  value={eventForm.schedule}
                  onChange={(e) => setEventForm((p) => ({ ...p, schedule: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="ev-zone" className="block text-xs font-bold">Area / Zona</label>
                <input
                  id="ev-zone"
                  type="text"
                  value={eventForm.zone}
                  onChange={(e) => setEventForm((p) => ({ ...p, zone: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="ev-note" className="block text-xs font-bold">Catatan</label>
                <input
                  id="ev-note"
                  type="text"
                  placeholder="Gratis masuk dengan minimal 1 minuman"
                  value={eventForm.note}
                  onChange={(e) => setEventForm((p) => ({ ...p, note: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-full text-white text-sm font-bold cursor-pointer"
                style={{ backgroundColor: venue.accent }}
              >
                Simpan Event
              </button>
            </form>

            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 self-start">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#0A0A0A]">{ev.title}</h3>
                      <p className="text-xs text-[#6B6B70] mt-0.5">
                        {ev.schedule} · {ev.zone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteEvent(ev.id)}
                      aria-label={`Hapus ${ev.title}`}
                      className="w-9 h-9 rounded-full text-[#6B6B70] hover:text-[#EF4444] hover:bg-[#FEE2E2] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {ev.note && <p className="text-xs text-[#52525B]">{ev.note}</p>}
                  <div className="pt-2 border-t border-[#F4F4F5] flex justify-end">
                    <button
                      type="button"
                      onClick={() => toggleEventActive(ev.id)}
                      className={`px-3.5 min-h-[36px] rounded-full text-xs font-bold cursor-pointer ${
                        ev.active
                          ? 'bg-[#DCFCE7] text-[#166534]'
                          : 'bg-[#F4F4F5] text-[#6B6B70]'
                      }`}
                    >
                      {ev.active ? 'Tayang' : 'Nonaktif'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: MEJA & QR (Enhanced per venue!) */}
        {activeTab === 'tables' && (
          <div className="space-y-5">
            {venueId === 'restoran' && (
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="px-3.5 py-2 rounded-full bg-white border border-[#E4E4E7] font-bold">
                  Okupansi Kursi: {reportStats.occupiedSeats} / {reportStats.totalSeats} ({reportStats.occupancyPct}%)
                </span>
                {Object.entries(TABLE_STATUS_META).map(([key, meta]) => (
                  <span key={key} className={`px-3 py-1.5 rounded-full border font-semibold ${meta.bg}`}>
                    {meta.label}: {tables.filter((t) => (t.tableStatus || 'empty') === key).length}
                  </span>
                ))}
              </div>
            )}

            <form
              onSubmit={handleAddTable}
              className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] flex flex-wrap items-end gap-3"
            >
              <div className="space-y-1.5">
                <label htmlFor="tbl-num" className="block text-xs font-bold text-[#0A0A0A]">
                  Nomor Meja
                </label>
                <input
                  id="tbl-num"
                  type="text"
                  required
                  maxLength={3}
                  placeholder="09"
                  value={tableForm.number}
                  onChange={(e) => setTableForm((p) => ({ ...p, number: e.target.value }))}
                  className="min-h-[44px] w-28 px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <div className="space-y-1.5 flex-1 min-w-[160px]">
                <label htmlFor="tbl-area" className="block text-xs font-bold text-[#0A0A0A]">
                  Area Meja
                </label>
                <input
                  id="tbl-area"
                  type="text"
                  placeholder="Indoor / Outdoor"
                  value={tableForm.area}
                  onChange={(e) => setTableForm((p) => ({ ...p, area: e.target.value }))}
                  className="min-h-[44px] w-full px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="tbl-seats" className="block text-xs font-bold text-[#0A0A0A]">
                  Kursi
                </label>
                <input
                  id="tbl-seats"
                  type="number"
                  min={0}
                  max={20}
                  value={tableForm.seats}
                  onChange={(e) => setTableForm((p) => ({ ...p, seats: e.target.value }))}
                  className="min-h-[44px] w-24 px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              {venueId === 'cafe' && (
                <label className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-2xl bg-[#F4F4F5] text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tableForm.hasPowerOutlet}
                    onChange={(e) => setTableForm((p) => ({ ...p, hasPowerOutlet: e.target.checked }))}
                    className="w-4 h-4 accent-[#15803D]"
                  />
                  <span>Ada Stopkontak</span>
                </label>
              )}
              <button
                type="submit"
                className="px-5 min-h-[44px] rounded-full text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: venue.accent }}
              >
                <Plus className="w-4 h-4" />
                <span>Buat Meja &amp; QR</span>
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {tables.map((t) => {
                const qrUrl = `${window.location.origin}/${venueId}?meja=${t.number}&token=${t.qrToken}`;
                const stMeta = TABLE_STATUS_META[t.tableStatus || 'empty'];
                return (
                  <div
                    key={t.id}
                    className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] flex flex-col items-center text-center space-y-3"
                  >
                    <div className="w-full flex items-center justify-between gap-2">
                      <div className="text-left">
                        <h3 className="text-base font-extrabold text-[#0A0A0A]">
                          {t.number === '99' ? 'Counter Takeaway' : `Meja ${t.number}`}
                        </h3>
                        <p className="text-xs text-[#6B6B70]">
                          {t.area} {t.seats > 0 ? `· ${t.seats} kursi` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteTable(t.id)}
                        aria-label={`Hapus Meja ${t.number}`}
                        className="w-9 h-9 rounded-full text-[#6B6B70] hover:text-[#EF4444] hover:bg-[#FEE2E2] flex items-center justify-center transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {venueId === 'cafe' && t.hasPowerOutlet && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-[11px] font-bold">
                        <PlugZap className="w-3.5 h-3.5" />
                        Work Friendly · Stopkontak
                      </span>
                    )}

                    {venueId === 'restoran' && (
                      <div className="w-full space-y-2">
                        <div className={`px-3 py-1 rounded-full border text-xs font-bold inline-block ${stMeta.bg}`}>
                          {stMeta.label} {t.tableStatus === 'occupied' || t.tableStatus === 'reserved' ? `· ${t.currentPax || t.seats} pax` : ''}
                        </div>
                        <div className="flex flex-wrap justify-center gap-1">
                          {Object.entries(TABLE_STATUS_META).map(([stKey, meta]) => (
                            <button
                              key={stKey}
                              type="button"
                              onClick={() => updateTableStatus(t.id, stKey)}
                              className={`px-2 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                                (t.tableStatus || 'empty') === stKey
                                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                                  : 'bg-[#F4F4F5] text-[#52525B] border-transparent hover:border-[#D4D4D8]'
                              }`}
                            >
                              {meta.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <QRCodeCanvas
                      value={qrUrl}
                      size={148}
                      showDownload
                      downloadFilename={`qr-${venueId}-meja-${t.number}.png`}
                      caption={`/${venueId}?meja=${t.number}`}
                    />

                    <div className="w-full flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPrintTable(t)}
                        className="flex-1 min-h-[40px] rounded-full border border-[#E4E4E7] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#F4F4F5] cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Kartu Meja</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenTablePreview(t.number)}
                        className="flex-1 min-h-[40px] rounded-full bg-[#F4F4F5] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#E4E4E7] cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Uji Scan</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: PROMO & POIN */}
        {activeTab === 'promos' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <form
              onSubmit={handleAddPromo}
              className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-4"
            >
              <h2 className="text-lg font-bold text-[#0A0A0A]">Tambah Kode Promo ({venue.label})</h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="promo-code" className="block text-xs font-bold">Kode Promo</label>
                  <input
                    id="promo-code"
                    type="text"
                    required
                    placeholder="PROMO20"
                    value={promoForm.code}
                    onChange={(e) => setPromoForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm uppercase"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="promo-type" className="block text-xs font-bold">Jenis Potongan</label>
                  <select
                    id="promo-type"
                    value={promoForm.type}
                    onChange={(e) => setPromoForm((p) => ({ ...p, type: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  >
                    <option value="percent">Persentase (%)</option>
                    <option value="fixed">Nominal (Rp)</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="promo-title" className="block text-xs font-bold">Judul Promo</label>
                <input
                  id="promo-title"
                  type="text"
                  required
                  placeholder="Diskon Spesial Akhir Pekan"
                  value={promoForm.title}
                  onChange={(e) => setPromoForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="promo-val" className="block text-xs font-bold">
                    Nilai ({promoForm.type === 'percent' ? '%' : 'Rp'})
                  </label>
                  <input
                    id="promo-val"
                    type="number"
                    min={1}
                    value={promoForm.value}
                    onChange={(e) => setPromoForm((p) => ({ ...p, value: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="promo-min" className="block text-xs font-bold">Min. Belanja (Rp)</label>
                  <input
                    id="promo-min"
                    type="number"
                    min={0}
                    step={5000}
                    value={promoForm.minOrder}
                    onChange={(e) => setPromoForm((p) => ({ ...p, minOrder: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-full text-white text-sm font-bold cursor-pointer"
                style={{ backgroundColor: venue.accent }}
              >
                Simpan Promo
              </button>
            </form>

            <div className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0A0A0A]">Promo Aktif &amp; Poin</h2>
                <span className="text-xs font-semibold text-[#6B6B70]">
                  1 poin / {formatRupiah(store.pointsPerRupiah)}
                </span>
              </div>

              <div className="space-y-2.5">
                {promos.map((p) => (
                  <div
                    key={p.code}
                    className="p-4 rounded-2xl border border-[#E4E4E7] flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-[#0A0A0A]">{p.code}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold">
                          {p.type === 'percent' ? `${p.value}%` : formatRupiah(p.value)}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B6B70] mt-0.5">
                        {p.title} · Min. {formatRupiah(p.minOrder || 0)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePromoActive(p.code)}
                      className={`px-3.5 min-h-[38px] rounded-full text-xs font-bold transition cursor-pointer ${
                        p.active ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#F4F4F5] text-[#6B6B70]'
                      }`}
                    >
                      {p.active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LAPORAN PENJUALAN (Differentiated metrics!) */}
        {activeTab === 'reports' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#0A0A0A]">
                Ringkasan Penjualan · {store.name}
              </h2>
              <button
                type="button"
                onClick={handleExportCSV}
                className="px-4 min-h-[44px] rounded-full text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: venue.accent }}
              >
                <Download className="w-4 h-4" />
                <span>Ekspor CSV</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-[24px] p-5 border border-[#E4E4E7]">
                <p className="text-xs text-[#6B6B70] font-medium">Total Omzet Lunas</p>
                <p className="mt-1 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                  {formatRupiah(reportStats.revenue)}
                </p>
              </div>
              <div className="bg-white rounded-[24px] p-5 border border-[#E4E4E7]">
                <p className="text-xs text-[#6B6B70] font-medium">Total Pesanan</p>
                <p className="mt-1 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                  {reportStats.totalOrders}{' '}
                  <span className="text-xs font-medium text-[#6B6B70]">({reportStats.paidCount} lunas)</span>
                </p>
              </div>
              <div className="bg-white rounded-[24px] p-5 border border-[#E4E4E7]">
                <p className="text-xs text-[#6B6B70] font-medium">
                  {venueId === 'restoran' ? 'Rata-rata Bill / Meja' : 'Rata-rata Transaksi'}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                  {formatRupiah(reportStats.avgOrder)}
                </p>
              </div>
              <div className="bg-white rounded-[24px] p-5 border border-[#E4E4E7]">
                {venueId === 'coffee-shop' ? (
                  <>
                    <p className="text-xs text-[#6B6B70] font-medium">Rasio Takeaway</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                      {reportStats.takeawayPct}%{' '}
                      <span className="text-xs font-medium text-[#6B6B70]">
                        ({reportStats.takeawayOrders}/{reportStats.totalOrders})
                      </span>
                    </p>
                  </>
                ) : venueId === 'restoran' ? (
                  <>
                    <p className="text-xs text-[#6B6B70] font-medium">Okupansi Kursi</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                      {reportStats.occupancyPct}%{' '}
                      <span className="text-xs font-medium text-[#6B6B70]">
                        ({reportStats.occupiedSeats}/{reportStats.totalSeats})
                      </span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-[#6B6B70] font-medium">Event / Bundling Aktif</p>
                    <p className="mt-1 text-2xl font-extrabold text-[#0A0A0A] tabular-nums">
                      {events.filter((e) => e.active).length}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-4">
                <h3 className="text-base font-bold text-[#0A0A0A]">Menu Terlaris</h3>
                {reportStats.topItems.length === 0 ? (
                  <p className="text-xs text-[#6B6B70]">Belum ada data penjualan.</p>
                ) : (
                  <div className="space-y-3">
                    {reportStats.topItems.map(([name, qty], idx) => (
                      <div key={name} className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-[#0A0A0A]">
                          {idx + 1}. {name}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[#F4F4F5] text-xs font-bold tabular-nums">
                          {qty} terjual
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-4">
                <h3 className="text-base font-bold text-[#0A0A0A]">
                  {venueId === 'restoran' ? 'Omzet per Station Dapur' : 'Pendapatan per Kategori'}
                </h3>
                <div className="space-y-3">
                  {venueId === 'restoran'
                    ? stations
                        .filter((s) => s.id !== 'all')
                        .map((st) => {
                          const val = reportStats.stationRevenue[st.id] || 0;
                          const pct = Math.round((val / reportStats.maxStationRev) * 100);
                          return (
                            <div key={st.id} className="space-y-1">
                              <div className="flex justify-between text-xs font-semibold">
                                <span>{st.label}</span>
                                <span className="tabular-nums">{formatRupiah(val)}</span>
                              </div>
                              <div className="h-2.5 rounded-full bg-[#F4F4F5] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${pct}%`, backgroundColor: venue.accent }}
                                />
                              </div>
                            </div>
                          );
                        })
                    : categories
                        .filter((c) => c.id !== 'semua')
                        .map((cat) => {
                          const val = reportStats.categoryRevenue[cat.id] || 0;
                          const pct = Math.round((val / reportStats.maxCatRev) * 100);
                          return (
                            <div key={cat.id} className="space-y-1">
                              <div className="flex justify-between text-xs font-semibold">
                                <span>{cat.label}</span>
                                <span className="tabular-nums">{formatRupiah(val)}</span>
                              </div>
                              <div className="h-2.5 rounded-full bg-[#F4F4F5] overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${pct}%`, backgroundColor: venue.accent }}
                                />
                              </div>
                            </div>
                          );
                        })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: PENGATURAN (Differentiated fields per venue!) */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateStoreSettings({
                  ...storeDraft,
                  taxPercent: Number(storeDraft.taxPercent) || 0,
                  serviceChargePercent: Number(storeDraft.serviceChargePercent) || 0,
                  pointsPerRupiah: Number(storeDraft.pointsPerRupiah) || 5000,
                });
              }}
              className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-4"
            >
              <h2 className="text-lg font-bold text-[#0A0A0A]">
                Profil &amp; Operasional {venue.label}
              </h2>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7]">
                <div>
                  <p className="text-sm font-bold text-[#0A0A0A]">Status Operasional</p>
                  <p className="text-xs text-[#6B6B70]">
                    {storeDraft.isOpen
                      ? 'Buka — pelanggan bisa memesan lewat QR'
                      : 'Tutup — pemesanan dinonaktifkan'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStoreDraft((p) => ({ ...p, isOpen: !p.isOpen }))}
                  className={`px-4 min-h-[40px] rounded-full text-xs font-bold cursor-pointer ${
                    storeDraft.isOpen ? 'bg-[#16A34A] text-white' : 'bg-[#EF4444] text-white'
                  }`}
                >
                  {storeDraft.isOpen ? 'Buka' : 'Tutup'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="st-name" className="block text-xs font-bold">Nama Usaha</label>
                  <input
                    id="st-name"
                    type="text"
                    value={storeDraft.name || ''}
                    onChange={(e) => setStoreDraft((p) => ({ ...p, name: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="st-tag" className="block text-xs font-bold">Tagline</label>
                  <input
                    id="st-tag"
                    type="text"
                    value={storeDraft.tagline || ''}
                    onChange={(e) => setStoreDraft((p) => ({ ...p, tagline: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="st-addr" className="block text-xs font-bold">Alamat</label>
                <input
                  id="st-addr"
                  type="text"
                  value={storeDraft.address || ''}
                  onChange={(e) => setStoreDraft((p) => ({ ...p, address: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="st-hours" className="block text-xs font-bold">Jam Buka</label>
                  <input
                    id="st-hours"
                    type="text"
                    value={storeDraft.openHours || ''}
                    onChange={(e) => setStoreDraft((p) => ({ ...p, openHours: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="st-tax" className="block text-xs font-bold">Pajak (%)</label>
                  <input
                    id="st-tax"
                    type="number"
                    min={0}
                    max={30}
                    value={storeDraft.taxPercent ?? 10}
                    onChange={(e) => setStoreDraft((p) => ({ ...p, taxPercent: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
                {venueId === 'restoran' ? (
                  <div className="space-y-1.5">
                    <label htmlFor="st-sc" className="block text-xs font-bold">Service Charge (%)</label>
                    <input
                      id="st-sc"
                      type="number"
                      min={0}
                      max={20}
                      value={storeDraft.serviceChargePercent ?? 5}
                      onChange={(e) => setStoreDraft((p) => ({ ...p, serviceChargePercent: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                    />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label htmlFor="st-cashier" className="block text-xs font-bold">Nama Kasir</label>
                    <input
                      id="st-cashier"
                      type="text"
                      value={storeDraft.cashierName || ''}
                      onChange={(e) => setStoreDraft((p) => ({ ...p, cashierName: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                    />
                  </div>
                )}
              </div>

              {/* Venue-specific extra settings */}
              {venueId === 'coffee-shop' && (
                <div className="space-y-1.5 pt-2 border-t border-[#F4F4F5]">
                  <label htmlFor="st-pickup" className="block text-xs font-bold">
                    Catatan Pickup Counter (Tampil di Papan Panggilan Bar)
                  </label>
                  <input
                    id="st-pickup"
                    type="text"
                    value={storeDraft.pickupNote || ''}
                    onChange={(e) => setStoreDraft((p) => ({ ...p, pickupNote: e.target.value }))}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                  />
                </div>
              )}

              {venueId === 'cafe' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#F4F4F5]">
                  <div className="space-y-1.5">
                    <label htmlFor="st-wifi" className="block text-xs font-bold inline-flex items-center gap-1.5">
                      <Wifi className="w-3.5 h-3.5" />
                      <span>SSID Wi-Fi Pelanggan</span>
                    </label>
                    <input
                      id="st-wifi"
                      type="text"
                      value={storeDraft.wifiSsid || ''}
                      onChange={(e) => setStoreDraft((p) => ({ ...p, wifiSsid: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="st-wifipass" className="block text-xs font-bold">Password Wi-Fi</label>
                    <input
                      id="st-wifipass"
                      type="text"
                      value={storeDraft.wifiPass || ''}
                      onChange={(e) => setStoreDraft((p) => ({ ...p, wifiPass: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-full text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: venue.accent }}
              >
                <Check className="w-4 h-4" />
                <span>Simpan Pengaturan</span>
              </button>
            </form>

            <div className="bg-white rounded-[24px] p-5 border border-[#E4E4E7] space-y-4 self-start">
              <h2 className="text-lg font-bold text-[#0A0A0A]">Isolasi Data &amp; Utilitas Demo</h2>
              <p className="text-xs text-[#6B6B70] leading-relaxed">
                Data untuk <strong>{venue.label} ({store.name})</strong> tersimpan terpisah di browser menggunakan kunci{' '}
                <code>pesanin_shared_v2_{venueId}</code> sehingga perubahan di sini tidak memengaruhi jenis usaha lain.
              </p>
              <button
                type="button"
                onClick={resetDemoData}
                className="px-5 min-h-[44px] rounded-full border border-[#FECACA] bg-[#FEE2E2] text-[#991B1B] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Data Demo {venue.label}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Menu Modal */}
      {editingMenu && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
          onClick={() => setEditingMenu(null)}
        >
          <form
            onSubmit={handleSaveMenu}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-[24px] p-5 space-y-4 shadow-xl animate-modal-pop max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0A0A0A]">
                {editingMenu === 'new' ? `Tambah Menu ${venue.label}` : 'Edit Menu'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingMenu(null)}
                className="w-10 h-10 rounded-full bg-[#F4F4F5] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="m-name" className="block text-xs font-bold">Nama Menu</label>
              <input
                id="m-name"
                type="text"
                required
                value={menuForm.name}
                onChange={(e) => setMenuForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="m-cat" className="block text-xs font-bold">Kategori</label>
                <select
                  id="m-cat"
                  value={menuForm.categoryId}
                  onChange={(e) => setMenuForm((p) => ({ ...p, categoryId: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                >
                  {categories.filter((c) => c.id !== 'semua').map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="m-price" className="block text-xs font-bold">Harga (Rp)</label>
                <input
                  id="m-price"
                  type="number"
                  min={1000}
                  step={500}
                  required
                  value={menuForm.price}
                  onChange={(e) => setMenuForm((p) => ({ ...p, price: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
            </div>

            {venue.terminology.supportsStations && (
              <div className="space-y-1.5">
                <label htmlFor="m-station" className="block text-xs font-bold">Station Dapur</label>
                <select
                  id="m-station"
                  value={menuForm.station}
                  onChange={(e) => setMenuForm((p) => ({ ...p, station: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                >
                  {stations.filter((s) => s.id !== 'all').map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="m-desc" className="block text-xs font-bold">Deskripsi Singkat</label>
              <textarea
                id="m-desc"
                rows={2}
                value={menuForm.description}
                onChange={(e) => setMenuForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full p-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="m-img" className="block text-xs font-bold">Foto Produk</label>
                <select
                  id="m-img"
                  value={menuForm.image}
                  onChange={(e) => setMenuForm((p) => ({ ...p, image: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                >
                  {(venue.imagePresets || []).map((img) => (
                    <option key={img.path} value={img.path}>{img.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="m-prep" className="block text-xs font-bold">Estimasi (menit)</label>
                <input
                  id="m-prep"
                  type="number"
                  min={1}
                  max={60}
                  value={menuForm.prepMinutes}
                  onChange={(e) => setMenuForm((p) => ({ ...p, prepMinutes: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F4F4F5] border border-[#E4E4E7] text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={menuForm.inStock}
                  onChange={(e) => setMenuForm((p) => ({ ...p, inStock: e.target.checked }))}
                  className="w-4 h-4 accent-[#0A0A0A]"
                />
                <span>Stok Tersedia</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={menuForm.isRecommended}
                  onChange={(e) => setMenuForm((p) => ({ ...p, isRecommended: e.target.checked }))}
                  className="w-4 h-4 accent-[#0A0A0A]"
                />
                <span>Rekomendasi Tamu</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-full text-white text-sm font-bold cursor-pointer"
              style={{ backgroundColor: venue.accent }}
            >
              Simpan Menu
            </button>
          </form>
        </div>
      )}

      {/* Printable Table Tent Card Modal */}
      {printTable && (
        <>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setPrintTable(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#F4F4F5] rounded-[24px] p-5 space-y-4 shadow-xl"
            >
              <TableTentCard table={printTable} store={store} venueId={venueId} accent={venue.accent} />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 min-h-[46px] rounded-full text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  style={{ backgroundColor: venue.accent }}
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Kartu A6</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintTable(null)}
                  className="px-5 min-h-[46px] rounded-full bg-white border border-[#E4E4E7] text-sm font-semibold cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>

          {createPortal(
            <div className="hidden print-only bg-white py-6">
              <div className="max-w-[360px] mx-auto">
                <TableTentCard table={printTable} store={store} venueId={venueId} accent={venue.accent} />
              </div>
            </div>,
            document.body
          )}
        </>
      )}
    </div>
  );
}

function TableTentCard({ table, store, venueId, accent }) {
  return (
    <div className="bg-white rounded-[24px] p-6 border border-[#E4E4E7] text-center space-y-4">
      <div>
        <p className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#0A0A0A]">
          {store.name}
        </p>
        <p className="font-[family-name:var(--font-accent)] italic text-sm text-[#6B6B70]">
          {store.tagline}
        </p>
      </div>
      <div
        className="inline-block px-4 py-1.5 rounded-full text-white text-sm font-bold"
        style={{ backgroundColor: accent }}
      >
        {table.number === '99' ? 'Counter Takeaway' : `Meja ${table.number}`} · {table.area}
      </div>
      <QRCodeCanvas
        value={`${window.location.origin}/${venueId}?meja=${table.number}&token=${table.qrToken}`}
        size={200}
      />
      <div className="space-y-1">
        <p className="text-sm font-bold text-[#0A0A0A]">Scan QR untuk Pesan &amp; Bayar</p>
        <p className="text-xs text-[#6B6B70]">
          Tanpa unduh aplikasi · Pantau antrean langsung dari HP Anda
        </p>
      </div>
      <div className="pt-2 border-t border-[#F4F4F5] flex justify-center">
        <img
          src="/images/pesanin-logo.png"
          alt="Pesan.in"
          className="h-7 w-auto object-contain opacity-90"
        />
      </div>
    </div>
  );
}
