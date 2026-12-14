import React, { useState, useEffect } from 'react';
import {
  Heart,
  Share2,
  ShoppingCart,
  ChevronUp,
  ChevronDown,
  Eye,
  ExternalLink,
  CheckCircle2,
  Play,
  Pause,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { REELS } from '../data/reels';
import { PRODUCTS, getDiscountPercent } from '../data/products';
import { formatPrice } from '../data/currencies';
import { SafeImage } from '../components/SafeImage';

export function ReelsPage() {
  const { route, navigate, currency, addToCart, favorites, toggleFavorite, setShareTarget } = useStore();
  const initialIdx = Number.isFinite(Number(route.param))
    ? Math.max(0, Math.min(REELS.length - 1, Number(route.param)))
    : 0;

  const [index, setIndex] = useState(initialIdx);
  const [playing, setPlaying] = useState(true);
  const [likedIds, setLikedIds] = useState([]);
  const [imgCycle, setImgCycle] = useState(0);

  const reel = REELS[index] || REELS[0];
  const product = PRODUCTS.find((p) => p.id === reel.productId) || PRODUCTS[0];
  const isFav = favorites.includes(product.id);
  const isLiked = likedIds.includes(reel.id);
  const discount = getDiscountPercent(product);

  // Smooth auto-showcase across product color photos when playing
  useEffect(() => {
    setImgCycle(0);
  }, [index]);

  useEffect(() => {
    if (!playing || !product?.colors?.length) return;
    const t = setInterval(() => {
      setImgCycle((c) => (c + 1) % product.colors.length);
    }, 3200);
    return () => clearInterval(t);
  }, [playing, product]);

  const goPrev = () => setIndex((i) => (i - 1 + REELS.length) % REELS.length);
  const goNext = () => setIndex((i) => (i + 1) % REELS.length);

  const toggleLike = () => {
    setLikedIds((prev) =>
      prev.includes(reel.id) ? prev.filter((id) => id !== reel.id) : [...prev, reel.id]
    );
  };

  return (
    <div className="max-w-[1100px] mx-auto px-2.5 sm:px-4 py-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-[#2c140a]">ريلز وافي التفاعلي</h1>
          <p className="text-xs text-gray-500">اسحب أو تنقّل بين المقاطع وتسوّق المنتج مباشرة بضغطة زر</p>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#ffe5cb] text-[#422f1b]">
          {index + 1} / {REELS.length}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        {/* Main Vertical Reel Player */}
        <div className="lg:col-span-6 lg:col-start-2 flex justify-center">
          <div className="relative w-full max-w-[390px] aspect-[9/15.5] rounded-3xl overflow-hidden bg-black shadow-2xl border border-gray-800 select-none">
            {/* Animated Visual Stage */}
            <SafeImage
              src={product.colors[imgCycle]?.image || product.colors[0]?.image}
              alt={product.title}
              className={`w-full h-full object-cover transition-all duration-1000 ${
                playing ? 'scale-105' : 'scale-100'
              }`}
            />
            <div className={`absolute inset-0 bg-gradient-to-t ${reel.accentGradient}`} />

            {/* Top Progress Segments */}
            <div className="absolute top-3 inset-x-3 flex gap-1 z-20">
              {product.colors.map((c, idx) => (
                <div key={c.name} className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-[#ffe5cb] transition-all duration-500 ${
                      idx <= imgCycle ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Top Badges */}
            <div className="absolute top-7 inset-x-3 flex items-center justify-between z-20">
              <span className="px-2.5 py-1 rounded-full bg-[#c47d2b] text-white text-[11px] font-bold shadow">
                {reel.badge}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-1 rounded-full bg-black/50 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {reel.views}
                </span>
                <button
                  onClick={() => setPlaying((p) => !p)}
                  className="w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer"
                  aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'}
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Side Action Bar (TikTok/Reels style on Left in RTL) */}
            <div className="absolute left-3 bottom-44 flex flex-col items-center gap-4 z-20 text-white">
              <button onClick={toggleLike} className="flex flex-col items-center gap-0.5 cursor-pointer">
                <div className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs flex items-center justify-center hover:scale-105 transition-transform">
                  <Heart className={`w-5 h-5 ${isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                </div>
                <span className="text-[10px] font-bold">{(reel.likes + (isLiked ? 1 : 0)).toLocaleString()}</span>
              </button>

              <button
                onClick={() => setShareTarget(product)}
                className="flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <div className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs flex items-center justify-center hover:scale-105 transition-transform">
                  <Share2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold">مشاركة</span>
              </button>

              <button
                onClick={() => navigate('product', product.id)}
                className="flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <div className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs flex items-center justify-center hover:scale-105 transition-transform">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold">التفاصيل</span>
              </button>
            </div>

            {/* Bottom Caption + Shoppable Floating Product Card */}
            <div className="absolute inset-x-3 bottom-3 z-20 space-y-2.5 text-white">
              <div className="pl-14 space-y-1.5">
                <h2 className="text-sm font-extrabold leading-snug">{reel.headline}</h2>
                <p className="text-[11px] text-gray-200 line-clamp-2 leading-relaxed">{reel.caption}</p>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {reel.highlights.map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[10px] font-bold text-[#ffe5cb]"
                    >
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              {/* Floating Product Purchase Card */}
              <div className="bg-white/95 backdrop-blur-md text-gray-900 rounded-2xl p-2.5 flex items-center gap-2.5 shadow-xl">
                <SafeImage
                  src={product.colors[0]?.image}
                  alt={product.title}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-gray-200"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-extrabold truncate">{product.title}</p>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-sm font-extrabold text-[#8c2c16]">
                      {formatPrice(product.salePriceSAR, currency)}
                    </span>
                    {discount > 0 && (
                      <span className="text-[10px] text-gray-400 line-through">
                        {formatPrice(product.basePriceSAR, currency)}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => addToCart(product)}
                  className="shrink-0 px-3 py-2.5 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>أضف</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Controls & Playlist Sidebar */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-center lg:justify-start gap-2">
            <button
              onClick={goPrev}
              className="flex-1 lg:flex-none px-4 py-2.5 rounded-xl bg-white border border-gray-200 hover:border-[#c47d2b] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ChevronUp className="w-4 h-4" />
              الريل السابق
            </button>
            <button
              onClick={goNext}
              className="flex-1 lg:flex-none px-4 py-2.5 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
              الريل التالي
            </button>
            <button
              onClick={() => toggleFavorite(product.id)}
              className="p-2.5 rounded-xl bg-white border border-gray-200 hover:border-red-300 cursor-pointer"
              title="حفظ في المفضلة"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
            </button>
          </div>

          <div className="bg-white rounded-2xl p-3 border border-gray-100 space-y-2">
            <h3 className="text-xs font-extrabold text-[#2c140a] px-1">قائمة ريلز المنتجات ({REELS.length})</h3>
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto">
              {REELS.map((r, idx) => {
                const p = PRODUCTS.find((item) => item.id === r.productId);
                if (!p) return null;
                const active = idx === index;
                return (
                  <button
                    key={r.id}
                    onClick={() => setIndex(idx)}
                    className={`w-full p-2 rounded-xl flex items-center gap-2.5 text-right transition-all cursor-pointer ${
                      active
                        ? 'bg-[#ffe5cb]/60 border border-[#c47d2b]'
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <SafeImage
                      src={p.colors[0]?.image}
                      alt={p.title}
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">{p.title}</p>
                      <p className="text-[11px] font-extrabold text-[#8c2c16] mt-0.5">
                        {formatPrice(p.salePriceSAR, currency)}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-gray-400">{r.views}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
