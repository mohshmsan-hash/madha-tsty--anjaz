import React from 'react';
import { Home, LayoutGrid, PlayCircle, ShoppingCart, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

// Native app-like 5-tab mobile bottom navigation matching Qafelh's exact tabs
export function MobileBottomNav() {
  const { route, navigate, cartCount } = useStore();

  const tabs = [
    { id: 'home', label: 'الرئيسية', icon: Home },
    { id: 'categories', label: 'الفئات', icon: LayoutGrid },
    { id: 'reels', label: 'ريلز', icon: PlayCircle },
    { id: 'cart', label: 'السلة', icon: ShoppingCart, badge: cartCount },
    { id: 'account', label: 'الحساب', icon: User },
  ];

  return (
    <nav
      aria-label="التنقل السفلي"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      <div className="grid grid-cols-5 h-15">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            route.page === tab.id || (tab.id === 'home' && route.page === 'store');
          return (
            <button
              key={tab.id}
              onClick={() => navigate(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                active ? 'text-[#c47d2b]' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {active && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#c47d2b]" />
              )}
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={active ? 2.3 : 1.7} />
                {tab.badge > 0 && (
                  <span className="absolute -top-1.5 -left-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#8c2c16] text-white text-[9px] font-bold flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
