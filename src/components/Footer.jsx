import React from 'react';
import { ShieldCheck, Truck, CreditCard, RotateCcw, Smartphone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { WafiLogo } from './WafiLogo';

export function Footer() {
  const { navigate, setAppModalOpen, setAssistantOpen } = useStore();

  return (
    <footer className="bg-white border-t border-gray-200 mt-10 pb-20 lg:pb-8">
      {/* Value propositions strip */}
      <div className="border-b border-gray-100 bg-[#ffe5cb]/25">
        <div className="max-w-[1440px] mx-auto px-4 py-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { icon: Truck, title: 'توصيل سريع لأينما كنت', sub: 'شحن لـ 9 أسواق عربية وخليجية' },
            { icon: ShieldCheck, title: 'الدفع عند الاستلام', sub: 'تسوق آمن ومرن بكل راحة بال' },
            { icon: CreditCard, title: 'أسعار التجزئة والجملة', sub: 'خصومات فورية للكميات والمشاريع' },
            { icon: RotateCcw, title: 'استرجاع سهل خلال 14 يوماً', sub: 'ضمان جودة حقيقي على كل طلب' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-white shadow-xs text-[#c47d2b] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#2c140a]">{item.title}</p>
                  <p className="text-[11px] text-gray-500">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-[1440px] mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <WafiLogo />
          <p className="text-xs text-gray-600 leading-relaxed">
            «وافي … سوقك الكافي» منصة إلكترونية متكاملة تقوم بتوفير جميع احتياجاتكم وإيصالها لكم أينما كنتم بأفضل جودة وأقل سعر وأقصر وقت ممكن.
          </p>
          <button
            onClick={() => setAppModalOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#2c140a] text-white text-xs font-bold hover:opacity-90 cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-[#ffe5cb]" />
            <span>تحميل تطبيق وافي للجوال</span>
          </button>
        </div>

        <div>
          <h4 className="text-xs font-extrabold text-[#2c140a] mb-3">روابط مهمة</h4>
          <ul className="space-y-2 text-xs text-gray-600">
            {[
              { key: 'shipping', label: 'الشحن والتوصيل' },
              { key: 'cod', label: 'الدفع عند الاستلام' },
              { key: 'returns', label: 'سياسة الاسترجاع والاستبدال' },
              { key: 'privacy', label: 'سياسة الخصوصية' },
              { key: 'faq', label: 'الأسئلة المتكررة' },
            ].map((link) => (
              <li key={link.key}>
                <button
                  onClick={() => navigate('policy', link.key)}
                  className="hover:text-[#c47d2b] transition-colors cursor-pointer"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold text-[#2c140a] mb-3">عن وافي</h4>
          <ul className="space-y-2 text-xs text-gray-600">
            <li>
              <button onClick={() => navigate('policy', 'about')} className="hover:text-[#c47d2b] cursor-pointer">
                عن وافي … سوقك الكافي
              </button>
            </li>
            <li>
              <button onClick={() => setAssistantOpen(true)} className="hover:text-[#c47d2b] cursor-pointer">
                عن مساعد وافي الذكي
              </button>
            </li>
            <li>
              <button onClick={() => navigate('reels')} className="hover:text-[#c47d2b] cursor-pointer">
                تصفح المنتجات عبر الريلز
              </button>
            </li>
            <li>
              <button onClick={() => navigate('store')} className="hover:text-[#c47d2b] cursor-pointer">
                جميع أقسام المتجر
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-extrabold text-[#2c140a]">ندعم طرق الدفع</h4>
          <div className="flex flex-wrap gap-1.5">
            {['مدى', 'Visa', 'MasterCard', 'Apple Pay', 'STC Pay', 'عند الاستلام'].map((m) => (
              <span
                key={m}
                className="px-2.5 py-1 rounded-lg bg-gray-100 border border-gray-200 text-[11px] font-bold text-gray-700"
              >
                {m}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-gray-400 pt-2">
            وافي … سوقك الكافي © 2026 — جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </footer>
  );
}
