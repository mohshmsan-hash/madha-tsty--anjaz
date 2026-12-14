import React, { useMemo, useState, useEffect } from 'react';
import {
  SlidersHorizontal,
  X,
  Shuffle,
  ArrowUp,
  ChevronLeft,
  Camera,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { CATEGORIES } from '../data/categories';
import { formatPrice } from '../data/currencies';
import { ProductCard } from '../components/ProductCard';
import { StoreFilterPanel } from '../components/StoreFilterPanel';
import { SafeImage } from '../components/SafeImage';

// Deterministic shuffle using randSeed so sort_by=rand feels authentic & reshuffleable
function seededShuffle(items, seed) {
  const arr = [...items];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function StorePage() {
  const {
    filters,
    updateFilters,
    resetFilters,
    randSeed,
    reshuffleRandom,
    currency,
    navigate,
    setVisualSearchOpen,
  } = useStore();

  const [desktopFilterOpen, setDesktopFilterOpen] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(15);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 450);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setVisibleCount(15);
  }, [filters, randSeed]);

  const activeCategory = useMemo(
    () => CATEGORIES.find((c) => c.id === filters.categoryId) || null,
    [filters.categoryId]
  );

  const similarProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === filters.similarToProductId) || null,
    [filters.similarToProductId]
  );

  const filteredProducts = useMemo(() => {
    let list = [...PRODUCTS];

    if (similarProduct) {
      // Prioritize same category or overlapping tags
      list = list
        .filter((p) => p.id !== similarProduct.id)
        .map((p) => {
          let score = 0;
          if (p.categoryId === similarProduct.categoryId) score += 5;
          const overlap = p.tags.filter((t) => similarProduct.tags.includes(t)).length;
          score += overlap * 2;
          return { p, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.p);
      if (list.length < 4) {
        const rest = PRODUCTS.filter((p) => p.id !== similarProduct.id && !list.includes(p));
        list = [...list, ...rest.slice(0, 6)];
      }
      return list;
    }

    if (filters.q.trim()) {
      const q = filters.q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.sku.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q)
      );
    }

    if (filters.categoryId) {
      list = list.filter((p) => p.categoryId === filters.categoryId);
    }

    if (filters.subCategoryId) {
      list = list.filter((p) => p.subCategoryId === filters.subCategoryId);
    }

    if (filters.color) {
      list = list.filter((p) => p.colors?.some((c) => c.name === filters.color));
    }

    if (filters.origin) {
      list = list.filter((p) => p.origin === filters.origin);
    }

    if (filters.freeShippingOnly) {
      list = list.filter((p) => p.freeShipping);
    }

    if (filters.dealsOnly) {
      list = list.filter((p) => p.isDeal);
    }

    list = list.filter(
      (p) => p.salePriceSAR >= filters.minPriceSAR && p.salePriceSAR <= filters.maxPriceSAR
    );

    // Sort
    switch (filters.sortBy) {
      case 'price_asc':
        list.sort((a, b) => a.salePriceSAR - b.salePriceSAR);
        break;
      case 'price_desc':
        list.sort((a, b) => b.salePriceSAR - a.salePriceSAR);
        break;
      case 'newest':
        list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id);
        break;
      case 'bestseller':
        list.sort((a, b) => b.reviewsCount - a.reviewsCount);
        break;
      case 'rand':
      default:
        list = seededShuffle(list, randSeed);
        break;
    }

    return list;
  }, [filters, randSeed, similarProduct]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.q) chips.push({ key: 'q', label: `البحث: ${filters.q}`, clear: () => updateFilters({ q: '' }) });
    if (activeCategory)
      chips.push({
        key: 'cat',
        label: `القسم: ${activeCategory.name}`,
        clear: () => updateFilters({ categoryId: null, subCategoryId: null }),
      });
    if (filters.color)
      chips.push({ key: 'color', label: `اللون: ${filters.color}`, clear: () => updateFilters({ color: null }) });
    if (filters.origin)
      chips.push({ key: 'origin', label: `المصدر: ${filters.origin}`, clear: () => updateFilters({ origin: null }) });
    if (filters.minPriceSAR > 0 || filters.maxPriceSAR < 450)
      chips.push({
        key: 'price',
        label: `السعر: ${formatPrice(filters.minPriceSAR, currency)} - ${formatPrice(filters.maxPriceSAR, currency)}`,
        clear: () => updateFilters({ minPriceSAR: 0, maxPriceSAR: 450 }),
      });
    if (filters.freeShippingOnly)
      chips.push({
        key: 'ship',
        label: 'شحن مجاني',
        clear: () => updateFilters({ freeShippingOnly: false }),
      });
    if (filters.dealsOnly)
      chips.push({ key: 'deals', label: 'العروض والتخفيضات', clear: () => updateFilters({ dealsOnly: false }) });
    return chips;
  }, [filters, activeCategory, currency, updateFilters]);

  const shownProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  return (
    <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 py-3 space-y-3">
      {/* Breadcrumb + Live Store Title */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <button onClick={() => navigate('home')} className="hover:text-[#c47d2b] cursor-pointer">
            الرئيسية
          </button>
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="font-bold text-[#2c140a]">المتجر</span>
          {activeCategory && (
            <>
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="font-bold text-[#c47d2b]">{activeCategory.name}</span>
            </>
          )}
        </div>
        <div className="text-[11px] font-bold text-gray-500 bg-white px-2.5 py-1 rounded-full border border-gray-100">
          عرض <span className="text-[#8c2c16]">{filteredProducts.length}</span> منتج
        </div>
      </div>

      {/* Visual Search Active Banner */}
      {filters.visualSearch && (
        <div className="bg-white rounded-xl p-3 border border-[#c47d2b]/40 shadow-xs flex flex-wrap items-center justify-between gap-3 animate-fade-up">
          <div className="flex items-center gap-3">
            <div className="relative w-14 h-14 rounded-xl overflow-hidden border-2 border-[#c47d2b] shrink-0">
              <SafeImage src={filters.visualSearch.imageUrl} alt="بحث بالصورة" className="w-full h-full object-cover" />
              <span className="absolute inset-1 border border-dashed border-[#ffe5cb] rounded" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#2c140a]">
                <Sparkles className="w-4 h-4 text-[#c47d2b]" />
                <span>نتائج البحث الذكي بالصورة ({filters.visualSearch.label})</span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">
                تمت المطابقة البصرية داخل النطاق المحدد ({filters.visualSearch.crop.xmin}%–{filters.visualSearch.crop.xmax}%)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setVisualSearchOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-[#ffe5cb] text-[#422f1b] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              تغيير الصورة
            </button>
            <button
              onClick={() => updateFilters({ visualSearch: null, categoryId: null })}
              className="px-3 py-1.5 rounded-lg bg-red-50 text-[#d32f2f] text-xs font-bold cursor-pointer"
            >
              حذف الصورة
            </button>
          </div>
        </div>
      )}

      {/* Similar Products Active Banner */}
      {similarProduct && (
        <div className="bg-white rounded-xl p-3 border border-[#c47d2b]/40 shadow-xs flex flex-wrap items-center justify-between gap-3 animate-fade-up">
          <div className="flex items-center gap-3">
            <SafeImage
              src={similarProduct.colors[0]?.image}
              alt={similarProduct.title}
              className="w-12 h-12 rounded-xl object-cover border border-gray-200"
            />
            <div>
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#2c140a]">
                <ScanSearch className="w-4 h-4 text-[#c47d2b]" />
                <span>منتجات مشابهة لـ: {similarProduct.title}</span>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">تم ترتيبها حسب أعلى نسبة تطابق في القسم والمواصفات</p>
            </div>
          </div>
          <button
            onClick={() => updateFilters({ similarToProductId: null })}
            className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 cursor-pointer"
          >
            العودة لكل المتجر
          </button>
        </div>
      )}

      {/* Control Bar (Exact Qafelh Store Bar) */}
      <div className="bg-white rounded-xl p-2.5 shadow-xs border border-gray-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-1.5 bg-[#c47d2b] text-white px-3 py-2 rounded-lg text-xs font-bold cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>الفلتر</span>
            {activeChips.length > 0 && (
              <span className="bg-white text-[#8c2c16] rounded-full px-1.5 text-[10px] font-extrabold">
                {activeChips.length}
              </span>
            )}
          </button>

          {/* Desktop Sidebar Toggle */}
          <button
            onClick={() => setDesktopFilterOpen((v) => !v)}
            className="hidden lg:flex items-center gap-1.5 bg-[#ffe5cb]/75 hover:bg-[#ffe5cb] text-[#422f1b] px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#c47d2b]" />
            <span>{desktopFilterOpen ? 'إخفاء الفلتر' : 'إظهار الفلتر'}</span>
          </button>

          {/* Quick Reshuffle Random Discovery Button */}
          <button
            onClick={reshuffleRandom}
            title="تحديث الترتيب العشوائي واكتشاف منتجات جديدة"
            className={`flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              filters.sortBy === 'rand'
                ? 'border-[#c47d2b] bg-[#ffe5cb]/35 text-[#422f1b]'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5 text-[#c47d2b]" />
            <span className="hidden sm:inline">اكتشف عشوائياً</span>
          </button>
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="wafi-sort" className="text-xs font-bold text-gray-500 hidden sm:inline">
            ترتيب حسب:
          </label>
          <select
            id="wafi-sort"
            value={filters.sortBy}
            onChange={(e) => updateFilters({ sortBy: e.target.value })}
            className="bg-[#f3f4f6] border border-gray-200 rounded-lg px-3 py-2 text-xs font-bold text-gray-800 outline-none focus:border-[#c47d2b] cursor-pointer"
          >
            <option value="rand">عشوائي (الافتراضي)</option>
            <option value="bestseller">الأكثر مبيعاً</option>
            <option value="newest">الأحدث وصولاً</option>
            <option value="price_asc">السعر: من الأقل للأعلى ↑</option>
            <option value="price_desc">السعر: من الأعلى للأقل ↓</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              onClick={chip.clear}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#c47d2b]/40 text-[11px] font-bold text-[#422f1b] hover:bg-red-50 hover:border-red-200 hover:text-[#d32f2f] transition-colors cursor-pointer"
            >
              <span>{chip.label}</span>
              <X className="w-3.5 h-3.5 text-[#d32f2f]" />
            </button>
          ))}
          <button
            onClick={resetFilters}
            className="text-[11px] font-bold text-[#d32f2f] hover:underline px-2 cursor-pointer"
          >
            مسح الكل
          </button>
        </div>
      )}

      {/* Main Content: Sidebar + 2..5 Column Grid */}
      <div className="flex items-start gap-3">
        {/* Desktop Sidebar */}
        {desktopFilterOpen && (
          <aside className="hidden lg:block w-64 shrink-0 sticky top-36">
            <StoreFilterPanel />
          </aside>
        )}

        {/* Product Grid */}
        <div className="flex-1 min-w-0">
          {shownProducts.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 space-y-3">
              <div className="text-4xl">🔍</div>
              <h3 className="text-sm font-extrabold text-[#2c140a]">
                لا توجد منتجات مطابقة لخيارات الفلتر الحالية
              </h3>
              <p className="text-xs text-gray-500">
                جرّب توسيع نطاق السعر أو إزالة أحد الفلاتر لاستعراض جميع منتجات وافي.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-[#c47d2b] text-white text-xs font-bold hover:bg-[#a6661d] cursor-pointer"
              >
                عرض جميع المنتجات
              </button>
            </div>
          ) : (
            <>
              <div
                className={`grid grid-cols-2 sm:grid-cols-3 gap-2.5 ${
                  desktopFilterOpen
                    ? 'lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5'
                    : 'lg:grid-cols-4 xl:grid-cols-5'
                }`}
              >
                {shownProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Load More / End of Feed */}
              <div className="mt-6 text-center">
                {hasMore ? (
                  <button
                    onClick={() => setVisibleCount((c) => c + 15)}
                    className="px-6 py-2.5 rounded-xl bg-white border border-[#c47d2b] text-[#422f1b] hover:bg-[#c47d2b] hover:text-white text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
                  >
                    تحميل المزيد من المنتجات ({filteredProducts.length - visibleCount} متبقي)
                  </button>
                ) : (
                  <p className="text-xs font-medium text-gray-400 py-2">
                    شكرًا لتصفّحك، لا توجد منتجات أخرى لهذا الفلتر.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/55 backdrop-blur-xs flex justify-start"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-[86%] max-w-xs h-full bg-[#f3f4f6] overflow-y-auto p-3 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-extrabold text-[#2c140a]">فلتر المتجر</span>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg bg-white text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <StoreFilterPanel onCloseMobile={() => setMobileFilterOpen(false)} />
            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full mt-3 py-3 rounded-xl bg-[#c47d2b] text-white text-xs font-extrabold cursor-pointer"
            >
              عرض النتائج ({filteredProducts.length})
            </button>
          </div>
        </div>
      )}

      {/* Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="العودة للأعلى"
          className="fixed bottom-20 lg:bottom-8 right-4 z-30 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-lg text-[#422f1b] hover:bg-[#ffe5cb] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
