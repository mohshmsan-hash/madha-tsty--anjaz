import React, { useState, useRef } from 'react';
import { Camera, Upload, Sparkles, X, ScanSearch, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

const SAMPLE_PHOTOS = [
  {
    label: 'حقيبة نسائية',
    categoryId: 'women',
    queryHint: 'حقيبة',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=500&q=80',
  },
  {
    label: 'ساعة ذكية',
    categoryId: 'mobile',
    queryHint: 'ساعة',
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=500&q=80',
  },
  {
    label: 'عطر وعود',
    categoryId: 'perfumes',
    queryHint: 'عطر',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=500&q=80',
  },
  {
    label: 'حذاء رياضي',
    categoryId: 'sports',
    queryHint: 'حذاء',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80',
  },
];

export function VisualSearchModal() {
  const { visualSearchOpen, setVisualSearchOpen, updateFilters, navigate, showToast } = useStore();
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedMeta, setSelectedMeta] = useState({ label: 'صورة مرفوعة', categoryId: null, queryHint: '' });
  const [cropSize, setCropSize] = useState(72); // percentage of box width/height
  const [analyzing, setAnalyzing] = useState(false);
  const fileRef = useRef(null);

  if (!visualSearchOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSelectedImage(url);
    setSelectedMeta({ label: file.name.slice(0, 24), categoryId: null, queryHint: '' });
  };

  const handlePickSample = (sample) => {
    setSelectedImage(sample.image);
    setSelectedMeta({ label: sample.label, categoryId: sample.categoryId, queryHint: sample.queryHint });
  };

  const runVisualSearch = () => {
    if (!selectedImage) return;
    setAnalyzing(true);
    const pad = Math.round((100 - cropSize) / 2);
    setTimeout(() => {
      setAnalyzing(false);
      updateFilters({
        q: '',
        categoryId: selectedMeta.categoryId,
        subCategoryId: null,
        similarToProductId: null,
        visualSearch: {
          imageUrl: selectedImage,
          label: selectedMeta.label,
          categoryId: selectedMeta.categoryId,
          crop: { xmin: pad, ymin: pad, xmax: 100 - pad, ymax: 100 - pad },
        },
      });
      setVisualSearchOpen(false);
      navigate('store');
      showToast('تم تحليل الصورة وإظهار أقرب المنتجات المطابقة ✨');
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3"
      onClick={() => setVisualSearchOpen(false)}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100 bg-gradient-to-l from-[#ffe5cb]/50 to-white">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#c47d2b] text-white flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#2c140a]">البحث الذكي بالصورة</h3>
              <p className="text-[11px] text-gray-500">ارفع صورة أو اختر نموذجاً لتحديد المنتج وإيجاد شبيهه</p>
            </div>
          </div>
          <button
            onClick={() => setVisualSearchOpen(false)}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {!selectedImage ? (
            <>
              <div
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-[#c47d2b]/50 hover:border-[#c47d2b] bg-[#ffe5cb]/15 rounded-2xl p-6 text-center cursor-pointer transition-colors"
              >
                <Upload className="w-10 h-10 text-[#c47d2b] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#422f1b]">اضغط لرفع صورة من جهازك أو الكاميرا</p>
                <p className="text-xs text-gray-500 mt-1">يدعم JPG, PNG, WEBP — البحث الفوري بالذكاء الاصطناعي</p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              <div>
                <p className="text-xs font-bold text-gray-600 mb-2">أو جرّب البحث السريع بصورة جاهزة:</p>
                <div className="grid grid-cols-4 gap-2">
                  {SAMPLE_PHOTOS.map((s) => (
                    <button
                      key={s.label}
                      onClick={() => handlePickSample(s)}
                      className="group relative rounded-xl overflow-hidden border border-gray-200 hover:border-[#c47d2b] aspect-square cursor-pointer"
                    >
                      <SafeImage src={s.image} alt={s.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5">
                        <span className="text-[10px] font-bold text-white block truncate">{s.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {/* Interactive Crop Frame matching Qafelh xmin/ymin/xmax/ymax */}
              <div className="relative rounded-2xl overflow-hidden bg-gray-900 aspect-[4/3] flex items-center justify-center">
                <SafeImage src={selectedImage} alt="معاينة البحث" className="w-full h-full object-cover opacity-85" />
                {/* Dark overlay outside crop box */}
                <div
                  className="absolute border-2 border-[#ffe5cb] rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.42)] transition-all duration-150 pointer-events-none"
                  style={{ width: `${cropSize}%`, height: `${cropSize}%` }}
                >
                  <span className="absolute -top-1 -right-1 w-4 h-4 border-t-4 border-r-4 border-[#c47d2b] rounded-tr" />
                  <span className="absolute -top-1 -left-1 w-4 h-4 border-t-4 border-l-4 border-[#c47d2b] rounded-tl" />
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 border-b-4 border-r-4 border-[#c47d2b] rounded-br" />
                  <span className="absolute -bottom-1 -left-1 w-4 h-4 border-b-4 border-l-4 border-[#c47d2b] rounded-bl" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-medium flex items-center gap-1">
                      <ScanSearch className="w-3 h-3 text-[#ffe5cb]" />
                      نطاق المطابقة
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 bg-gray-50 rounded-xl p-2.5">
                <label className="text-xs font-medium text-gray-700 shrink-0">حجم إطار التحديد:</label>
                <input
                  type="range"
                  min={40}
                  max={92}
                  value={cropSize}
                  onChange={(e) => setCropSize(Number(e.target.value))}
                  className="flex-1 accent-[#c47d2b]"
                />
                <span className="text-xs font-bold text-[#8c2c16] w-9 text-left">{cropSize}%</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={runVisualSearch}
                  disabled={analyzing}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {analyzing ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      جاري تحليل الصورة ومطابقة المنتجات...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      ابحث عن المنتجات المطابقة
                    </>
                  )}
                </button>
                <button
                  onClick={() => setSelectedImage(null)}
                  className="py-2.5 px-3.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                >
                  تغيير الصورة
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
