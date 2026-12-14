import React, { useState, useEffect } from 'react';
import {
  PlayCircle,
  Sparkles,
  ArrowLeft,
  Flame,
  Camera,
  Truck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/categories';
import { PRODUCTS } from '../data/products';
import { REELS } from '../data/reels';
import { formatPrice } from '../data/currencies';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

const HERO_SLIDES = [
  {
    id: 1,
    badge: 'وافي … سوقك الكافي',
    title: 'كل احتياجاتك اليومية بأفضل جودة وأقل سعر تصلك أينما كنت',
    subtitle: 'تسوّق بالتجزئة أو بأسعار الجملة مع توصيل سريع لـ 9 دول وخيار الدفع عند الاستلام.',
    cta: 'تصفح المتجر الآن',
    action: 'store',
    gradient: 'from-[#2c140a] via-[#5c2b14] to-[#c47d2b]',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    badge: 'خصومات تصل إلى 40%',
    title: 'عروض العطور والعود الملكي والعناية الفاخرة',
    subtitle: 'تشكيلة منتقاة بعناية من أفخم العطور والمباخر الذكية ومستحضرات العناية.',
    cta: 'اكتشف العروض',
    action: 'deals',
    gradient: 'from-[#422f1b] via-[#8c2c16] to-[#d97706]',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    badge: 'ميزة جديدة في وافي',
    title: 'ابحث بالصورة أو تسوّق عبر فيديوهات الريلز التفاعلية',
    subtitle: 'ارفع أي صورة لمنتج يعجبك وسنجد لك شبيهه فوراً بأفضل سعر في السوق.',
    cta: 'شاهد الريلز',
    action: 'reels',
    gradient: 'from-slate-900 via-[#422f1b] to-[#c47d2b]',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
  },
];

export function HomePage() {
  const { navigate, openCategoryInStore, setVisualSearchOpen, currency } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length), 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[slideIdx];
  const dealProducts = PRODUCTS.filter((p) => p.isDeal).slice(0, 5);
  const pickedProducts = PRODUCTS.slice(0, 10);

  const handleSlideCta = (action) => {
    if (action === 'deals') openCategoryInStore('deals');
    else if (action === 'reels') navigate('reels');
    else navigate('store');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 py-3 space-y-6">
      {/* Hero Banner Carousel */}
      <section
        className={`relative rounded-2xl overflow-hidden bg-gradient-to-l ${slide.gradient} text-white shadow-md`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center min-h-[250px] sm:min-h-[300px]">
          <div className="lg:col-span-7 p-5 sm:p-8 space-y-3 z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-[#ffe5cb] text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              {slide.badge}
            </span>
            <h1 className="text-xl sm:text-3xl font-extrabold leading-snug">{slide.title}</h1>
            <p className="text-xs sm:text-sm text-amber-50/90 max-w-xl leading-relaxed">{slide.subtitle}</p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                onClick={() => handleSlideCta(slide.action)}
                className="px-5 py-2.5 rounded-xl bg-white text-[#2c140a] hover:bg-[#ffe5cb] text-xs sm:text-sm font-extrabold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>{slide.cta}</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setVisualSearchOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold backdrop-blur-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-4 h-4 text-[#ffe5cb]" />
                <span>بحث بالصورة</span>
              </button>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-5 h-full relative">
            <SafeImage
              src={slide.image}
              alt={slide.title}
              className="w-full h-[300px] object-cover opacity-85 mix-blend-luminosity/20"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-[#2c140a]/70" />
          </div>
        </div>

        {/* Carousel Dots + Arrows */}
        <div className="absolute bottom-3 left-4 flex items-center gap-1.5 z-10">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setSlideIdx(idx)}
              aria-label={`شريحة ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === slideIdx ? 'w-6 bg-[#ffe5cb]' : 'w-2 bg-white/40'
              }`}
            />
          ))}
        </div>
        <div className="hidden sm:flex absolute bottom-3 right-4 items-center gap-1.5 z-10">
          <button
            onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            className="p-1.5 rounded-full bg-black/25 hover:bg-black/45 text-white cursor-pointer"
            aria-label="السابق"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
            className="p-1.5 rounded-full bg-black/25 hover:bg-black/45 text-white cursor-pointer"
            aria-label="التالي"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Visual Categories Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-[#2c140a]">تسوّق حسب القسم</h2>
          <button
            onClick={() => navigate('categories')}
            className="text-xs font-bold text-[#c47d2b] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>جميع الأقسام</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => openCategoryInStore(cat.id)}
              className="group bg-white rounded-xl p-2 border border-gray-100 hover:border-[#c47d2b]/50 hover:shadow-sm transition-all text-center cursor-pointer"
            >
              <div className="relative aspect-square rounded-lg overflow-hidden mb-1.5 bg-gray-100">
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-1 right-1 w-6 h-6 rounded-full bg-white/90 text-xs flex items-center justify-center shadow-xs">
                  {cat.icon}
                </span>
              </div>
              <span className="text-[11px] font-bold text-gray-800 group-hover:text-[#c47d2b] line-clamp-1">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Shoppable Reels Strip (Qafelh signature homepage section) */}
      <section className="bg-gradient-to-l from-[#2c140a] to-[#422f1b] rounded-2xl p-4 sm:p-5 text-white space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlayCircle className="w-6 h-6 text-[#ffe5cb]" />
            <div>
              <h2 className="text-sm sm:text-base font-extrabold">تصفح المنتجات بميزة الريلز</h2>
              <p className="text-[11px] text-amber-100/80">شاهد تفاصيل المنتجات قبل الشراء واطلبها بضغطة زر</p>
            </div>
          </div>
          <button
            onClick={() => navigate('reels')}
            className="px-3.5 py-1.5 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white text-xs font-bold cursor-pointer"
          >
            فتح الريلز
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {REELS.map((reel, idx) => {
            const product = PRODUCTS.find((p) => p.id === reel.productId);
            if (!product) return null;
            return (
              <button
                key={reel.id}
                onClick={() => navigate('reels', idx)}
                className="group relative aspect-[9/14] rounded-xl overflow-hidden bg-black text-right cursor-pointer border border-white/10"
              >
                <SafeImage
                  src={product.colors[0]?.image}
                  alt={product.title}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#c47d2b] text-[9px] font-bold">
                  {reel.badge}
                </span>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white/25 backdrop-blur-xs flex items-center justify-center group-hover:scale-110 transition-transform">
                    <PlayCircle className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="absolute inset-x-2 bottom-2 space-y-0.5">
                  <p className="text-[11px] font-bold line-clamp-2 leading-tight">{product.title}</p>
                  <p className="text-[11px] font-extrabold text-[#ffe5cb]">
                    {formatPrice(product.salePriceSAR, currency)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hot Deals Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#d32f2f]" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#2c140a]">خصومات وتخفيضات اليوم</h2>
          </div>
          <button
            onClick={() => openCategoryInStore('deals')}
            className="text-xs font-bold text-[#c47d2b] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>عرض كل العروض</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {dealProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* "اخترنا لك" Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#c47d2b]" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#2c140a]">اخترنا لك</h2>
          </div>
          <button
            onClick={() => navigate('store')}
            className="px-4 py-1.5 rounded-xl bg-[#c47d2b] text-white text-xs font-bold hover:bg-[#a6661d] cursor-pointer"
          >
            استكشف كل المتجر
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {pickedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
