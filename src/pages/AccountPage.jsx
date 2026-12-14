import React, { useState } from 'react';
import { User, Package, Heart, LogOut, MapPin, CheckCircle2, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/currencies';

const TRACK_STEPS = ['تم استلام الطلب', 'جاري التجهيز', 'خرج للتوصيل', 'تم التسليم'];

export function AccountPage() {
  const { user, setUser, orders, favorites, currency, navigate, showToast } = useStore();
  const [nameInput, setNameInput] = useState(user.name === 'زائر وافي' ? '' : user.name);
  const [phoneInput, setPhoneInput] = useState(user.phone || '');

  const handleLogin = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setUser({ ...user, loggedIn: true, name: nameInput.trim(), phone: phoneInput.trim() });
    showToast(`أهلاً بك يا ${nameInput.trim()} في وافي!`);
  };

  const handleLogout = () => {
    setUser({ loggedIn: false, name: 'زائر وافي', phone: '', email: '', city: 'الرياض' });
    showToast('تم تسجيل الخروج بنجاح', 'info');
  };

  return (
    <div className="max-w-[1100px] mx-auto px-2.5 sm:px-4 py-4 space-y-5">
      {/* Profile / Quick Login */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs">
        {user.loggedIn ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#c47d2b] to-[#8c2c16] text-white flex items-center justify-center text-xl font-extrabold">
                {user.name.slice(0, 1)}
              </div>
              <div>
                <h1 className="text-base font-extrabold text-[#2c140a]">{user.name}</h1>
                <p className="text-xs text-gray-500">
                  {user.phone || 'حساب عميل وافي المميز'} • {currency.flag} {currency.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('favorites')}
                className="px-3.5 py-2 rounded-xl bg-[#ffe5cb]/60 text-[#422f1b] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Heart className="w-4 h-4 text-[#d32f2f]" />
                <span>المفضلة ({favorites.length})</span>
              </button>
              <button
                onClick={handleLogout}
                className="px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-red-50 hover:text-[#d32f2f] text-gray-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>خروج</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-3 max-w-md">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#c47d2b]" />
              <h1 className="text-base font-extrabold text-[#2c140a]">تسجيل الدخول السريع إلى وافي</h1>
            </div>
            <p className="text-xs text-gray-500">
              سجّل اسمك ورقم جوالك لحفظ طلباتك وعناوينك ومتابعة الشحنات بسهولة.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="الاسم *"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#c47d2b]"
              />
              <input
                type="tel"
                placeholder="رقم الجوال (اختياري)"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#c47d2b]"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white text-xs font-extrabold cursor-pointer"
            >
              دخول الآن
            </button>
          </form>
        )}
      </div>

      {/* Orders & Tracking */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-[#c47d2b]" />
          <h2 className="text-base font-extrabold text-[#2c140a]">طلباتي وتتبع الشحنات ({orders.length})</h2>
        </div>

        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2.5">
                <div>
                  <span className="text-xs font-extrabold text-[#2c140a]">طلب رقم {order.id}</span>
                  <span className="text-[11px] text-gray-400 mr-2">بتاريخ {order.date}</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#e8f6e9] text-[#2e7d32] text-[11px] font-extrabold flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" />
                  {order.status}
                </span>
              </div>

              {/* 4-Step Progress Tracker */}
              <div className="grid grid-cols-4 gap-1 pt-1">
                {TRACK_STEPS.map((st, i) => {
                  const done = i + 1 <= order.step;
                  return (
                    <div key={st} className="text-center space-y-1">
                      <div
                        className={`h-1.5 rounded-full ${
                          done ? 'bg-[#c47d2b]' : 'bg-gray-200'
                        }`}
                      />
                      <span
                        className={`text-[10px] block font-bold ${
                          done ? 'text-[#422f1b]' : 'text-gray-400'
                        }`}
                      >
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="bg-gray-50 rounded-xl p-3 text-xs space-y-1">
                {order.items.map((it, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-gray-700 font-semibold truncate">
                      {it.title} × {it.qty}
                    </span>
                    <span className="font-bold text-gray-900 shrink-0">
                      {formatPrice(it.unitPriceSAR * it.qty, currency)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#c47d2b]" />
                  {order.address}
                </span>
                <span className="flex items-center gap-1 font-extrabold text-[#8c2c16]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2e7d32]" />
                  الإجمالي: {formatPrice(order.totalSAR, currency)} ({order.paymentMethod})
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
