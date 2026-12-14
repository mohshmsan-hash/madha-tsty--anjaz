import React, { useState } from 'react';
import { Heart, ShoppingCart, Star, ScanSearch, Truck, Layers } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/currencies';
import { getDiscountPercent } from '../data/products';
import { SafeImage } from './SafeImage';

export function ProductCard({ product }) {
  const { currency, navigate, addToCart, favorites, toggleFavorite, findSimilarProducts } = useStore();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const isFav = favorites.includes(product.id);
  const discount = getDiscountPercent(product);
  const activeColor = product.colors?.[selectedColorIdx] || product.colors?.[0];
  const minWholesale = product.wholesaleTiers?.[product.wholesaleTiers.length - 1];

  return (
    <article className="group bg-white rounded-xl border border-gray-100 hover:border-[#c47d2b]/45 hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden">
      {/* Image Box */}
      <div className="relative aspect-[4/4.2] bg-[#f8f6f2] overflow-hidden">
        <button
          onClick={() => navigate('product', product.id)}
          className="w-full h-full block cursor-pointer"
          aria-label={product.title}
        >
          <SafeImage
            src={activeColor?.image}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </button>

        {/* Top-Right Badges */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 pointer-events-none">
          {discount > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-[#d32f2f] text-white text-[10px] font-extrabold shadow-xs">
              -{discount}%
            </span>
          )}
          {product.freeShipping && (
            <span className="px-1.5 py-0.5 rounded-md bg-[#2e7d32] text-white text-[9px] font-bold flex items-center gap-0.5 shadow-xs">
              <Truck className="w-2.5 h-2.5" />
              شحن مجاني
            </span>
          )}
        </div>

        {/* Top-Left Action Buttons (Favorite + Similar Visual Search) */}
        <div className="absolute top-2 left-2 flex flex-col gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(product.id);
            }}
            title={isFav ? 'حذف من المفضلة' : 'إضافة إلى المفضلة'}
            aria-label="المفضلة"
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-xs flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 ${
                isFav ? 'fill-[#d32f2f] text-[#d32f2f]' : 'text-gray-600'
              }`}
            />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              findSimilarProducts(product);
            }}
            title="بحث عن منتجات مشابهة"
            aria-label="بحث عن منتجات مشابهة"
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-xs flex items-center justify-center text-gray-600 hover:text-[#c47d2b] transition-transform active:scale-90 cursor-pointer"
          >
            <ScanSearch className="w-4 h-4" />
          </button>
        </div>

        {/* Origin Badge */}
        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-[9px] font-semibold">
          {product.origin}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-2.5 flex-1 flex flex-col gap-1.5">
        {/* Variation Swatches Row (Qafelh signature) */}
        {product.colors?.length > 1 && (
          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((c, idx) => (
              <button
                key={c.name}
                onClick={() => setSelectedColorIdx(idx)}
                title={c.name}
                className={`w-5 h-5 rounded-full border-2 overflow-hidden transition-transform cursor-pointer ${
                  idx === selectedColorIdx
                    ? 'border-[#c47d2b] scale-110 ring-1 ring-[#ffe5cb]'
                    : 'border-gray-200 hover:border-gray-400'
                }`}
                style={{ backgroundColor: c.hex }}
              >
                <span className="sr-only">{c.name}</span>
              </button>
            ))}
            {product.colors.length > 4 && (
              <span className="text-[10px] text-gray-400 font-bold">+{product.colors.length - 4}</span>
            )}
          </div>
        )}

        {/* Title */}
        <button
          onClick={() => navigate('product', product.id)}
          className="text-right text-xs font-bold text-gray-800 hover:text-[#c47d2b] line-clamp-2 leading-snug cursor-pointer min-h-[2.3rem]"
        >
          {product.title}
        </button>

        {/* Rating */}
        <div className="flex items-center justify-between text-[10px] text-gray-500">
          <div className="flex items-center gap-0.5">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="font-bold text-gray-700">{product.rating}</span>
            <span>({product.reviewsCount})</span>
          </div>
          {minWholesale && (
            <span className="inline-flex items-center gap-0.5 text-[#8c2c16] bg-[#f2e0da]/70 px-1.5 py-0.5 rounded font-bold text-[9px]">
              <Layers className="w-2.5 h-2.5" />
              سعر جملة
            </span>
          )}
        </div>

        {/* Prices + Quick Add */}
        <div className="mt-auto pt-1.5 border-t border-gray-50 flex items-end justify-between gap-1.5">
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-extrabold text-[#8c2c16] truncate">
              {formatPrice(product.salePriceSAR, currency)}
            </div>
            {discount > 0 && (
              <div className="text-[10px] text-gray-400 line-through truncate">
                {formatPrice(product.basePriceSAR, currency)}
              </div>
            )}
          </div>

          <button
            onClick={() =>
              addToCart(product, {
                color: activeColor?.name,
                size: product.sizes?.[0],
                qty: 1,
              })
            }
            className="shrink-0 p-2 rounded-lg bg-[#ffe5cb] hover:bg-[#c47d2b] text-[#422f1b] hover:text-white transition-colors cursor-pointer"
            title="أضف إلى السلة"
            aria-label="أضف إلى السلة"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
