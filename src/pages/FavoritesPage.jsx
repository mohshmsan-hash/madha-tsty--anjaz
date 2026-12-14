import React from 'react';
import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { ProductCard } from '../components/ProductCard';

export function FavoritesPage() {
  const { favorites, navigate } = useStore();
  const favProducts = PRODUCTS.filter((p) => favorites.includes(p.id));

  return (
    <div className="max-w-[1440px] mx-auto px-2.5 sm:px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 fill-[#d32f2f] text-[#d32f2f]" />
          <h1 className="text-lg font-extrabold text-[#2c140a]">المفضلة ({favProducts.length})</h1>
        </div>
        <button
          onClick={() => navigate('store')}
          className="text-xs font-bold text-[#c47d2b] hover:underline cursor-pointer"
        >
          تصفح المزيد في المتجر
        </button>
      </div>

      {favProducts.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 space-y-3">
          <Heart className="w-10 h-10 text-gray-300 mx-auto" />
          <h2 className="text-sm font-bold text-gray-800">قائمة المفضلة فارغة</h2>
          <p className="text-xs text-gray-500">اضغط على أيقونة القلب في أي منتج لحفظه هنا والعودة إليه لاحقاً.</p>
          <button
            onClick={() => navigate('store')}
            className="px-5 py-2.5 rounded-xl bg-[#c47d2b] text-white text-xs font-bold cursor-pointer"
          >
            استكشاف المنتجات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5">
          {favProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
