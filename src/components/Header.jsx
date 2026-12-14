import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Mic,
  Camera,
  PlayCircle,
  Heart,
  ShoppingCart,
  User,
  ChevronDown,
  Smartphone,
  X,
  Truck,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/categories';
import { PRODUCTS } from '../data/products';
import { formatPrice } from '../data/currencies';
import { WafiLogo } from './WafiLogo';
import { SafeImage } from './SafeImage';

export function Header() {
  const {
    route,
    navigate,
    currency,
    setCountryModalOpen,
    setVisualSearchOpen,
    setAppModalOpen,
    filters,
    updateFilters,
    openCategoryInStore,
    cartCount,
    favorites,
    user,
    showToast,
  } = useStore();

  const [searchFocused, setSearchFocused] = useState(false);
  const [listening, setListening] = useState(false);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const suggestions = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [filters.q]);

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('عذراً، متصفحك لا يدعم خاصية التعرف على الصوت — جرّب البحث النصي أو بالصورة', 'info');
      return;
    }
    try {
      const rec = new SpeechRecognition();
      rec.lang = 'ar-SA';
      rec.interimResults = false;
      setListening(true);
      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        updateFilters({ q: spoken, similarToProductId: null, visualSearch: null });
        navigate('store');
        showToast(`تم البحث الصوتي عن: «${spoken}»`);
        setListening(false);
      };
      rec.onerror = () => {
        setListening(false);
        showToast('تعذر التقاط الصوت، حاول مجدداً', 'info');
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
      showToast('تعذر بدء البحث الصوتي', 'info');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchFocused(false);
    if (route.page !== 'store') navigate('store');
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-xs border-b border-gray-100">
      {/* Top Promo & Country Strip */}
      <div className="bg-gradient-to-l from-[#2c140a] via-[#422f1b] to-[#8c2c16] text-white text-[11px] sm:text-xs">
        <div className="max-w-[1440px] mx-auto px-3 py-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <Truck className="w-3.5 h-3.5 text-[#ffe5cb] shrink-0" />
            <span className="truncate font-medium">
              {currency.shippingNote}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setAppModalOpen(true)}
              className="hidden sm:flex items-center gap-1 text-[#ffe5cb] hover:text-white transition-colors cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>تحميل التطبيق</span>
            </button>
            <button
              onClick={() => setCountryModalOpen(true)}
              className="flex items-center gap-1.5 bg-white/12 hover:bg-white/20 px-2 py-0.5 rounded-full transition-colors cursor-pointer"
              title="تغيير البلد والعملة"
            >
              <span>{currency.flag}</span>
              <span className="font-bold">{currency.name}</span>
              <span className="text-[#ffe5cb]">({currency.symbol})</span>
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-[1440px] mx-auto px-3 py-2.5 flex items-center gap-2 sm:gap-4">
        {/* Logo */}
        <button
          onClick={() => navigate('home')}
          className="shrink-0 text-right cursor-pointer hover:opacity-95 transition-opacity"
          aria-label="وافي … سوقك الكافي"
        >
          <WafiLogo />
        </button>

        {/* Smart Search Bar (Text + Voice + Image) */}
        <div ref={searchBoxRef} className="relative flex-1 max-w-2xl">
          <form
            onSubmit={handleSearchSubmit}
            className={`flex items-center bg-[#f3f4f6] rounded-xl border transition-all ${
              searchFocused
                ? 'border-[#c47d2b] bg-white ring-2 ring-[#ffe5cb]'
                : 'border-transparent hover:border-gray-200'
            }`}
          >
            <button
              type="submit"
              className="p-2.5 text-gray-500 hover:text-[#c47d2b] cursor-pointer"
              aria-label="بحث"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <input
              type="text"
              value={filters.q}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                updateFilters({ q: e.target.value, similarToProductId: null });
              }}
              placeholder="ابحث في وافي عن ملابس، عطور، ساعات، إلكترونيات..."
              className="w-full bg-transparent py-2 text-xs sm:text-sm outline-none placeholder:text-gray-400"
            />
            {filters.q && (
              <button
                type="button"
                onClick={() => updateFilters({ q: '' })}
                className="p-1.5 text-gray-400 hover:text-gray-700 cursor-pointer"
                aria-label="مسح البحث"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-0.5 pl-1.5 border-r border-gray-200 mr-1 pr-1">
              <button
                type="button"
                onClick={handleVoiceSearch}
                title="بحث صوتي"
                aria-label="بحث صوتي"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  listening
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'text-gray-500 hover:text-[#c47d2b] hover:bg-[#ffe5cb]/40'
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setVisualSearchOpen(true)}
                title="بحث بصورة (الذكاء الاصطناعي)"
                aria-label="بحث بصورة"
                className="p-2 rounded-lg text-gray-500 hover:text-[#c47d2b] hover:bg-[#ffe5cb]/40 transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Instant Search Dropdown */}
          {searchFocused && (
            <div className="absolute top-full right-0 left-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fade-up">
              <div className="px-3.5 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-500">
                  {filters.q ? `نتائج سريعة لـ «${filters.q}»` : 'الأكثر بحثاً في وافي'}
                </span>
                <button
                  onClick={() => {
                    setSearchFocused(false);
                    setVisualSearchOpen(true);
                  }}
                  className="text-[11px] font-bold text-[#c47d2b] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  جرّب البحث بالصورة
                </button>
              </div>
              {suggestions.length === 0 ? (
                <div className="p-4 text-center text-xs text-gray-500">
                  لا توجد نتائج مطابقة لـ «{filters.q}»
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {suggestions.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSearchFocused(false);
                        navigate('product', p.id);
                      }}
                      className="w-full px-3 py-2 flex items-center gap-3 hover:bg-[#ffe5cb]/25 transition-colors text-right cursor-pointer"
                    >
                      <SafeImage
                        src={p.colors[0]?.image}
                        alt={p.title}
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-800 truncate">{p.title}</p>
                        <p className="text-[11px] font-bold text-[#8c2c16] mt-0.5">
                          {formatPrice(p.salePriceSAR, currency)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <button
            onClick={() => navigate('reels')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              route.page === 'reels'
                ? 'bg-[#8c2c16] text-white shadow-sm'
                : 'bg-[#ffe5cb]/70 text-[#422f1b] hover:bg-[#ffe5cb]'
            }`}
          >
            <PlayCircle className="w-4 h-4 text-[#c47d2b]" />
            <span>تصفح ريلز</span>
          </button>

          <button
            onClick={() => navigate('favorites')}
            className="relative p-2.5 rounded-xl hover:bg-gray-100 text-gray-700 transition-colors cursor-pointer"
            title="المفضلة"
            aria-label="المفضلة"
          >
            <Heart className={`w-5 h-5 ${route.page === 'favorites' ? 'fill-red-500 text-red-500' : ''}`} />
            {favorites.length > 0 && (
              <span className="absolute -top-0.5 -left-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8c2c16] text-white text-[10px] font-bold flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </button>

          <button
            onClick={() => navigate('cart')}
            className="relative p-2.5 rounded-xl hover:bg-gray-100 text-gray-700 transition-colors cursor-pointer"
            title="السلة"
            aria-label="السلة"
          >
            <ShoppingCart className={`w-5 h-5 ${route.page === 'cart' ? 'text-[#c47d2b]' : ''}`} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -left-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#c47d2b] text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => navigate('account')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 hover:border-[#c47d2b] text-xs font-bold text-gray-800 transition-colors cursor-pointer"
          >
            <User className="w-4 h-4 text-[#c47d2b]" />
            <span>{user.loggedIn ? user.name : 'تسجيل الدخول'}</span>
          </button>
        </div>
      </div>

      {/* Category Quick Strip */}
      <div className="border-t border-gray-100 bg-white">
        <div className="max-w-[1440px] mx-auto px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => navigate('home')}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              route.page === 'home'
                ? 'bg-[#422f1b] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            الرئيسية
          </button>
          <button
            onClick={() => {
              updateFilters({ categoryId: null, subCategoryId: null, dealsOnly: false, similarToProductId: null });
              navigate('store');
            }}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              route.page === 'store' && !filters.categoryId && !filters.dealsOnly
                ? 'bg-[#c47d2b] text-white shadow-xs'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            كل الأقسام
          </button>
          {CATEGORIES.map((cat) => {
            const active =
              route.page === 'store' &&
              ((cat.id === 'deals' && filters.dealsOnly) || filters.categoryId === cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => openCategoryInStore(cat.id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#ffe5cb] text-[#422f1b] ring-1 ring-[#c47d2b]/40'
                    : cat.id === 'deals'
                    ? 'text-[#d32f2f] hover:bg-red-50'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
