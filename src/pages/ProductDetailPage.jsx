import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  Heart,
  Share2,
  Copy,
  Star,
  Truck,
  ShieldCheck,
  ShoppingCart,
  Zap,
  Ruler,
  ScanSearch,
  MessageCircle,
  Plus,
  Minus,
  X,
  Layers,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS, getDiscountPercent } from '../data/products';
import { CATEGORIES } from '../data/categories';
import { formatPrice } from '../data/currencies';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

export function ProductDetailPage() {
  const {
    route,
    navigate,
    currency,
    addToCart,
    favorites,
    toggleFavorite,
    setShareTarget,
    findSimilarProducts,
    showToast,
  } = useStore();

  const product = useMemo(
    () => PRODUCTS.find((p) => String(p.id) === String(route.param)) || PRODUCTS[0],
    [route.param]
  );

  const [colorIdx, setColorIdx] = useState(0);
  const [size, setSize] = useState(product.sizes?.[0] || 'قياسي');
  const [qty, setQty] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    setColorIdx(0);
    setSize(product.sizes?.[0] || 'قياسي');
    setQty(1);
  }, [product]);

  const category = CATEGORIES.find((c) => c.id === product.categoryId);
  const isFav = favorites.includes(product.id);
  const discount = getDiscountPercent(product);
  const activeColor = product.colors?.[colorIdx] || product.colors?.[0];

  // Calculate active wholesale tier based on qty
  const activeTier = useMemo(() => {
    let tier = product.wholesaleTiers?.[0] || { minQty: 1, priceSAR: product.salePriceSAR, label: 'قطعة واحدة' };
    for (const t of product.wholesaleTiers || []) {
      if (qty >= t.minQty) tier = t;
    }
    return tier;
  }, [product, qty]);

  const related = useMemo(
    () =>
      PRODUCTS.filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.isBestSeller)).slice(
        0,
        5
      ),
    [product]
  );

  const handleCopySku = () => {
    navigator.clipboard?.writeText(product.sku).catch(() => {});
    showToast(`تم نسخ رمز المنتج: ${product.sku}`);
  };

  const handleDirectBuy = () => {
    addToCart(product, { color: activeColor?.name, size, qty });
    navigate('cart');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 py-4 space-y-6">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
        <button onClick={() => navigate('home')} className="hover:text-[#c47d2b] cursor-pointer">
          الرئيسية
        </button>
        <ChevronLeft className="w-3.5 h-3.5" />
        <button onClick={() => navigate('store')} className="hover:text-[#c47d2b] cursor-pointer">
          المتجر
        </button>
        {category && (
          <>
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="font-semibold text-gray-700">{category.name}</span>
          </>
        )}
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="font-bold text-[#2c140a] truncate max-w-[240px]">{product.title}</span>
      </div>

      {/* Product Main Panel */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-xs border border-gray-100 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#f8f6f2] border border-gray-100">
            <SafeImage
              src={activeColor?.image}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            {discount > 0 && (
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#d32f2f] text-white text-xs font-extrabold">
                وفر {discount}%
              </span>
            )}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              <button
                onClick={() => toggleFavorite(product.id)}
                className="w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center cursor-pointer"
                title={isFav ? 'حذف من المفضلة' : 'إضافة إلى المفضلة'}
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : 'text-gray-700'}`} />
              </button>
              <button
                onClick={() => setShareTarget(product)}
                className="w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-gray-700 cursor-pointer"
                title="مشاركة"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => findSimilarProducts(product)}
                className="w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-gray-700 hover:text-[#c47d2b] cursor-pointer"
                title="بحث عن منتجات مشابهة"
              >
                <ScanSearch className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Thumbnail Selector */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {product.colors.map((c, idx) => (
              <button
                key={c.name}
                onClick={() => setColorIdx(idx)}
                className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                  idx === colorIdx
                    ? 'border-[#c47d2b] ring-2 ring-[#ffe5cb]'
                    : 'border-gray-200 opacity-75 hover:opacity-100'
                }`}
              >
                <SafeImage src={c.image} alt={c.name} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Details & Purchase Controls */}
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="px-2.5 py-0.5 rounded-full bg-[#ffe5cb] text-[#422f1b] font-bold">
                المنتج في: {product.origin}
              </span>
              {product.freeShipping && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#e8f6e9] text-[#2e7d32] font-bold flex items-center gap-1">
                  <Truck className="w-3 h-3" />
                  شحن مجاني
                </span>
              )}
              <button
                onClick={handleCopySku}
                className="px-2.5 py-0.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold flex items-center gap-1 cursor-pointer"
                title="اضغط لنسخ الرمز"
              >
                <span>رمز المنتج: {product.sku}</span>
                <Copy className="w-3 h-3" />
              </button>
            </div>

            <h1 className="text-lg sm:text-2xl font-extrabold text-[#2c140a] leading-snug">
              {product.title}
            </h1>

            <div className="flex items-center gap-3 text-xs text-gray-500">
              <div className="flex items-center gap-1 text-amber-500 font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="text-gray-900">{product.rating}</span>
                <span className="text-gray-400">({product.reviewsCount} تقييم)</span>
              </div>
              <span>•</span>
              <span className="text-[#2e7d32] font-bold">متبقي في المخزون: {product.stock} قطعة</span>
            </div>
          </div>

          {/* Price + Wholesale Tiers Box (Qafelh RETAIL_AT_WHOLESALE feature) */}
          <div className="bg-[#f8f6f2] rounded-2xl p-4 border border-[#ffe5cb] space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-[#8c2c16]">
                  {formatPrice(activeTier.priceSAR, currency)}
                </span>
                {discount > 0 && (
                  <span className="text-sm text-gray-400 line-through">
                    {formatPrice(product.basePriceSAR, currency)}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-[#422f1b]">
                مجموع السعر ({qty} قطعة):{' '}
                <strong className="text-[#8c2c16]">{formatPrice(activeTier.priceSAR * qty, currency)}</strong>
              </span>
            </div>

            {product.wholesaleTiers?.length > 1 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-gray-600 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-[#c47d2b]" />
                  تسعير التجزئة والجملة (توفير تلقائي مع زيادة الكمية):
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {product.wholesaleTiers.map((tier) => {
                    const isCurrent = activeTier.minQty === tier.minQty;
                    return (
                      <button
                        key={tier.minQty}
                        onClick={() => setQty(tier.minQty)}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-white border-[#c47d2b] ring-2 ring-[#ffe5cb]'
                            : 'bg-white/60 border-gray-200 hover:bg-white'
                        }`}
                      >
                        <span className="block text-[10px] font-bold text-gray-500">{tier.label}</span>
                        <span className="block text-xs font-extrabold text-[#8c2c16] mt-0.5">
                          {formatPrice(tier.priceSAR, currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Color Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-700">
                اللون / التشكيلة: <strong className="text-[#2c140a]">{activeColor?.name}</strong>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c, idx) => (
                <button
                  key={c.name}
                  onClick={() => setColorIdx(idx)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    idx === colorIdx
                      ? 'border-[#c47d2b] bg-[#ffe5cb]/45 text-[#422f1b]'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector + Size Guide */}
          {product.sizes?.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-gray-700">المقاس / الخيار:</span>
                <button
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-[#c47d2b] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  دليل المقاسات
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      size === s
                        ? 'border-[#c47d2b] bg-[#c47d2b] text-white'
                        : 'border-gray-200 hover:border-gray-400 text-gray-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Main Purchase Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 text-gray-600 hover:text-black cursor-pointer"
                aria-label="إنقاص الكمية"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-extrabold">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                className="p-3 text-gray-600 hover:text-black cursor-pointer"
                aria-label="زيادة الكمية"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => addToCart(product, { color: activeColor?.name, size, qty })}
              className="flex-1 min-w-[160px] py-3 px-5 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>أضف إلى السلة</span>
            </button>

            <button
              onClick={handleDirectBuy}
              className="flex-1 min-w-[140px] py-3 px-5 rounded-xl bg-[#2c140a] hover:bg-[#422f1b] text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Zap className="w-4 h-4 text-[#ffe5cb]" />
              <span>شراء مباشر</span>
            </button>
          </div>

          {/* Bulk Wholesale WhatsApp Inquiry */}
          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `مرحباً فريق وافي، أريد طلب كميات أكبر بسعر خاص للمنتج:\n${product.title}\nرمز المنتج: ${product.sku}`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 px-4 rounded-xl border border-[#25D366]/50 bg-[#e8f6e9]/60 hover:bg-[#e8f6e9] text-[#1b5e20] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>هل تريد طلب كميات أكبر بسعر خاص؟ استفسار مباشر عبر الواتساب</span>
          </a>

          {/* Description & Specs */}
          <div className="pt-3 border-t border-gray-100 space-y-3">
            <div>
              <h3 className="text-xs font-extrabold text-[#2c140a] mb-1">وصف المنتج</h3>
              <p className="text-xs text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            {product.specs && (
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="bg-gray-50 rounded-xl p-2.5 text-xs">
                    <span className="text-gray-500 block text-[10px]">{k.replace(/_/g, ' ')}</span>
                    <span className="font-bold text-gray-900">{v}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 text-[11px] text-gray-500 bg-[#ffe5cb]/25 rounded-xl p-2.5">
              <ShieldCheck className="w-4 h-4 text-[#2e7d32] shrink-0" />
              <span>ضمان وافي الأصلي • إمكانية الدفع عند الاستلام • استرجاع سهل خلال 14 يوماً</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-[#2c140a]">منتجات قد تعجبك أيضاً</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md p-4 space-y-3 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <h3 className="text-sm font-extrabold text-[#2c140a] flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-[#c47d2b]" />
                دليل المقاسات — وافي
              </h3>
              <button onClick={() => setSizeGuideOpen(false)} className="p-1 rounded-lg hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="bg-[#ffe5cb]/50 text-[#422f1b]">
                  <th className="p-2 border border-gray-100">المقاس</th>
                  <th className="p-2 border border-gray-100">الصدر (سم)</th>
                  <th className="p-2 border border-gray-100">الطول (سم)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['S', '92 - 96', '68'],
                  ['M', '98 - 102', '70'],
                  ['L', '104 - 108', '72'],
                  ['XL', '110 - 116', '75'],
                  ['XXL', '118 - 124', '77'],
                ].map((row) => (
                  <tr key={row[0]} className="border-b border-gray-100">
                    <td className="p-2 font-bold">{row[0]}</td>
                    <td className="p-2 text-gray-600">{row[1]}</td>
                    <td className="p-2 text-gray-600">{row[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[11px] text-gray-500">
              ملاحظة: تم الحصول على هذه البيانات عبر قياس المنتج يدوياً، وقد تتباين القياسات بمقدار 1 إلى 2 سم.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
