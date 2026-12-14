import React, { useState } from 'react';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  Banknote,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../data/currencies';
import { SafeImage } from '../components/SafeImage';

export function CartPage() {
  const {
    cartDetailed,
    cartSubtotalSAR,
    updateCartQty,
    removeFromCart,
    currency,
    navigate,
    placeOrder,
    showToast,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('الدفع عند الاستلام');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    city: 'الرياض',
    district: '',
    street: '',
  });
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const freeShipThresholdSAR = 199;
  const remainingForFreeShipSAR = Math.max(0, freeShipThresholdSAR - cartSubtotalSAR);
  const hasFreeShip =
    remainingForFreeShipSAR === 0 || cartDetailed.every((i) => i.product.freeShipping);
  const shippingSAR = cartDetailed.length === 0 || hasFreeShip ? 0 : 19;
  const discountSAR = couponApplied ? cartSubtotalSAR * 0.1 : 0;
  const totalSAR = Math.max(0, cartSubtotalSAR - discountSAR + shippingSAR);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponInput.trim().toUpperCase() === 'WAFI10') {
      setCouponApplied(true);
      showToast('تم تفعيل كود الخصم WAFI10 بنسبة 10%!');
    } else {
      showToast('جرّب كود الخصم الترحيبي: WAFI10', 'info');
    }
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.district.trim()) {
      showToast('يرجى إكمال الاسم ورقم الجوال والحي لإتمام الطلب', 'info');
      return;
    }
    const order = placeOrder({
      totalSAR,
      paymentMethod,
      address: `${currency.name} - ${form.city}، حي ${form.district}${form.street ? `، ${form.street}` : ''}`,
    });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-xl mx-auto px-3 py-10">
        <div className="bg-white rounded-3xl p-6 sm:p-8 text-center border border-gray-100 shadow-sm space-y-4 animate-fade-up">
          <div className="w-16 h-16 rounded-full bg-[#e8f6e9] text-[#2e7d32] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-xl font-extrabold text-[#2c140a]">تم تأكيد طلبك بنجاح!</h1>
          <p className="text-xs text-gray-600 leading-relaxed">
            شكراً لتسوقك من <strong>وافي … سوقك الكافي</strong>. رقم طلبك هو{' '}
            <span className="font-extrabold text-[#8c2c16] bg-[#ffe5cb] px-2 py-0.5 rounded">
              {confirmedOrder.id}
            </span>
          </p>
          <div className="bg-gray-50 rounded-2xl p-4 text-right text-xs space-y-1.5">
            <p>
              <span className="text-gray-500">طريقة الدفع:</span>{' '}
              <strong>{confirmedOrder.paymentMethod}</strong>
            </p>
            <p>
              <span className="text-gray-500">عنوان التوصيل:</span>{' '}
              <strong>{confirmedOrder.address}</strong>
            </p>
            <p>
              <span className="text-gray-500">الإجمالي:</span>{' '}
              <strong className="text-[#8c2c16]">{formatPrice(confirmedOrder.totalSAR, currency)}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={() => navigate('account')}
              className="flex-1 py-3 rounded-xl bg-[#c47d2b] text-white text-xs font-extrabold cursor-pointer"
            >
              تتبّع طلبي الآن
            </button>
            <button
              onClick={() => navigate('store')}
              className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-800 text-xs font-bold cursor-pointer"
            >
              متابعة التسوق
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cartDetailed.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-3 py-14 text-center space-y-4">
        <div className="w-20 h-20 rounded-3xl bg-[#ffe5cb]/60 text-[#c47d2b] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="text-lg font-extrabold text-[#2c140a]">سلة التسوق فارغة حالياً</h1>
        <p className="text-xs text-gray-500">
          استكشف آلاف المنتجات والعروض الحصرية في وافي وأضف ما يناسبك إلى السلة.
        </p>
        <button
          onClick={() => navigate('store')}
          className="px-6 py-3 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white text-xs font-extrabold cursor-pointer"
        >
          تصفح المتجر الآن
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-2.5 sm:px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-extrabold text-[#2c140a]">
          سلة التسوق ({cartDetailed.reduce((a, i) => a + i.qty, 0)} منتج)
        </h1>
        <button
          onClick={() => navigate('store')}
          className="text-xs font-bold text-[#c47d2b] hover:underline cursor-pointer"
        >
          إضافة المزيد من المنتجات
        </button>
      </div>

      {/* Free Shipping Progress Banner */}
      <div className="bg-white rounded-xl p-3 border border-[#ffe5cb] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#422f1b]">
          <Truck className="w-4 h-4 text-[#2e7d32] shrink-0" />
          {hasFreeShip ? (
            <span className="text-[#2e7d32]">مبروك! طلبك مؤهل للشحن المجاني السريع 🎉</span>
          ) : (
            <span>
              أضف منتجات بقيمة{' '}
              <strong className="text-[#8c2c16]">{formatPrice(remainingForFreeShipSAR, currency)}</strong>{' '}
              للحصول على شحن مجاني!
            </span>
          )}
        </div>
        <div className="w-full sm:w-48 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#2e7d32] rounded-full transition-all"
            style={{ width: `${Math.min(100, (cartSubtotalSAR / freeShipThresholdSAR) * 100)}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-7 space-y-2.5">
          {cartDetailed.map((item) => (
            <div
              key={item.key}
              className="bg-white rounded-2xl p-3 border border-gray-100 shadow-xs flex gap-3 items-center"
            >
              <button
                onClick={() => navigate('product', item.productId)}
                className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-gray-100 cursor-pointer"
              >
                <SafeImage src={item.image} alt={item.product.title} className="w-full h-full object-cover" />
              </button>

              <div className="flex-1 min-w-0 space-y-1">
                <button
                  onClick={() => navigate('product', item.productId)}
                  className="text-right text-xs sm:text-sm font-bold text-gray-900 hover:text-[#c47d2b] line-clamp-2 cursor-pointer"
                >
                  {item.product.title}
                </button>
                <div className="flex flex-wrap gap-1.5 text-[10px] text-gray-500">
                  <span className="bg-gray-100 px-2 py-0.5 rounded">اللون: {item.color}</span>
                  <span className="bg-gray-100 px-2 py-0.5 rounded">المقاس: {item.size}</span>
                  {item.qty >= 5 && (
                    <span className="bg-[#e8f6e9] text-[#2e7d32] font-bold px-2 py-0.5 rounded">
                      تم تفعيل سعر الكميات
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1 border border-gray-200 rounded-lg bg-gray-50">
                    <button
                      onClick={() => updateCartQty(item.key, item.qty - 1)}
                      className="p-1.5 text-gray-600 hover:text-black cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-xs font-extrabold">{item.qty}</span>
                    <button
                      onClick={() => updateCartQty(item.key, item.qty + 1)}
                      className="p-1.5 text-gray-600 hover:text-black cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-[#8c2c16]">
                      {formatPrice(item.lineTotalSAR, currency)}
                    </span>
                    <button
                      onClick={() => removeFromCart(item.key)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-[#d32f2f] hover:bg-red-50 cursor-pointer"
                      aria-label="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Checkout Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-xs space-y-4">
          <h2 className="text-sm font-extrabold text-[#2c140a] border-b border-gray-100 pb-2">
            إتمام الطلب — الشحن إلى {currency.flag} {currency.name}
          </h2>

          {/* Coupon */}
          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="كود الخصم (جرّب WAFI10)"
                className="w-full pr-9 pl-3 py-2 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#c47d2b]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#422f1b] text-white text-xs font-bold cursor-pointer hover:opacity-90"
            >
              تطبيق
            </button>
          </form>

          {/* Totals */}
          <div className="space-y-2 text-xs border-y border-gray-100 py-3">
            <div className="flex justify-between text-gray-600">
              <span>المجموع الفرعي</span>
              <span className="font-bold">{formatPrice(cartSubtotalSAR, currency)}</span>
            </div>
            {couponApplied && (
              <div className="flex justify-between text-[#2e7d32] font-bold">
                <span>خصم الكود (WAFI10)</span>
                <span>- {formatPrice(discountSAR, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600">
              <span>الشحن والتوصيل</span>
              <span className="font-bold text-[#2e7d32]">
                {shippingSAR === 0 ? 'مجاني' : formatPrice(shippingSAR, currency)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#2c140a] pt-2 border-t border-gray-100">
              <span>الإجمالي النهائي</span>
              <span className="text-[#8c2c16]">{formatPrice(totalSAR, currency)}</span>
            </div>
          </div>

          {/* Delivery & Payment Form */}
          <form onSubmit={handleCheckout} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                placeholder="الاسم الكامل *"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#c47d2b]"
              />
              <input
                type="tel"
                required
                placeholder="رقم الجوال *"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#c47d2b]"
              />
              <input
                type="text"
                required
                placeholder="المدينة *"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#c47d2b]"
              />
              <input
                type="text"
                required
                placeholder="اسم الحي *"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#c47d2b]"
              />
            </div>
            <input
              type="text"
              placeholder="اسم الشارع / وصف إضافي للعنوان (اختياري)"
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-xs outline-none focus:border-[#c47d2b]"
            />

            {/* Payment Method */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-gray-700">طريقة الدفع:</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'الدفع عند الاستلام', icon: Banknote, sub: 'الأكثر اختياراً' },
                  { id: 'بطاقة مدى / فيزا', icon: CreditCard, sub: 'دفع إلكتروني آمن' },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                        active
                          ? 'border-[#c47d2b] bg-[#ffe5cb]/40 text-[#422f1b]'
                          : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#c47d2b] mb-1" />
                      <span className="block text-xs font-bold">{m.id}</span>
                      <span className="block text-[10px] text-gray-500">{m.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white text-sm font-extrabold shadow-sm cursor-pointer transition-colors"
            >
              تأكيد الطلب الآن ({formatPrice(totalSAR, currency)})
            </button>

            <p className="text-[10px] text-gray-400 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2e7d32]" />
              جميع بياناتك مشفرة ومحمية بالكامل
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
