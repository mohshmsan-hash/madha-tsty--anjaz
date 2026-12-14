// Multi-currency & GCC / Arab regional markets matching Qafelh's exact regional coverage
export const CURRENCIES = [
  {
    id: 1,
    name: 'السعودية',
    symbol: 'ر.س',
    code: 'SAR',
    flag: '🇸🇦',
    rateFromSAR: 1,
    fixedDigits: 2,
    isDefault: true,
    shippingNote: 'توصيل سريع خلال 2-5 أيام عمل • الدفع عند الاستلام متاح',
    freeShippingThreshold: 199,
  },
  {
    id: 4,
    name: 'الإمارات',
    symbol: 'د.إ',
    code: 'AED',
    flag: '🇦🇪',
    rateFromSAR: 0.979,
    fixedDigits: 2,
    isDefault: false,
    shippingNote: 'توصيل سريع خلال 1-3 أيام عمل • الدفع عند الاستلام متاح',
    freeShippingThreshold: 190,
  },
  {
    id: 8,
    name: 'عُمان',
    symbol: 'ر.ع',
    code: 'OMR',
    flag: '🇴🇲',
    rateFromSAR: 0.104,
    fixedDigits: 3,
    isDefault: false,
    shippingNote: 'توصيل خلال 3-6 أيام عمل • الدفع عند الاستلام متاح',
    freeShippingThreshold: 20,
  },
  {
    id: 5,
    name: 'الكويت',
    symbol: 'د.ك',
    code: 'KWD',
    flag: '🇰🇼',
    rateFromSAR: 0.0826,
    fixedDigits: 3,
    isDefault: false,
    shippingNote: 'توصيل خلال 2-5 أيام عمل • الدفع عند الاستلام متاح',
    freeShippingThreshold: 16,
  },
  {
    id: 7,
    name: 'قطر',
    symbol: 'ر.ق',
    code: 'QAR',
    flag: '🇶🇦',
    rateFromSAR: 0.973,
    fixedDigits: 2,
    isDefault: false,
    shippingNote: 'توصيل خلال 2-5 أيام عمل • الدفع عند الاستلام متاح',
    freeShippingThreshold: 190,
  },
  {
    id: 6,
    name: 'البحرين',
    symbol: 'د.ب',
    code: 'BHD',
    flag: '🇧🇭',
    rateFromSAR: 0.101,
    fixedDigits: 3,
    isDefault: false,
    shippingNote: 'توصيل خلال 2-5 أيام عمل • الدفع عند الاستلام متاح',
    freeShippingThreshold: 20,
  },
  {
    id: 9,
    name: 'الأردن',
    symbol: 'د.أ',
    code: 'JOD',
    flag: '🇯🇴',
    rateFromSAR: 0.189,
    fixedDigits: 3,
    isDefault: false,
    shippingNote: 'توصيل خلال 4-7 أيام عمل • الدفع عند الاستلام متاح',
    freeShippingThreshold: 38,
  },
  {
    id: 11,
    name: 'اليمن - ر.جديد',
    symbol: 'ر.ي جديد',
    code: 'YEQ',
    flag: '🇾🇪',
    rateFromSAR: 442.6,
    fixedDigits: 0,
    isDefault: false,
    shippingNote: 'توصيل لمختلف المحافظات • خيارات دفع مرنة',
    freeShippingThreshold: 88000,
  },
  {
    id: 10,
    name: 'اليمن - ر.قديم',
    symbol: 'ر.ي قديم',
    code: 'YER',
    flag: '🇾🇪',
    rateFromSAR: 143.1,
    fixedDigits: 0,
    isDefault: false,
    shippingNote: 'توصيل لمختلف المحافظات • خيارات دفع مرنة',
    freeShippingThreshold: 28500,
  },
];

export function convertPrice(priceSAR, currency) {
  const raw = priceSAR * currency.rateFromSAR;
  if (currency.fixedDigits === 0) {
    return Math.round(raw / 25) * 25;
  }
  return Number(raw.toFixed(currency.fixedDigits));
}

export function formatPrice(priceSAR, currency) {
  const val = convertPrice(priceSAR, currency);
  const formatted =
    currency.fixedDigits === 0
      ? val.toLocaleString('en-US')
      : val.toFixed(currency.fixedDigits);
  return `${formatted} ${currency.symbol}`;
}
