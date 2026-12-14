import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { CURRENCIES } from '../data/currencies';
import { PRODUCTS } from '../data/products';

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  CART: 'wafi_cart_v1',
  FAVS: 'wafi_favs_v1',
  CURRENCY: 'wafi_currency_v1',
  ORDERS: 'wafi_orders_v1',
  USER: 'wafi_user_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getTierUnitPriceSAR(product, qty) {
  if (!product?.wholesaleTiers?.length) return product.salePriceSAR;
  let price = product.salePriceSAR;
  for (const tier of product.wholesaleTiers) {
    if (qty >= tier.minQty) {
      price = tier.priceSAR;
    }
  }
  return price;
}

const DEFAULT_ORDERS = [
  {
    id: 'WF-2026-8419',
    date: '2026-12-10',
    status: 'جاري التوصيل',
    step: 3,
    currencyCode: 'SAR',
    totalSAR: 231,
    paymentMethod: 'الدفع عند الاستلام',
    address: 'الرياض، حي العليا، شارع التحلية',
    items: [
      { productId: 10352, title: 'عطر بخوري عود ملكي فاخر 100 مل', qty: 1, unitPriceSAR: 119 },
      { productId: 41002, title: 'ساعة ذكية ألترا شاشة AMOLED', qty: 1, unitPriceSAR: 112 },
    ],
  },
];

export function StoreProvider({ children }) {
  // Parse initial hash
  const [route, setRoute] = useState({ page: 'store', param: null });

  // Currency / Country
  const [currencyId, setCurrencyId] = useState(() => readStorage(STORAGE_KEYS.CURRENCY, 1));
  const [pendingCurrency, setPendingCurrency] = useState(null);
  const currency = useMemo(
    () => CURRENCIES.find((c) => c.id === currencyId) || CURRENCIES[0],
    [currencyId]
  );

  // Filters matching Qafelh's /store?sort_by=rand&order=desc
  const [randSeed, setRandSeed] = useState(() => Math.floor(Math.random() * 10000));
  const [filters, setFilters] = useState({
    q: '',
    categoryId: null,
    subCategoryId: null,
    color: null,
    origin: null, // 'الصين' | 'محلي' | 'خارجي' | null
    minPriceSAR: 0,
    maxPriceSAR: 450,
    freeShippingOnly: false,
    dealsOnly: false,
    sortBy: 'rand', // 'rand' | 'price_asc' | 'price_desc' | 'newest' | 'bestseller'
    similarToProductId: null,
    visualSearch: null, // { imageUrl, label, categoryId, crop: { xmin, ymin, xmax, ymax } }
  });

  // Cart, Favorites, Orders, User
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.CART, []));
  const [favorites, setFavorites] = useState(() => readStorage(STORAGE_KEYS.FAVS, [10352, 41002]));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS));
  const [user, setUser] = useState(() =>
    readStorage(STORAGE_KEYS.USER, {
      loggedIn: false,
      name: 'زائر وافي',
      phone: '',
      email: '',
      city: 'الرياض',
    })
  );

  // Modals & UI drawers
  const [visualSearchOpen, setVisualSearchOpen] = useState(false);
  const [countryModalOpen, setCountryModalOpen] = useState(false);
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [shareTarget, setShareTarget] = useState(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {}
  }, [cart]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVS, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENCY, JSON.stringify(currencyId));
    } catch {}
  }, [currencyId]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {}
  }, [orders]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch {}
  }, [user]);

  // Hash navigation helper
  const navigate = useCallback((page, param = null, extraQuery = '') => {
    setRoute({ page, param });
    let hash = `#/${page}`;
    if (param) hash += `/${encodeURIComponent(param)}`;
    if (extraQuery) hash += `?${extraQuery}`;
    else if (page === 'store') hash += '?sort_by=rand&order=desc';
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Sync hash changes (back/forward browser buttons)
  useEffect(() => {
    const syncFromHash = () => {
      const raw = window.location.hash.replace(/^#\/?/, '');
      if (!raw) {
        setRoute({ page: 'store', param: null });
        return;
      }
      const [pathPart] = raw.split('?');
      const parts = pathPart.split('/').filter(Boolean);
      const page = parts[0] || 'store';
      const param = parts[1] ? decodeURIComponent(parts[1]) : null;
      const valid = ['home', 'store', 'reels', 'product', 'cart', 'favorites', 'account', 'categories', 'policy'];
      setRoute({ page: valid.includes(page) ? page : 'store', param });
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // Cart operations
  const addToCart = useCallback(
    (product, options = {}) => {
      const colorName = options.color || product.colors?.[0]?.name || 'افتراضي';
      const size = options.size || product.sizes?.[0] || 'قياسي';
      const qty = Math.max(1, Number(options.qty) || 1);
      const key = `${product.id}__${colorName}__${size}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            color: colorName,
            size,
            qty,
          },
        ];
      });
      showToast(`تمت إضافة «${product.title.slice(0, 32)}...» إلى السلة`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((key, newQty) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
    } else {
      setCart((prev) => prev.map((i) => (i.key === key ? { ...i, qty: newQty } : i)));
    }
  }, []);

  const removeFromCart = useCallback(
    (key) => {
      setCart((prev) => prev.filter((i) => i.key !== key));
      showToast('تم حذف المنتج من السلة', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const cartDetailed = useMemo(() => {
    return cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        const unitPriceSAR = getTierUnitPriceSAR(product, item.qty);
        const colorObj = product.colors?.find((c) => c.name === item.color) || product.colors?.[0];
        return {
          ...item,
          product,
          unitPriceSAR,
          lineTotalSAR: unitPriceSAR * item.qty,
          image: colorObj?.image,
        };
      })
      .filter(Boolean);
  }, [cart]);

  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.qty, 0), [cart]);
  const cartSubtotalSAR = useMemo(
    () => cartDetailed.reduce((acc, i) => acc + i.lineTotalSAR, 0),
    [cartDetailed]
  );

  const toggleFavorite = useCallback(
    (productId) => {
      setFavorites((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة', exists ? 'info' : 'success');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const placeOrder = useCallback(
    (orderPayload) => {
      const newOrder = {
        id: `WF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().slice(0, 10),
        status: 'تم استلام الطلب وجاري التجهيز',
        step: 1,
        currencyCode: currency.code,
        totalSAR: orderPayload.totalSAR,
        paymentMethod: orderPayload.paymentMethod,
        address: orderPayload.address,
        items: cartDetailed.map((i) => ({
          productId: i.productId,
          title: i.product.title,
          qty: i.qty,
          unitPriceSAR: i.unitPriceSAR,
        })),
      };
      setOrders((prev) => [newOrder, ...prev]);
      clearCart();
      showToast(`تم تأكيد طلبك بنجاح رقم ${newOrder.id}`);
      return newOrder;
    },
    [cartDetailed, clearCart, currency.code, showToast]
  );

  // Filter helpers
  const updateFilters = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      q: '',
      categoryId: null,
      subCategoryId: null,
      color: null,
      origin: null,
      minPriceSAR: 0,
      maxPriceSAR: 450,
      freeShippingOnly: false,
      dealsOnly: false,
      sortBy: 'rand',
      similarToProductId: null,
      visualSearch: null,
    });
    setRandSeed(Math.floor(Math.random() * 10000));
  }, []);

  const openCategoryInStore = useCallback(
    (categoryId, subCategoryId = null) => {
      setFilters((prev) => ({
        ...prev,
        categoryId: categoryId === 'deals' ? null : categoryId,
        subCategoryId,
        dealsOnly: categoryId === 'deals',
        similarToProductId: null,
        visualSearch: null,
      }));
      navigate('store');
    },
    [navigate]
  );

  const findSimilarProducts = useCallback(
    (product) => {
      setFilters((prev) => ({
        ...prev,
        q: '',
        categoryId: null,
        subCategoryId: null,
        color: null,
        similarToProductId: product.id,
        visualSearch: null,
      }));
      navigate('store');
      showToast(`عرض منتجات مشابهة لـ «${product.title.slice(0, 26)}...»`, 'info');
    },
    [navigate, showToast]
  );

  const reshuffleRandom = useCallback(() => {
    setRandSeed(Math.floor(Math.random() * 100000));
    setFilters((prev) => ({ ...prev, sortBy: 'rand' }));
  }, []);

  const requestCurrencySwitch = useCallback(
    (targetCurr) => {
      if (targetCurr.id === currency.id) {
        setCountryModalOpen(false);
        return;
      }
      setPendingCurrency(targetCurr);
    },
    [currency.id]
  );

  const confirmCurrencySwitch = useCallback(() => {
    if (pendingCurrency) {
      setCurrencyId(pendingCurrency.id);
      showToast(`تم تغيير البلد والعملة إلى ${pendingCurrency.name} (${pendingCurrency.symbol})`);
      setPendingCurrency(null);
      setCountryModalOpen(false);
    }
  }, [pendingCurrency, showToast]);

  const value = {
    route,
    navigate,
    currency,
    currencies: CURRENCIES,
    pendingCurrency,
    setPendingCurrency,
    requestCurrencySwitch,
    confirmCurrencySwitch,
    countryModalOpen,
    setCountryModalOpen,
    filters,
    updateFilters,
    resetFilters,
    randSeed,
    reshuffleRandom,
    openCategoryInStore,
    findSimilarProducts,
    cart,
    cartDetailed,
    cartCount,
    cartSubtotalSAR,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    favorites,
    toggleFavorite,
    orders,
    placeOrder,
    user,
    setUser,
    visualSearchOpen,
    setVisualSearchOpen,
    appModalOpen,
    setAppModalOpen,
    shareTarget,
    setShareTarget,
    assistantOpen,
    setAssistantOpen,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
