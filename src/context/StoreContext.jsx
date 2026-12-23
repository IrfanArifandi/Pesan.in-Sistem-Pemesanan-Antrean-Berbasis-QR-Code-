import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { VENUE_CONFIGS, isValidVenueId } from '../data/venues';
import { sanitizeId } from '../utils/format';

function storageKeyFor(venueId) {
  return `pesanin_shared_v2_${venueId}`;
}

function cartKeyFor(venueId) {
  return `pesanin_customer_session_v2_${venueId}`;
}

function channelNameFor(venueId) {
  return `pesanin_realtime_v2_${venueId}`;
}

function buildDefaultSharedState(venueId) {
  const cfg = VENUE_CONFIGS[venueId] || VENUE_CONFIGS.cafe;
  return {
    version: 2,
    venueId: cfg.id,
    store: { ...cfg.store },
    menu: cfg.menu.map((m) => ({ ...m })),
    tables: cfg.tables.map((t) => ({ ...t })),
    promos: cfg.promos.map((p) => ({ ...p })),
    beans: (cfg.beans || []).map((b) => ({ ...b })),
    ingredients: (cfg.ingredients || []).map((i) => ({ ...i })),
    events: (cfg.events || []).map((e) => ({ ...e })),
    orders: cfg.createSeedOrders(),
    nextQueueNumber: cfg.defaultNextQueueNumber,
    updatedAt: Date.now(),
  };
}

function loadSharedState(venueId) {
  try {
    const raw = localStorage.getItem(storageKeyFor(venueId));
    if (!raw) return buildDefaultSharedState(venueId);
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.menu) || !Array.isArray(parsed.orders)) {
      return buildDefaultSharedState(venueId);
    }
    return parsed;
  } catch {
    return buildDefaultSharedState(venueId);
  }
}

function loadCustomerSession(venueId, initialTableFromUrl) {
  const cfg = VENUE_CONFIGS[venueId] || VENUE_CONFIGS.cafe;
  const fallbackTable = initialTableFromUrl || cfg.defaultTableNumber || '01';
  const defaultOrderType = cfg.terminology.defaultOrderType || 'dine-in';
  try {
    const raw = localStorage.getItem(cartKeyFor(venueId));
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      tableNumber: initialTableFromUrl || parsed?.tableNumber || fallbackTable,
      customerName: parsed?.customerName || 'Arul',
      orderType: parsed?.orderType || defaultOrderType,
      pax: typeof parsed?.pax === 'number' ? parsed.pax : 2,
      points: typeof parsed?.points === 'number' ? parsed.points : 130,
      favorites: Array.isArray(parsed?.favorites)
        ? parsed.favorites
        : cfg.menu.filter((m) => m.isRecommended).slice(0, 2).map((m) => m.id),
      cart: Array.isArray(parsed?.cart) ? parsed.cart : [],
      promoCode: parsed?.promoCode || null,
      activeOrderId: parsed?.activeOrderId || cfg.defaultActiveOrderId,
      redeemedVouchers: Array.isArray(parsed?.redeemedVouchers) ? parsed.redeemedVouchers : [],
    };
  } catch {
    return {
      tableNumber: fallbackTable,
      customerName: 'Arul',
      orderType: defaultOrderType,
      pax: 2,
      points: 130,
      favorites: cfg.menu.filter((m) => m.isRecommended).slice(0, 2).map((m) => m.id),
      cart: [],
      promoCode: null,
      activeOrderId: cfg.defaultActiveOrderId,
      redeemedVouchers: [],
    };
  }
}

export function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.08, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.26);
    });
  } catch {
    // Audio playback blocked by browser autoplay policy
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ venueId = 'cafe', children }) {
  const safeVenueId = isValidVenueId(venueId) ? venueId : 'cafe';
  const venue = VENUE_CONFIGS[safeVenueId];

  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const tableFromUrl = urlParams.get('meja');

  const [shared, setShared] = useState(() => loadSharedState(safeVenueId));
  const [session, setSession] = useState(() => loadCustomerSession(safeVenueId, tableFromUrl));
  const [toasts, setToasts] = useState([]);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const channelRef = useRef(null);
  const prevOrderCountRef = useRef(shared.orders.length);

  // Sync state when switching venueId
  useEffect(() => {
    const nextShared = loadSharedState(safeVenueId);
    const params = new URLSearchParams(window.location.search);
    const nextSession = loadCustomerSession(safeVenueId, params.get('meja'));
    setShared(nextShared);
    setSession(nextSession);
    prevOrderCountRef.current = nextShared.orders.length;
  }, [safeVenueId]);

  const showToast = useCallback((message, type = 'info') => {
    const id = sanitizeId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const commitShared = useCallback(
    (updater) => {
      setShared((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        const stamped = { ...next, venueId: safeVenueId, updatedAt: Date.now() };
        try {
          localStorage.setItem(storageKeyFor(safeVenueId), JSON.stringify(stamped));
        } catch {
          // Ignore quota error
        }
        try {
          channelRef.current?.postMessage(stamped);
        } catch {
          // Ignore broadcast error
        }
        return stamped;
      });
    },
    [safeVenueId]
  );

  // Persist customer session per venue
  useEffect(() => {
    try {
      localStorage.setItem(cartKeyFor(safeVenueId), JSON.stringify(session));
    } catch {
      // Ignore quota error
    }
  }, [safeVenueId, session]);

  // Real-time sync across tabs per venue
  useEffect(() => {
    let bc = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(channelNameFor(safeVenueId));
      channelRef.current = bc;
      bc.onmessage = (event) => {
        if (event.data && typeof event.data === 'object') {
          setShared(event.data);
        }
      };
    }

    const activeKey = storageKeyFor(safeVenueId);
    const onStorage = (e) => {
      if (e.key === activeKey && e.newValue) {
        try {
          setShared(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      bc?.close();
      channelRef.current = null;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [safeVenueId]);

  // Detect new orders for optional chime
  useEffect(() => {
    if (shared.orders.length > prevOrderCountRef.current && soundEnabled) {
      playNotificationChime();
    }
    prevOrderCountRef.current = shared.orders.length;
  }, [shared.orders.length, soundEnabled]);

  // Customer Cart & Profile Actions
  const setTableNumber = useCallback((num) => {
    setSession((prev) => ({ ...prev, tableNumber: String(num).padStart(2, '0') }));
  }, []);

  const setCustomerName = useCallback((name) => {
    setSession((prev) => ({ ...prev, customerName: name.trim() || 'Tamu' }));
  }, []);

  const setOrderType = useCallback((orderType) => {
    setSession((prev) => ({ ...prev, orderType }));
  }, []);

  const setPax = useCallback((pax) => {
    setSession((prev) => ({ ...prev, pax: Math.max(1, Math.min(20, Number(pax) || 1)) }));
  }, []);

  const toggleFavorite = useCallback((menuId) => {
    setSession((prev) => {
      const exists = prev.favorites.includes(menuId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== menuId)
        : [...prev.favorites, menuId];
      return { ...prev, favorites };
    });
  }, []);

  const addToCart = useCallback(
    ({ menuItem, qty = 1, unitPrice, optionsText = 'Standar', note = '' }) => {
      if (!menuItem.inStock) {
        showToast('Maaf, menu ini sedang habis untuk hari ini.', 'error');
        return;
      }
      setSession((prev) => {
        const key = `${menuItem.id}__${optionsText}__${note.trim()}`;
        const existingIndex = prev.cart.findIndex((c) => c.key === key);
        let nextCart;
        if (existingIndex >= 0) {
          nextCart = prev.cart.map((c, idx) =>
            idx === existingIndex ? { ...c, qty: c.qty + qty } : c
          );
        } else {
          nextCart = [
            ...prev.cart,
            {
              id: sanitizeId('cart'),
              key,
              menuId: menuItem.id,
              station: menuItem.station || null,
              name: menuItem.name,
              image: menuItem.image,
              unitPrice: unitPrice ?? menuItem.price,
              qty,
              optionsText,
              note: note.trim(),
            },
          ];
        }
        return { ...prev, cart: nextCart };
      });
      showToast(`${menuItem.name} ditambahkan ke keranjang`, 'success');
    },
    [showToast]
  );

  const updateCartQty = useCallback((cartItemId, delta) => {
    setSession((prev) => {
      const nextCart = prev.cart
        .map((item) =>
          item.id === cartItemId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0);
      return { ...prev, cart: nextCart };
    });
  }, []);

  const removeFromCart = useCallback((cartItemId) => {
    setSession((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.id !== cartItemId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setSession((prev) => ({ ...prev, cart: [], promoCode: null }));
  }, []);

  const applyPromoCode = useCallback(
    (codeInput, subtotal) => {
      const normalized = codeInput.trim().toUpperCase();
      if (!normalized) {
        setSession((prev) => ({ ...prev, promoCode: null }));
        return { ok: true, message: 'Kode promo dihapus' };
      }
      const promo =
        shared.promos.find((p) => p.code === normalized && p.active) ||
        session.redeemedVouchers.find((v) => v.code === normalized && !v.used);

      if (!promo) {
        return { ok: false, message: 'Kode promo tidak ditemukan atau tidak aktif.' };
      }
      if (promo.minOrder && subtotal < promo.minOrder) {
        return {
          ok: false,
          message: `Minimal belanja untuk promo ini Rp ${promo.minOrder.toLocaleString('id-ID')}.`,
        };
      }
      setSession((prev) => ({ ...prev, promoCode: normalized }));
      showToast(`Promo ${normalized} berhasil dipakai!`, 'success');
      return { ok: true, message: `Promo ${normalized} aktif` };
    },
    [shared.promos, session.redeemedVouchers, showToast]
  );

  const calculateCartSummary = useCallback(() => {
    const subtotal = session.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const servicePercent =
      session.orderType === 'takeaway' ? 0 : shared.store.serviceChargePercent || 0;
    const serviceCharge = Math.round((subtotal * servicePercent) / 100);
    const tax = Math.round((subtotal * (shared.store.taxPercent || 0)) / 100);
    let discount = 0;
    let appliedPromoObj = null;

    if (session.promoCode) {
      const p = shared.promos.find((x) => x.code === session.promoCode && x.active);
      const v = session.redeemedVouchers.find((x) => x.code === session.promoCode && !x.used);
      if (p && (!p.minOrder || subtotal >= p.minOrder)) {
        appliedPromoObj = p;
        discount = p.type === 'percent' ? Math.round((subtotal * p.value) / 100) : p.value;
      } else if (v) {
        appliedPromoObj = v;
        discount = v.discount;
      }
    }

    discount = Math.min(discount, subtotal + tax + serviceCharge);
    const total = Math.max(0, subtotal + tax + serviceCharge - discount);
    const earnedPoints = Math.floor(total / (shared.store.pointsPerRupiah || 5000));
    const totalItems = session.cart.reduce((sum, i) => sum + i.qty, 0);

    return {
      subtotal,
      tax,
      serviceCharge,
      servicePercent,
      discount,
      total,
      earnedPoints,
      totalItems,
      appliedPromoObj,
    };
  }, [
    session.cart,
    session.orderType,
    session.promoCode,
    session.redeemedVouchers,
    shared.promos,
    shared.store.taxPercent,
    shared.store.serviceChargePercent,
    shared.store.pointsPerRupiah,
  ]);

  const placeOrder = useCallback(
    (paymentMethodId, markPaidNow = false) => {
      if (session.cart.length === 0) return null;

      const outOfStockItems = session.cart.filter((ci) => {
        const menuObj = shared.menu.find((m) => m.id === ci.menuId);
        return !menuObj || !menuObj.inStock;
      });
      if (outOfStockItems.length > 0) {
        showToast(
          `${outOfStockItems[0].name} baru saja habis. Hapus dari keranjang untuk lanjut.`,
          'error'
        );
        return { error: 'OUT_OF_STOCK', item: outOfStockItems[0] };
      }

      const { subtotal, tax, serviceCharge, discount, total, earnedPoints } = calculateCartSummary();
      const isCashierPay = paymentMethodId === 'kasir';
      const initialStatus = isCashierPay && !markPaidNow ? 'unpaid' : markPaidNow ? 'pending' : 'unpaid';
      const initialPayStatus = markPaidNow ? 'paid' : 'unpaid';
      const queueNum = shared.nextQueueNumber;
      const orderId = sanitizeId('ord');
      const now = Date.now();

      const newOrder = {
        id: orderId,
        queueNumber: queueNum,
        tableNumber: session.orderType === 'takeaway' ? '99' : session.tableNumber || venue.defaultTableNumber,
        customerName: session.customerName || 'Arul',
        orderType: session.orderType || venue.terminology.defaultOrderType,
        pax: venue.terminology.supportsPax ? session.pax || 2 : undefined,
        status: initialStatus,
        paymentMethod: paymentMethodId,
        paymentStatus: initialPayStatus,
        isPriority: false,
        createdAt: now,
        updatedAt: now,
        items: session.cart.map((c) => ({
          id: sanitizeId('oi'),
          menuId: c.menuId,
          station: c.station || null,
          name: c.name,
          image: c.image,
          unitPrice: c.unitPrice,
          qty: c.qty,
          optionsText: c.optionsText,
          note: c.note,
        })),
        subtotal,
        tax,
        serviceCharge,
        discount,
        total,
        earnedPoints,
        promoCode: session.promoCode,
        rating: null,
      };

      commitShared((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        nextQueueNumber: prev.nextQueueNumber + 1,
      }));

      setSession((prev) => ({
        ...prev,
        cart: [],
        promoCode: null,
        activeOrderId: orderId,
        points: markPaidNow ? prev.points + earnedPoints : prev.points,
        redeemedVouchers: prev.redeemedVouchers.map((v) =>
          v.code === prev.promoCode ? { ...v, used: true } : v
        ),
      }));

      showToast(
        markPaidNow
          ? `Pembayaran berhasil! Antrean #${queueNum} diteruskan.`
          : `Pesanan #${queueNum} dibuat. Selesaikan pembayaran untuk diproses.`,
        'success'
      );

      return { order: newOrder };
    },
    [
      session.cart,
      session.tableNumber,
      session.customerName,
      session.orderType,
      session.pax,
      session.promoCode,
      shared.menu,
      shared.nextQueueNumber,
      venue.defaultTableNumber,
      venue.terminology.defaultOrderType,
      venue.terminology.supportsPax,
      calculateCartSummary,
      commitShared,
      showToast,
    ]
  );

  const confirmOrderPayment = useCallback(
    (orderId) => {
      let pointsEarned = 0;
      commitShared((prev) => ({
        ...prev,
        orders: prev.orders.map((ord) => {
          if (ord.id !== orderId) return ord;
          pointsEarned = ord.paymentStatus === 'paid' ? 0 : ord.earnedPoints || 0;
          return {
            ...ord,
            paymentStatus: 'paid',
            status: ord.status === 'unpaid' ? 'pending' : ord.status,
            updatedAt: Date.now(),
          };
        }),
      }));
      if (pointsEarned > 0) {
        setSession((prev) =>
          prev.activeOrderId === orderId
            ? { ...prev, points: prev.points + pointsEarned }
            : prev
        );
      }
      showToast('Pembayaran terkonfirmasi & diteruskan ke dapur', 'success');
    },
    [commitShared, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId, nextStatus) => {
      commitShared((prev) => ({
        ...prev,
        orders: prev.orders.map((ord) =>
          ord.id === orderId
            ? {
                ...ord,
                status: nextStatus,
                paymentStatus:
                  nextStatus === 'pending' ||
                  nextStatus === 'processing' ||
                  nextStatus === 'ready' ||
                  nextStatus === 'completed'
                    ? 'paid'
                    : ord.paymentStatus,
                updatedAt: Date.now(),
              }
            : ord
        ),
      }));
    },
    [commitShared]
  );

  const toggleOrderPriority = useCallback(
    (orderId) => {
      commitShared((prev) => ({
        ...prev,
        orders: prev.orders.map((ord) =>
          ord.id === orderId ? { ...ord, isPriority: !ord.isPriority } : ord
        ),
      }));
    },
    [commitShared]
  );

  const submitOrderRating = useCallback(
    (orderId, stars) => {
      commitShared((prev) => ({
        ...prev,
        orders: prev.orders.map((ord) =>
          ord.id === orderId ? { ...ord, rating: stars } : ord
        ),
      }));
      showToast('Terima kasih atas penilaian Anda!', 'success');
    },
    [commitShared, showToast]
  );

  const reorderFromPast = useCallback(
    (pastOrder) => {
      let addedCount = 0;
      setSession((prev) => {
        const nextCart = [...prev.cart];
        pastOrder.items.forEach((pi) => {
          const liveMenu = shared.menu.find((m) => m.id === pi.menuId);
          if (liveMenu && liveMenu.inStock) {
            addedCount += pi.qty;
            nextCart.push({
              id: sanitizeId('cart'),
              key: `${pi.menuId}__${pi.optionsText}__${pi.note || ''}`,
              menuId: pi.menuId,
              station: liveMenu.station || null,
              name: liveMenu.name,
              image: liveMenu.image,
              unitPrice: pi.unitPrice,
              qty: pi.qty,
              optionsText: pi.optionsText,
              note: pi.note || '',
            });
          }
        });
        return { ...prev, cart: nextCart };
      });
      if (addedCount > 0) {
        showToast(`${addedCount} item ditambahkan ulang ke keranjang`, 'success');
      } else {
        showToast('Item pada pesanan lalu sedang habis.', 'error');
      }
    },
    [shared.menu, showToast]
  );

  const redeemReward = useCallback(
    (reward) => {
      if (session.points < reward.points) {
        showToast('Poin belum mencukupi untuk menukar reward ini.', 'error');
        return;
      }
      const uniqueCode = `${reward.code}_${Math.floor(10 + Math.random() * 89)}`;
      setSession((prev) => ({
        ...prev,
        points: prev.points - reward.points,
        redeemedVouchers: [
          {
            id: sanitizeId('vch'),
            code: uniqueCode,
            title: reward.title,
            discount: reward.discount,
            used: false,
          },
          ...prev.redeemedVouchers,
        ],
      }));
      showToast(`Reward ditukar! Kode voucher: ${uniqueCode}`, 'success');
    },
    [session.points, showToast]
  );

  const setActiveOrderId = useCallback((id) => {
    setSession((prev) => ({ ...prev, activeOrderId: id }));
  }, []);

  // Admin Operations
  const toggleMenuStock = useCallback(
    (menuId) => {
      commitShared((prev) => ({
        ...prev,
        menu: prev.menu.map((m) => (m.id === menuId ? { ...m, inStock: !m.inStock } : m)),
      }));
    },
    [commitShared]
  );

  const upsertMenuItem = useCallback(
    (itemData) => {
      commitShared((prev) => {
        const exists = prev.menu.some((m) => m.id === itemData.id);
        const menu = exists
          ? prev.menu.map((m) => (m.id === itemData.id ? { ...m, ...itemData } : m))
          : [{ ...itemData, id: sanitizeId('menu') }, ...prev.menu];
        return { ...prev, menu };
      });
      showToast('Menu berhasil disimpan', 'success');
    },
    [commitShared, showToast]
  );

  const deleteMenuItem = useCallback(
    (menuId) => {
      commitShared((prev) => ({
        ...prev,
        menu: prev.menu.filter((m) => m.id !== menuId),
      }));
      showToast('Menu dihapus', 'info');
    },
    [commitShared, showToast]
  );

  const addTable = useCallback(
    ({ number, area, seats, hasPowerOutlet = false }) => {
      const padded = String(number).padStart(2, '0');
      commitShared((prev) => {
        if (prev.tables.some((t) => t.number === padded)) {
          showToast(`Meja ${padded} sudah ada`, 'error');
          return prev;
        }
        return {
          ...prev,
          tables: [
            ...prev.tables,
            {
              id: sanitizeId('tbl'),
              number: padded,
              area: area || 'Indoor',
              seats: Number(seats) || 4,
              qrToken: `sig_m${padded}_${Math.random().toString(36).slice(2, 6)}`,
              tableStatus: safeVenueId === 'restoran' ? 'empty' : undefined,
              currentPax: safeVenueId === 'restoran' ? 0 : undefined,
              hasPowerOutlet: Boolean(hasPowerOutlet),
            },
          ],
        };
      });
      showToast(`Meja ${padded} ditambahkan`, 'success');
    },
    [commitShared, safeVenueId, showToast]
  );

  const deleteTable = useCallback(
    (tableId) => {
      commitShared((prev) => ({
        ...prev,
        tables: prev.tables.filter((t) => t.id !== tableId),
      }));
      showToast('Meja dihapus', 'info');
    },
    [commitShared, showToast]
  );

  // Restoran: update live table status (empty, occupied, reserved, cleaning)
  const updateTableStatus = useCallback(
    (tableId, tableStatus, currentPax) => {
      commitShared((prev) => ({
        ...prev,
        tables: prev.tables.map((t) =>
          t.id === tableId
            ? {
                ...t,
                tableStatus,
                currentPax:
                  typeof currentPax === 'number'
                    ? currentPax
                    : tableStatus === 'empty' || tableStatus === 'cleaning'
                    ? 0
                    : t.currentPax || t.seats,
              }
            : t
        ),
      }));
      showToast('Status meja diperbarui', 'success');
    },
    [commitShared, showToast]
  );

  // Coffee Shop: Bean / Roasting inventory
  const updateBeanStock = useCallback(
    (beanId, deltaKg) => {
      commitShared((prev) => ({
        ...prev,
        beans: (prev.beans || []).map((b) =>
          b.id === beanId
            ? { ...b, stockKg: Math.max(0, Number((b.stockKg + deltaKg).toFixed(1))) }
            : b
        ),
      }));
    },
    [commitShared]
  );

  const addBean = useCallback(
    (beanData) => {
      commitShared((prev) => ({
        ...prev,
        beans: [
          {
            id: sanitizeId('bn'),
            name: beanData.name,
            origin: beanData.origin || 'Lokal Indonesia',
            roast: beanData.roast || 'Medium',
            stockKg: Number(beanData.stockKg) || 1,
            minKg: Number(beanData.minKg) || 1.5,
            roastDate: beanData.roastDate || 'Hari ini',
            active: true,
          },
          ...(prev.beans || []),
        ],
      }));
      showToast('Batch biji kopi ditambahkan', 'success');
    },
    [commitShared, showToast]
  );

  // Restoran: Kitchen ingredients readiness
  const updateIngredientStatus = useCallback(
    (ingId, status, qty) => {
      commitShared((prev) => ({
        ...prev,
        ingredients: (prev.ingredients || []).map((i) =>
          i.id === ingId
            ? { ...i, status, qty: typeof qty === 'number' ? Math.max(0, qty) : i.qty }
            : i
        ),
      }));
      showToast('Status bahan dapur diperbarui', 'info');
    },
    [commitShared, showToast]
  );

  const addIngredient = useCallback(
    (ingData) => {
      const qtyNum = Number(ingData.qty) || 0;
      commitShared((prev) => ({
        ...prev,
        ingredients: [
          {
            id: sanitizeId('ing'),
            name: ingData.name,
            unit: ingData.unit || 'kg',
            qty: qtyNum,
            status: qtyNum === 0 ? 'empty' : qtyNum <= 2 ? 'low' : 'safe',
          },
          ...(prev.ingredients || []),
        ],
      }));
      showToast('Bahan dapur ditambahkan', 'success');
    },
    [commitShared, showToast]
  );

  // Cafe: Events & bundling
  const addEvent = useCallback(
    (evData) => {
      commitShared((prev) => ({
        ...prev,
        events: [
          {
            id: sanitizeId('ev'),
            title: evData.title,
            schedule: evData.schedule,
            zone: evData.zone || 'Indoor',
            note: evData.note || '',
            active: true,
          },
          ...(prev.events || []),
        ],
      }));
      showToast('Event / bundling cafe ditambahkan', 'success');
    },
    [commitShared, showToast]
  );

  const toggleEventActive = useCallback(
    (eventId) => {
      commitShared((prev) => ({
        ...prev,
        events: (prev.events || []).map((ev) =>
          ev.id === eventId ? { ...ev, active: !ev.active } : ev
        ),
      }));
    },
    [commitShared]
  );

  const deleteEvent = useCallback(
    (eventId) => {
      commitShared((prev) => ({
        ...prev,
        events: (prev.events || []).filter((ev) => ev.id !== eventId),
      }));
      showToast('Event dihapus', 'info');
    },
    [commitShared, showToast]
  );

  const addPromo = useCallback(
    (promoData) => {
      commitShared((prev) => ({
        ...prev,
        promos: [{ ...promoData, code: promoData.code.toUpperCase(), active: true }, ...prev.promos],
      }));
      showToast('Promo ditambahkan', 'success');
    },
    [commitShared, showToast]
  );

  const togglePromoActive = useCallback(
    (code) => {
      commitShared((prev) => ({
        ...prev,
        promos: prev.promos.map((p) => (p.code === code ? { ...p, active: !p.active } : p)),
      }));
    },
    [commitShared]
  );

  const updateStoreSettings = useCallback(
    (patch) => {
      commitShared((prev) => ({
        ...prev,
        store: { ...prev.store, ...patch },
      }));
      showToast('Pengaturan usaha diperbarui', 'success');
    },
    [commitShared, showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = buildDefaultSharedState(safeVenueId);
    commitShared(fresh);
    setSession(loadCustomerSession(safeVenueId, venue.defaultTableNumber));
    showToast(`Data demo ${venue.label} direset ke kondisi awal`, 'info');
  }, [commitShared, safeVenueId, venue.defaultTableNumber, venue.label, showToast]);

  const authenticateStaff = useCallback(
    (username, password) => {
      const cleanUser = username.trim().toLowerCase();
      return (
        venue.staffAccounts.find(
          (acc) => acc.username === cleanUser && acc.password === password
        ) || null
      );
    },
    [venue.staffAccounts]
  );

  const currentlyServingOrder = useMemo(() => {
    const ready = shared.orders.find((o) => o.status === 'ready');
    if (ready) return ready;
    return shared.orders.find((o) => o.status === 'processing') || null;
  }, [shared.orders]);

  const activeOrder = useMemo(
    () => shared.orders.find((o) => o.id === session.activeOrderId) || null,
    [shared.orders, session.activeOrderId]
  );

  const value = {
    venueId: safeVenueId,
    venue,
    categories: venue.categories,
    rewards: venue.rewards,
    stations: venue.stations || [],
    store: shared.store,
    menu: shared.menu,
    tables: shared.tables,
    promos: shared.promos,
    beans: shared.beans || [],
    ingredients: shared.ingredients || [],
    events: shared.events || [],
    orders: shared.orders,
    session,
    toasts,
    isOnline,
    soundEnabled,
    setSoundEnabled,
    currentlyServingOrder,
    activeOrder,
    showToast,
    dismissToast,
    setTableNumber,
    setCustomerName,
    setOrderType,
    setPax,
    toggleFavorite,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyPromoCode,
    calculateCartSummary,
    placeOrder,
    confirmOrderPayment,
    updateOrderStatus,
    toggleOrderPriority,
    submitOrderRating,
    reorderFromPast,
    redeemReward,
    setActiveOrderId,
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
    authenticateStaff,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
