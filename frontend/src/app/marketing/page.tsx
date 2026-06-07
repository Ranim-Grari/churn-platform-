'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tags, Sparkles, ChevronRight, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import AppLayout from '@/components/layout/AppLayout';
import { fetchCategories, generateStrategy } from '@/lib/api';

const CATEGORY_ICONS: Record<string, string> = {
  'Mobile Phone': '📱',
  'Laptop & Accessory': '💻',
  'Fashion': '👗',
  'Grocery': '🛒',
  'Others': '📦',
  'Home Appliance': '🏠',
};

const CATEGORY_COLORS: Record<string, string> = {
  'Mobile Phone': 'from-blue-400 to-cyan-500',
  'Laptop & Accessory': 'from-purple-400 to-violet-500',
  'Fashion': 'from-pink-400 to-rose-500',
  'Grocery': 'from-emerald-400 to-teal-500',
  'Others': 'from-gray-400 to-slate-500',
  'Home Appliance': 'from-amber-400 to-orange-500',
};

export default function MarketingPage() {
  const [categories, setCategories] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [strategy, setStrategy] = useState<{ content: string; aiPowered: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories()
      .then(d => setCategories(d.categories ?? []))
      .catch(() => setCategories(['Mobile Phone', 'Laptop & Accessory', 'Fashion', 'Grocery', 'Others', 'Home Appliance']));
  }, []);

  const handleSelect = async (cat: string, force = false) => {
    if (selected === cat && !force) return;
    setSelected(cat);
    setLoading(true);
    setStrategy(null);
    try {
      const res = await generateStrategy(cat);
      setStrategy({ content: res.strategy, aiPowered: res.ai_powered });
    } catch {
      setStrategy({ content: 'Failed to generate strategy. Ensure the backend is running.', aiPowered: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Tags size={14} className="text-white" />
            </div>
            <h2 className="font-display font-bold text-gray-900">Category Marketing AI</h2>
          </div>
          <p className="text-sm text-gray-500 mb-6">Click a product category to generate an AI-powered retention strategy instantly.</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSelect(cat)}
                className={`cursor-pointer rounded-2xl p-5 border-2 transition-all duration-200 
                  ${selected === cat
                    ? 'border-primary-400 bg-primary-50/60 shadow-glow'
                    : 'border-transparent glass hover:border-gray-200'
                  }`}
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${CATEGORY_COLORS[cat] ?? 'from-gray-400 to-gray-500'} 
                               flex items-center justify-center text-2xl mb-3 shadow-md`}>
                  {CATEGORY_ICONS[cat] ?? '📦'}
                </div>
                <p className="font-semibold text-gray-800 text-sm">{cat}</p>
                <div className="flex items-center gap-1 mt-1 text-primary-500 text-xs font-medium">
                  <span>Get Strategy</span>
                  <ChevronRight size={10} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {(loading || strategy) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-purple-500" />
                  <h3 className="font-display font-bold text-gray-900">
                    AI Strategy{selected ? ` — ${selected}` : ''}
                  </h3>
                  {strategy?.aiPowered && (
                    <span className="px-2 py-0.5 text-xs bg-purple-50 text-purple-600 border border-purple-100 rounded-full font-medium">
                      Powered by Groq
                    </span>
                  )}
                </div>
                {selected && !loading && (
                  <motion.button
                    whileHover={{ rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleSelect(selected, true)}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-400"
                    title="Regenerate"
                  >
                    <RefreshCw size={14} />
                  </motion.button>
                )}
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[100, 80, 90, 70].map((w, i) => (
                    <div key={i} className={`h-3 rounded-full shimmer`} style={{ width: `${w}%` }} />
                  ))}
                </div>
              ) : (
                <div className="prose prose-sm max-w-none text-gray-700 prose-headings:font-display prose-headings:text-gray-900 prose-strong:text-gray-800">
                  <ReactMarkdown>{strategy?.content ?? ''}</ReactMarkdown>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
