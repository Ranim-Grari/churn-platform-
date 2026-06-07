'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ScatterChart, Scatter, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { Award } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { fetchAnalyticsOverview } from '@/lib/api';

const TIER_CONFIG: Record<string, { color: string; bg: string; emoji: string; strategies: string[] }> = {
  Bronze: {
    color: '#CD7F32',
    bg: 'bg-amber-50 border-amber-200',
    emoji: '🥉',
    strategies: [
      'Welcome email series with onboarding tips',
      'First purchase incentive: 10% off next order',
      'Educational content to increase app engagement',
    ],
  },
  Silver: {
    color: '#C0C0C0',
    bg: 'bg-gray-50 border-gray-200',
    emoji: '🥈',
    strategies: [
      'Monthly loyalty points double-up event',
      'Exclusive early access to sales',
      'Free shipping threshold reduction',
    ],
  },
  Gold: {
    color: '#FFD700',
    bg: 'bg-yellow-50 border-yellow-200',
    emoji: '🥇',
    strategies: [
      'Dedicated customer success contact',
      'Quarterly cashback bonus (5% of spend)',
      'Priority support & hassle-free returns',
    ],
  },
  Platinum: {
    color: '#E5E4E2',
    bg: 'bg-purple-50 border-purple-200',
    emoji: '💎',
    strategies: [
      'VIP concierge shopping experience',
      'Annual gift & personalized rewards',
      'Invite-only preview events & beta features',
    ],
  },
};

const CustomDot = (props: any) => {
  const { cx, cy, payload } = props;
  const cfg = TIER_CONFIG[payload.tier];
  return <circle cx={cx} cy={cy} r={5} fill={cfg?.color ?? '#888'} fillOpacity={0.8} stroke="white" strokeWidth={1.5} />;
};

export default function LoyaltyPage() {
  const [scatter, setScatter] = useState<any[]>([]);
  const [selectedTier, setSelectedTier] = useState<string>('Gold');

  useEffect(() => {
    fetchAnalyticsOverview()
      .then(d => setScatter(d.loyalty_scatter ?? []))
      .catch(() => setScatter([]));
  }, []);

  const byTier = (tier: string) => scatter.filter(d => d.tier === tier);

  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chart */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center">
                <Award size={14} className="text-white" />
              </div>
              <h2 className="font-display font-bold text-gray-900">Loyalty Tier Simulator</h2>
            </div>
            <p className="text-xs text-gray-400 mb-6">Hours on App vs. Order Count — grouped by tier</p>

            <ResponsiveContainer width="100%" height={320}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f4ff" />
                <XAxis dataKey="x" name="Hours on App" tick={{ fontSize: 11 }} label={{ value: 'Hours on App / week', position: 'insideBottom', offset: -5, fontSize: 11 }} />
                <YAxis dataKey="y" name="Order Count" tick={{ fontSize: 11 }} label={{ value: 'Order Count', angle: -90, position: 'insideLeft', fontSize: 11 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0]?.payload;
                    return (
                      <div className="glass rounded-xl px-3 py-2 text-xs text-gray-700 shadow-glass">
                        <p className="font-semibold">{TIER_CONFIG[d.tier]?.emoji} {d.tier}</p>
                        <p>Hours: {d.x.toFixed(1)}</p>
                        <p>Orders: {d.y}</p>
                        <p>Cashback: ${d.cashback.toFixed(0)}</p>
                      </div>
                    );
                  }}
                />
                <Legend />
                {Object.keys(TIER_CONFIG).map(tier => (
                  <Scatter
                    key={tier}
                    name={tier}
                    data={byTier(tier)}
                    fill={TIER_CONFIG[tier].color}
                    shape={<CustomDot />}
                    onClick={() => setSelectedTier(tier)}
                    style={{ cursor: 'pointer' }}
                  />
                ))}
              </ScatterChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Side panel */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-4">Tier Strategies</h3>

            <div className="flex flex-wrap gap-2 mb-5">
              {Object.keys(TIER_CONFIG).map(tier => (
                <motion.button
                  key={tier}
                  onClick={() => setSelectedTier(tier)}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className={`px-3 py-1.5 rounded-xl text-sm font-semibold border transition-all
                    ${selectedTier === tier ? TIER_CONFIG[tier].bg + ' opacity-100' : 'bg-white/60 border-gray-100 text-gray-500 opacity-70'}`}
                  style={{ borderColor: selectedTier === tier ? TIER_CONFIG[tier].color : undefined }}
                >
                  {TIER_CONFIG[tier].emoji} {tier}
                </motion.button>
              ))}
            </div>

            <div className={`rounded-xl p-4 border ${TIER_CONFIG[selectedTier]?.bg} mb-4`}>
              <p className="font-bold text-gray-800 mb-1">
                {TIER_CONFIG[selectedTier]?.emoji} {selectedTier} Tier
              </p>
              <p className="text-xs text-gray-500">
                {byTier(selectedTier).length} customers · Avg cashback ${
                  byTier(selectedTier).length > 0
                    ? (byTier(selectedTier).reduce((s, d) => s + d.cashback, 0) / byTier(selectedTier).length).toFixed(0)
                    : '—'
                }
              </p>
            </div>

            <div className="space-y-2">
              {TIER_CONFIG[selectedTier]?.strategies.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-2 text-sm text-gray-600 bg-white/60 rounded-lg px-3 py-2"
                >
                  <span className="text-primary-400 mt-0.5">→</span>
                  {s}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}
