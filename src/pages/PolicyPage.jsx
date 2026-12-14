import React from 'react';
import { ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { POLICIES } from '../data/policies';

export function PolicyPage() {
  const { route, navigate } = useStore();
  const doc = POLICIES[route.param] || POLICIES.about;

  return (
    <div className="max-w-3xl mx-auto px-3 py-6 space-y-4">
      <button
        onClick={() => navigate('store')}
        className="inline-flex items-center gap-1 text-xs font-bold text-[#c47d2b] hover:underline cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" />
        العودة إلى المتجر
      </button>

      <article className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-4">
        <div className="border-b border-gray-100 pb-4">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#2c140a]">{doc.title}</h1>
          <p className="text-xs sm:text-sm text-[#8c2c16] font-semibold mt-1">{doc.subtitle}</p>
        </div>
        <div className="space-y-3 text-xs sm:text-sm text-gray-700 leading-loose">
          {doc.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </article>
    </div>
  );
}
