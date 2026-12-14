import React, { useState } from 'react';
import {
  X,
  Check,
  Globe,
  AlertTriangle,
  Smartphone,
  Copy,
  Share2,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/currencies';

export function GlobalModals() {
  const {
    currency,
    currencies,
    countryModalOpen,
    setCountryModalOpen,
    pendingCurrency,
    setPendingCurrency,
    requestCurrencySwitch,
    confirmCurrencySwitch,
    appModalOpen,
    setAppModalOpen,
    shareTarget,
    setShareTarget,
    toast,
    showToast,
  } = useStore();

  const [copied, setCopied] = useState(false);

  const handleCopyShare = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    showToast('تم نسخ الرابط بنجاح');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      {/* Country & Currency Selector Modal */}
      {countryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3"
          onClick={() => {
            setPendingCurrency(null);
            setCountryModalOpen(false);
          }}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between bg-[#ffe5cb]/35">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#c47d2b]" />
                <h3 className="text-sm font-bold text-[#2c140a]">التوصيل إلى / عملة العرض</h3>
              </div>
              <button
                onClick={() => {
                  setPendingCurrency(null);
                  setCountryModalOpen(false);
                }}
                className="p-1.5 rounded-lg hover:bg-white/70 text-gray-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pendingCurrency ? (
              <div className="p-5 space-y-4 text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#c47d2b] flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900">
                    هل ترغب بالتأكيد على تغيير البلد إلى {pendingCurrency.flag} {pendingCurrency.name}؟
                  </h4>
                  <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                    قد تختلف الأسعار وتكاليف التوصيل من بلد لآخر لاختلاف سياسات الشحن والعملة في كل بلد.
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={confirmCurrencySwitch}
                    className="flex-1 py-2.5 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white text-xs font-bold cursor-pointer"
                  >
                    تأكيد التغيير ({pendingCurrency.symbol})
                  </button>
                  <button
                    onClick={() => setPendingCurrency(null)}
                    className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3">
                <p className="text-[11px] text-gray-500 px-1 pb-2">
                  قد تختلف الأسعار وتكاليف التوصيل من بلد لآخر لاختلاف سياسات كل بلد.
                </p>
                <div className="grid grid-cols-1 gap-1.5 max-h-[60vh] overflow-y-auto">
                  {currencies.map((c) => {
                    const active = c.id === currency.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => requestCurrencySwitch(c)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'border-[#c47d2b] bg-[#ffe5cb]/35 text-[#422f1b]'
                            : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-gray-800'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{c.flag}</span>
                          <div className="text-right">
                            <span className="text-xs font-bold block">{c.name}</span>
                            <span className="text-[10px] text-gray-500">{c.code}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#8c2c16] bg-[#f2e0da] px-2 py-0.5 rounded-md">
                            {c.symbol}
                          </span>
                          {active && <Check className="w-4 h-4 text-[#c47d2b]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Download App Modal */}
      {appModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3"
          onClick={() => setAppModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-[#c47d2b] to-[#8c2c16] text-white p-5 text-center relative">
              <button
                onClick={() => setAppModalOpen(false)}
                className="absolute top-3 left-3 p-1.5 rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <Smartphone className="w-11 h-11 mx-auto mb-2 text-[#ffe5cb]" />
              <h3 className="text-base font-extrabold">تطبيق وافي … سوقك الكافي</h3>
              <p className="text-xs text-amber-100 mt-1">
                لتجربة تسوق أسرع، تنبيهات فورية للعروض، وإضافة التطبيق مباشرة لشاشتك الرئيسية
              </p>
            </div>
            <div className="p-4 space-y-3 text-xs text-gray-700">
              <div className="bg-gray-50 rounded-xl p-3 space-y-1.5">
                <p className="font-bold text-[#2c140a]">تثبيت سريع على هاتفك (PWA):</p>
                <p>1. اضغط على زر المشاركة في المتصفح.</p>
                <p>2. مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».</p>
                <p>3. اضغط على «إضافة (Add)» لتشغيل وافي كتطبيق أصلي.</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    showToast('رابط تطبيق وافي لـ iOS جاهز قريباً!');
                    setAppModalOpen(false);
                  }}
                  className="py-2.5 rounded-xl bg-black text-white font-bold cursor-pointer hover:opacity-90"
                >
                  App Store (iOS)
                </button>
                <button
                  onClick={() => {
                    showToast('رابط تطبيق وافي لـ Android جاهز قريباً!');
                    setAppModalOpen(false);
                  }}
                  className="py-2.5 rounded-xl bg-[#2e7d32] text-white font-bold cursor-pointer hover:opacity-90"
                >
                  Google Play
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {shareTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3"
          onClick={() => setShareTarget(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2 className="w-4 h-4 text-[#c47d2b]" />
                <h3 className="text-sm font-bold">مشاركة المنتج</h3>
              </div>
              <button onClick={() => setShareTarget(null)} className="p-1 rounded-lg hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs font-bold text-gray-900">{shareTarget.title}</p>
                <p className="text-xs font-extrabold text-[#8c2c16] mt-1">
                  السعر: {formatPrice(shareTarget.salePriceSAR, currency)}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `🌟 وافي … سوقك الكافي\n${shareTarget.title}\nالسعر: ${formatPrice(
                      shareTarget.salePriceSAR,
                      currency
                    )}\n${window.location.href}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 rounded-xl bg-[#25D366] text-white text-center hover:opacity-90"
                >
                  واتساب
                </a>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(
                    window.location.href
                  )}&text=${encodeURIComponent(shareTarget.title)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 rounded-xl bg-[#0088cc] text-white text-center hover:opacity-90"
                >
                  تيليجرام
                </a>
                <button
                  onClick={handleCopyShare}
                  className="py-2.5 rounded-xl bg-[#422f1b] text-white flex items-center justify-center gap-1 cursor-pointer hover:opacity-90"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'تم النسخ!' : 'نسخ الرابط'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-up pointer-events-none px-3 w-full max-w-md flex justify-center">
          <div
            className={`px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 ${
              toast.type === 'info'
                ? 'bg-[#2c140a] text-white'
                : 'bg-[#2e7d32] text-white'
            }`}
          >
            {toast.type === 'info' ? (
              <Info className="w-4 h-4 shrink-0 text-[#ffe5cb]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </>
  );
}
