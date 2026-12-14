import React, { useState } from 'react';
import { ChevronLeft, LayoutGrid } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { useStore } from '../context/StoreContext';
import { SafeImage } from '../components/SafeImage';

export function CategoriesPage() {
  const { openCategoryInStore } = useStore();
  const [selectedId, setSelectedId] = useState(CATEGORIES[1].id);
  const activeCat = CATEGORIES.find((c) => c.id === selectedId) || CATEGORIES[0];

  return (
    <div className="max-w-[1280px] mx-auto px-2.5 sm:px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-5 h-5 text-[#c47d2b]" />
          <h1 className="text-base sm:text-lg font-extrabold text-[#2c140a]">جميع أقسام وافي (14 قسماً)</h1>
        </div>
      </div>

      {/* App-style Split Categories Browser */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden grid grid-cols-12 min-h-[520px]">
        {/* Right Rail: Main Categories */}
        <div className="col-span-4 sm:col-span-3 bg-[#f8f6f2] border-l border-gray-100 divide-y divide-gray-100 max-h-[640px] overflow-y-auto">
          {CATEGORIES.map((cat) => {
            const active = cat.id === activeCat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedId(cat.id)}
                className={`w-full px-2.5 py-3 text-right flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#8c2c16] font-extrabold border-r-4 border-[#c47d2b]'
                    : 'text-gray-700 hover:bg-white/60 text-xs font-semibold'
                }`}
              >
                <span className="text-base shrink-0">{cat.icon}</span>
                <span className="text-[11px] sm:text-xs leading-tight">{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Left Panel: Banner + Subcategories */}
        <div className="col-span-8 sm:col-span-9 p-4 space-y-4">
          <div className={`relative rounded-2xl overflow-hidden bg-gradient-to-l ${activeCat.accent} text-white p-5 flex items-center justify-between gap-4`}>
            <div className="space-y-1.5 z-10">
              <span className="text-2xl block">{activeCat.icon}</span>
              <h2 className="text-lg font-extrabold">{activeCat.name}</h2>
              <button
                onClick={() => openCategoryInStore(activeCat.id)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-white text-[#2c140a] text-xs font-extrabold cursor-pointer hover:bg-[#ffe5cb]"
              >
                <span>عرض كل منتجات القسم</span>
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>
            <SafeImage
              src={activeCat.image}
              alt={activeCat.name}
              className="hidden sm:block w-28 h-28 rounded-xl object-cover shadow-md border-2 border-white/25"
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-extrabold text-gray-500">الأقسام الفرعية</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {activeCat.children.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => openCategoryInStore(activeCat.id, sub.id)}
                  className="p-3.5 rounded-xl bg-gray-50 hover:bg-[#ffe5cb]/40 border border-gray-100 hover:border-[#c47d2b]/50 flex items-center justify-between text-right transition-all cursor-pointer"
                >
                  <span className="text-xs font-bold text-gray-800">{sub.name}</span>
                  <ChevronLeft className="w-4 h-4 text-[#c47d2b] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
