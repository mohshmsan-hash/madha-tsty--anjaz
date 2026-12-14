import React, { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Check, Truck, Flame } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, COLOR_PALETTE } from '../data/categories';
import { formatPrice } from '../data/currencies';

function FilterAccordion({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 py-3 last:border-none">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-xs font-extrabold text-[#2c140a] cursor-pointer"
      >
        <span>{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

export function StoreFilterPanel({ onCloseMobile }) {
  const { filters, updateFilters, resetFilters, currency } = useStore();
  const [expandedCat, setExpandedCat] = useState(filters.categoryId);

  const minVal = filters.minPriceSAR;
  const maxVal = filters.maxPriceSAR;
  const MIN_LIMIT = 0;
  const MAX_LIMIT = 450;

  const leftPct = (minVal / MAX_LIMIT) * 100;
  const rightPct = 100 - (maxVal / MAX_LIMIT) * 100;

  return (
    <div className="bg-white rounded-xl p-3.5 shadow-xs border border-gray-100 space-y-1">
      <div className="flex items-center justify-between pb-2 border-b border-gray-100">
        <h2 className="text-sm font-extrabold text-[#2c140a]">تصفية المنتجات</h2>
        <button
          onClick={() => {
            resetFilters();
            onCloseMobile?.();
          }}
          className="text-[11px] font-bold text-[#c47d2b] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          إعادة تعيين
        </button>
      </div>

      {/* Categories Tree */}
      <FilterAccordion title="الأقسام والتصنيفات" defaultOpen={true}>
        <div className="space-y-1 max-h-60 overflow-y-auto pl-1">
          <button
            onClick={() => {
              updateFilters({ categoryId: null, subCategoryId: null, dealsOnly: false });
              onCloseMobile?.();
            }}
            className={`w-full text-right px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              !filters.categoryId && !filters.dealsOnly
                ? 'bg-[#ffe5cb] text-[#422f1b]'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            كل الأقسام
          </button>

          {CATEGORIES.filter((c) => c.id !== 'deals').map((cat) => {
            const isSelected = filters.categoryId === cat.id;
            const isExpanded = expandedCat === cat.id || isSelected;
            return (
              <div key={cat.id} className="space-y-0.5">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      updateFilters({
                        categoryId: isSelected ? null : cat.id,
                        subCategoryId: null,
                        dealsOnly: false,
                      });
                      setExpandedCat(isSelected ? null : cat.id);
                    }}
                    className={`flex-1 text-right px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#ffe5cb] text-[#422f1b] font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span className="truncate">{cat.name}</span>
                  </button>
                  {cat.children?.length > 0 && (
                    <button
                      onClick={() => setExpandedCat(isExpanded ? null : cat.id)}
                      className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
                      aria-label="عرض الفروع"
                    >
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>

                {isExpanded && cat.children?.length > 0 && (
                  <div className="pr-5 space-y-0.5 border-r-2 border-[#ffe5cb] mr-2">
                    {cat.children.map((sub) => {
                      const subActive = filters.subCategoryId === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => {
                            updateFilters({
                              categoryId: cat.id,
                              subCategoryId: subActive ? null : sub.id,
                              dealsOnly: false,
                            });
                            onCloseMobile?.();
                          }}
                          className={`w-full text-right px-2 py-1 rounded-md text-[11px] transition-colors cursor-pointer ${
                            subActive
                              ? 'bg-[#c47d2b] text-white font-bold'
                              : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                          }`}
                        >
                          {sub.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </FilterAccordion>

      {/* Price Dual-Range Slider (matching Qafelh's MultiRangeSlider) */}
      <FilterAccordion title="السعر" defaultOpen={true}>
        <div className="space-y-3 px-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#8c2c16]">
            <span className="bg-[#f2e0da]/70 px-2 py-0.5 rounded-md">
              من: {formatPrice(minVal, currency)}
            </span>
            <span className="bg-[#f2e0da]/70 px-2 py-0.5 rounded-md">
              إلى: {formatPrice(maxVal, currency)}
            </span>
          </div>

          <div className="relative h-6 flex items-center" dir="ltr">
            <div className="w-full h-1.5 bg-gray-200 rounded-full relative">
              <div
                className="absolute h-full bg-[#c47d2b] rounded-full"
                style={{ left: `${leftPct}%`, right: `${rightPct}%` }}
              />
            </div>
            <input
              type="range"
              min={MIN_LIMIT}
              max={MAX_LIMIT}
              step={5}
              value={minVal}
              onChange={(e) => {
                const v = Math.min(Number(e.target.value), maxVal - 15);
                updateFilters({ minPriceSAR: v });
              }}
              className="wafi-range-input"
              aria-label="الحد الأدنى للسعر"
            />
            <input
              type="range"
              min={MIN_LIMIT}
              max={MAX_LIMIT}
              step={5}
              value={maxVal}
              onChange={(e) => {
                const v = Math.max(Number(e.target.value), minVal + 15);
                updateFilters({ maxPriceSAR: v });
              }}
              className="wafi-range-input"
              aria-label="الحد الأقصى للسعر"
            />
          </div>
        </div>
      </FilterAccordion>

      {/* Color Swatches */}
      <FilterAccordion title="اللون" defaultOpen={true}>
        <div className="flex flex-wrap gap-2">
          {COLOR_PALETTE.map((c) => {
            const active = filters.color === c.name;
            return (
              <button
                key={c.name}
                onClick={() => updateFilters({ color: active ? null : c.name })}
                title={c.name}
                className={`group flex items-center gap-1.5 px-2 py-1 rounded-full border text-[11px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'border-[#c47d2b] bg-[#ffe5cb]/50 text-[#422f1b] font-bold'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full shrink-0 flex items-center justify-center ${
                    c.border ? 'border border-gray-300' : ''
                  }`}
                  style={{ background: c.swatch }}
                >
                  {active && <Check className={`w-2.5 h-2.5 ${c.name === 'أبيض' ? 'text-black' : 'text-white'}`} />}
                </span>
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </FilterAccordion>

      {/* Origin Filter */}
      <FilterAccordion title="مصدر المنتج" defaultOpen={true}>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { val: null, label: 'الكل' },
            { val: 'محلي', label: 'توصيل محلي' },
            { val: 'الصين', label: 'مصانع الصين' },
            { val: 'خارجي', label: 'مستورد خارجي' },
          ].map((o) => {
            const active = filters.origin === o.val;
            return (
              <button
                key={String(o.val)}
                onClick={() => updateFilters({ origin: o.val })}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#c47d2b] bg-[#ffe5cb]/50 text-[#422f1b]'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </FilterAccordion>

      {/* Toggles */}
      <FilterAccordion title="خيارات سريعة" defaultOpen={true}>
        <div className="space-y-2">
          <label className="flex items-center justify-between p-2 rounded-lg bg-gray-50 cursor-pointer">
            <span className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#2e7d32]" />
              شحن مجاني فقط
            </span>
            <input
              type="checkbox"
              checked={filters.freeShippingOnly}
              onChange={(e) => updateFilters({ freeShippingOnly: e.target.checked })}
              className="w-4 h-4 accent-[#c47d2b] cursor-pointer"
            />
          </label>
          <label className="flex items-center justify-between p-2 rounded-lg bg-gray-50 cursor-pointer">
            <span className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#d32f2f]" />
              العروض والتخفيضات
            </span>
            <input
              type="checkbox"
              checked={filters.dealsOnly}
              onChange={(e) => updateFilters({ dealsOnly: e.target.checked })}
              className="w-4 h-4 accent-[#c47d2b] cursor-pointer"
            />
          </label>
        </div>
      </FilterAccordion>
    </div>
  );
}
