import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  X,
  Send,
  RotateCcw,
  Camera,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { formatPrice } from '../data/currencies';
import { SafeImage } from './SafeImage';

const QUICK_STARTERS = [
  { emoji: '🔥', label: 'أفضل المنتجات مبيعاً', prompt: 'رشح لي أفضل المنتجات مبيعاً في وافي' },
  { emoji: '🧴', label: 'استشارة للعناية بالبشرة', prompt: 'أريد استشارة ومنتجات للعناية بالبشرة والشعر' },
  { emoji: '📦', label: 'تتبع طلباتي', prompt: 'أريد تتبع ومتابعة حالة آخر طلب قمت به' },
  { emoji: '👗', label: 'أحدث الأزياء والملابس', prompt: 'أريد استعراض أحدث تشكيلة أزياء وحقائب وعطور' },
];

export function WafiAssistant() {
  const {
    assistantOpen,
    setAssistantOpen,
    currency,
    orders,
    navigate,
    setVisualSearchOpen,
    addToCart,
    showToast,
  } = useStore();

  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'bot',
      text: 'أهلاً بك في وافي … سوقك الكافي! أنا مساعد وافي الذكي، كيف أساعدك اليوم؟ يمكنك سؤالي عن أي منتج، العروض، أسعار الجملة، أو تتبّع طلباتك.',
      products: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState({});
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, assistantOpen]);

  const generateReply = (query) => {
    const q = query.toLowerCase();

    if (q.includes('تتبع') || q.includes('طلب') || q.includes('شحن')) {
      const latest = orders[0];
      if (latest) {
        return {
          text: `آخر طلب لك هو رقم **${latest.id}** بتاريخ ${latest.date}\nالحالة الحالية: **${latest.status}**\nالعنوان: ${latest.address}\nالإجمالي: ${formatPrice(
            latest.totalSAR,
            currency
          )} (${latest.paymentMethod}).`,
          products: [],
        };
      }
      return { text: 'لا توجد طلبات مسجلة حالياً في حسابك. ابدأ التسوق الآن وسأتابع شحنتك لحظة بلحظة!', products: [] };
    }

    if (q.includes('بشرة') || q.includes('شعر') || q.includes('عناية') || q.includes('تجميل')) {
      const picks = PRODUCTS.filter((p) => p.categoryId === 'health' || p.subCategoryId === 'women-makeup').slice(0, 3);
      return {
        text: 'لروتين عناية متكامل ونضارة سريعة، أنصحك بهذه المنتجات الأعلى تقييماً في قسم الصحة والعناية:',
        products: picks,
      };
    }

    if (q.includes('عطر') || q.includes('بخور') || q.includes('عود')) {
      const picks = PRODUCTS.filter((p) => p.categoryId === 'perfumes').slice(0, 3);
      return {
        text: 'إليك أفخم اختيارات قسم العطور والبخور في وافي مع خصومات التجزئة والجملة:',
        products: picks,
      };
    }

    if (q.includes('أزياء') || q.includes('ملابس') || q.includes('حقيبة') || q.includes('جاكيت') || q.includes('هودي')) {
      const picks = PRODUCTS.filter((p) => ['women', 'men', 'teens'].includes(p.categoryId)).slice(0, 3);
      return {
        text: 'إليك أحدث تشكيلة الأزياء والحقائب والأحذية المتوفرة الآن بمقاسات متعددة:',
        products: picks,
      };
    }

    if (q.includes('جملة') || q.includes('كميات')) {
      const picks = PRODUCTS.filter((p) => p.isBestSeller).slice(0, 3);
      return {
        text: 'يوفر وافي تسعيراً تلقائياً للكميات! عند طلب 5+ قطع أو 20+ قطعة ينخفض سعر القطعة فوراً في السلة، كما يمكنك التواصل مباشرة عبر واتساب من صفحة أي منتج للكميات الكبيرة.',
        products: picks,
      };
    }

    if (q.includes('أفضل') || q.includes('مبيع') || q.includes('عروض') || q.includes('خصم')) {
      const picks = PRODUCTS.filter((p) => p.isBestSeller).slice(0, 3);
      return {
        text: 'هذه أبرز المنتجات الأكثر مبيعاً وطلباً اليوم في متجر وافي:',
        products: picks,
      };
    }

    // General keyword match against catalog
    const matched = PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.tags.some((t) => q.includes(t.toLowerCase())) ||
        p.description.toLowerCase().includes(q)
    ).slice(0, 3);

    if (matched.length > 0) {
      return {
        text: `وجدت لك هذه المنتجات المطابقة لبحثك «${query}» بأفضل الأسعار بعملة ${currency.name}:`,
        products: matched,
      };
    }

    return {
      text: 'اخترت لك مجموعة رائعة من أبرز منتجات وافي اليوم! كما يمكنك إرفاق صورة لأي منتج تريده عبر زر الكاميرا وسأجد لك شبيهه فوراً.',
      products: PRODUCTS.slice(0, 3),
    };
  };

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const userMsg = { id: Date.now(), role: 'user', text: clean };
    const reply = generateReply(clean);
    const botMsg = { id: Date.now() + 1, role: 'bot', ...reply };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const resetChat = () => {
    setMessages([
      {
        id: Date.now(),
        role: 'bot',
        text: 'تم بدء محادثة جديدة! أنا مساعد وافي، كيف أساعدك اليوم؟',
        products: [],
      },
    ]);
  };

  return (
    <>
      {/* Floating Assistant Trigger Button */}
      {!assistantOpen && (
        <button
          onClick={() => setAssistantOpen(true)}
          aria-label="فتح مساعد وافي الذكي"
          className="fixed bottom-20 lg:bottom-6 left-4 z-40 flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-gradient-to-l from-[#2c140a] to-[#c47d2b] text-white shadow-xl hover:scale-105 transition-transform cursor-pointer wafi-pulse-ring"
        >
          <Bot className="w-5 h-5 text-[#ffe5cb]" />
          <span className="text-xs font-extrabold hidden sm:inline">مساعد وافي</span>
        </button>
      )}

      {/* Assistant Drawer */}
      {assistantOpen && (
        <div className="fixed bottom-16 lg:bottom-6 left-3 right-3 sm:right-auto sm:w-[390px] z-50 bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[78vh] animate-fade-up">
          {/* Header */}
          <div className="bg-gradient-to-l from-[#2c140a] via-[#422f1b] to-[#c47d2b] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center">
                <Bot className="w-5 h-5 text-[#ffe5cb]" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold flex items-center gap-1">
                  مساعد وافي الذكي
                  <Sparkles className="w-3 h-3 text-[#ffe5cb]" />
                </h3>
                <p className="text-[10px] text-amber-100/90">متصل الآن • يرشّح لك الأفضل فوراً</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={resetChat}
                title="محادثة جديدة"
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setAssistantOpen(false)}
                title="إغلاق"
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#f8f6f2]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-start' : 'items-end'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#c47d2b] text-white rounded-tr-sm'
                      : 'bg-white text-gray-800 border border-gray-100 shadow-xs rounded-tl-sm'
                  }`}
                >
                  {msg.text.replace(/\*\*/g, '')}
                </div>

                {/* Recommended Product Cards inside Chat */}
                {msg.products?.length > 0 && (
                  <div className="w-full space-y-1.5 mt-2">
                    {msg.products.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white rounded-xl p-2 border border-gray-100 shadow-xs flex items-center gap-2.5"
                      >
                        <button
                          onClick={() => {
                            setAssistantOpen(false);
                            navigate('product', p.id);
                          }}
                          className="w-12 h-12 rounded-lg overflow-hidden shrink-0 cursor-pointer"
                        >
                          <SafeImage src={p.colors[0]?.image} alt={p.title} className="w-full h-full object-cover" />
                        </button>
                        <div className="flex-1 min-w-0">
                          <button
                            onClick={() => {
                              setAssistantOpen(false);
                              navigate('product', p.id);
                            }}
                            className="text-right text-[11px] font-bold text-gray-900 hover:text-[#c47d2b] line-clamp-1 cursor-pointer"
                          >
                            {p.title}
                          </button>
                          <p className="text-[11px] font-extrabold text-[#8c2c16]">
                            {formatPrice(p.salePriceSAR, currency)}
                          </p>
                        </div>
                        <button
                          onClick={() => addToCart(p)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#ffe5cb] hover:bg-[#c47d2b] text-[#422f1b] hover:text-white text-[10px] font-extrabold cursor-pointer shrink-0 transition-colors"
                        >
                          أضف
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {msg.role === 'bot' && msg.id !== 1 && (
                  <div className="flex items-center gap-1 mt-1 px-1">
                    <button
                      onClick={() => {
                        setFeedback((f) => ({ ...f, [msg.id]: 'up' }));
                        showToast('شكراً لتقييمك الإيجابي!');
                      }}
                      title="إجابة مفيدة"
                      className={`p-1 rounded cursor-pointer ${
                        feedback[msg.id] === 'up' ? 'text-[#2e7d32]' : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => {
                        setFeedback((f) => ({ ...f, [msg.id]: 'down' }));
                        showToast('شكراً لملاحظتك، سنعمل على التحسين', 'info');
                      }}
                      title="إجابة غير دقيقة"
                      className={`p-1 rounded cursor-pointer ${
                        feedback[msg.id] === 'down' ? 'text-[#d32f2f]' : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))}

            {/* Quick Starters */}
            {messages.length <= 2 && (
              <div className="pt-1 space-y-1.5">
                <p className="text-[11px] font-bold text-gray-500">اقتراحات سريعة للبدء:</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUICK_STARTERS.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => sendMessage(item.prompt)}
                      className="p-2 rounded-xl bg-white hover:bg-[#ffe5cb]/50 border border-gray-200 text-right text-[11px] font-bold text-[#422f1b] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>{item.emoji}</span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 bg-white border-t border-gray-100 flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => {
                setAssistantOpen(false);
                setVisualSearchOpen(true);
              }}
              title="إرفاق صورة للبحث"
              className="p-2 rounded-xl text-gray-500 hover:text-[#c47d2b] hover:bg-gray-100 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب رسالتك لمساعد وافي..."
              className="flex-1 bg-gray-100 rounded-xl px-3 py-2 text-xs outline-none focus:bg-white focus:ring-1 focus:ring-[#c47d2b]"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-[#c47d2b] hover:bg-[#a6661d] text-white cursor-pointer"
              aria-label="إرسال"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
