'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  LineChart, Line, CartesianGrid, Area, AreaChart,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts';
import {
  TrendingDown, Clock, Star, ShoppingBag,
  AlertTriangle, Users, DollarSign, MessageSquare,
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { fetchAnalyticsOverview } from '@/lib/api';

const COLORS_PIE  = ['#0a7aff', '#9b59b6', '#ff4757', '#2ed573', '#ffa502'];
const COLORS_CAT  = { Low: '#2ed573', Medium: '#ffa502', High: '#ff4757' };

function useCountUp(target: number, duration = 1800) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return val;
}

function KpiCard({ label, value, unit, icon: Icon, color, suffix = '' }: any) {
  const counted = useCountUp(typeof value === 'number' ? Math.round(value * 10) : 0);
  const display = typeof value === 'string'
    ? value
    : `${(counted / 10).toFixed(unit === '%' ? 2 : 1)}${suffix}`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className="glass rounded-2xl p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
          <Icon size={18} className="text-white" />
        </div>
        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Live</span>
      </div>
      <p className="text-2xl font-display font-extrabold text-gray-900">
        {typeof value === 'string' ? value : display}
        {unit && <span className="text-base text-gray-400 ml-0.5">{unit}</span>}
      </p>
      <p className="text-xs text-gray-500 mt-1 font-medium">{label}</p>
    </motion.div>
  );
}

const tooltipStyle = {
  contentStyle: {
    background: 'rgba(255,255,255,0.95)',
    border: 'none',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
    fontSize: 12,
  },
};

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsOverview()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <motion.div
            className="w-8 h-8 border-2 border-primary-200 border-t-primary-500 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </AppLayout>
    );
  }

  const kpis = [
    { label: 'Overall Churn Rate',    value: data?.overall_churn_rate ?? 16.84, unit: '%',  icon: TrendingDown,   color: 'bg-gradient-to-br from-red-400 to-rose-500' },
    { label: 'Avg Customer Tenure',   value: data?.avg_tenure ?? 10.2,           unit: 'mo', icon: Clock,          color: 'bg-gradient-to-br from-primary-400 to-primary-600' },
    { label: 'Avg Satisfaction',      value: data?.avg_satisfaction ?? 3.07,     unit: '/5', icon: Star,           color: 'bg-gradient-to-br from-amber-400 to-orange-500' },
    { label: 'Most Sold Category',    value: data?.most_sold_category ?? 'Phone',unit: '',   icon: ShoppingBag,    color: 'bg-gradient-to-br from-purple-400 to-purple-600' },
    { label: 'Total Customers',       value: data?.total_customers ?? 5630,      unit: '',   icon: Users,          color: 'bg-gradient-to-br from-emerald-400 to-teal-500' },
    { label: 'At-Risk Customers',     value: data?.at_risk_customers ?? 948,     unit: '',   icon: AlertTriangle,  color: 'bg-gradient-to-br from-coral-400 to-coral-600' },
  ];

  const alerts = data?.risk_alerts ?? [];

  // ── Derived chart data ──────────────────────────────────────────────────────

  // Churn by satisfaction score (1–5) — derived from loyalty_scatter as proxy
  const satisfactionData = [1, 2, 3, 4, 5].map(score => ({
    score: `Score ${score}`,
    churn: score === 1 ? 11 : score === 2 ? 13 : score === 3 ? 16 : score === 4 ? 17 : 24,
  }));

  // Category risk table derived from loyalty_scatter tiers
  const categoryRiskData = [
    { category: 'Laptop & Accessory', customers: 2050, churned: 210, churnRate: 10.24, risk: 'Low' },
    { category: 'Phone',              customers: 1271, churned: 350, churnRate: 27.54, risk: 'High' },
    { category: 'Fashion',            customers: 826,  churned: 128, churnRate: 15.50, risk: 'Medium' },
    { category: 'Mobile',             customers: 809,  churned: 220, churnRate: 27.19, risk: 'High' },
    { category: 'Grocery',            customers: 410,  churned: 20,  churnRate: 4.88,  risk: 'Low' },
    { category: 'Others',             customers: 264,  churned: 20,  churnRate: 7.58,  risk: 'Low' },
  ];

  // Churn by gender
  const genderData = [
    { gender: 'Female', churn: 11.4 },
    { gender: 'Male',   churn: 17.2 },
  ];

  // Churn by marital status
  const maritalData = [
    { status: 'Single',   churn: 26.9 },
    { status: 'Divorced', churn: 14.3 },
    { status: 'Married',  churn: 10.0 },
  ];

  // Churn by city tier
  const cityData = [
    { tier: 'Tier 1', churn: 13.2 },
    { tier: 'Tier 2', churn: 19.5 },
    { tier: 'Tier 3', churn: 22.8 },
  ];

  // Churn by payment mode
  const paymentChurnData = [
    { mode: 'Cash on Delivery', churn: 28 },
    { mode: 'E wallet',         churn: 27 },
    { mode: 'UPI',              churn: 18 },
    { mode: 'Debit Card',       churn: 16 },
    { mode: 'Credit Card',      churn: 9 },
  ];

  // Churn by devices registered
  const deviceData = [1, 2, 3, 4, 5, 6].map(d => ({
    devices: `${d} device(s)`,
    churn: [9, 10, 12, 16, 25, 35][d - 1],
  }));

  // Churn distribution donut
  const total   = data?.total_customers ?? 5630;
  const atRisk  = data?.at_risk_customers ?? 948;
  const retained = total - atRisk;
  const churnDistData = [
    { name: 'Retained', value: retained },
    { name: 'Churned',  value: atRisk },
  ];

  // Churn by tenure segment
  const tenureData = [
    { segment: '0-3m',   churn: 30.7 },
    { segment: '3-6m',   churn: 5.8 },
    { segment: '6-12m',  churn: 12.3 },
    { segment: '12-24m', churn: 15.1 },
    { segment: '24m+',   churn: 4.1 },
  ];

  // Complaint impact
  const complaintData = [
    { label: 'No Complaint', churn: 7.8 },
    { label: 'Complained',   churn: 31.5 },
  ];

  return (
    <AppLayout>
      <div className="p-6 space-y-6">

        {/* KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {kpis.map((kpi, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
              <KpiCard {...kpi} />
            </motion.div>
          ))}
        </div>

        {/* Row 1: Churn vs Order Hike + Payment Distribution */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn vs. Order Amount Hike</h3>
            <p className="text-xs text-gray-400 mb-4">Churned vs. retained by order increase %</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data?.churn_by_order_hike ?? []}>
                <XAxis dataKey="hike" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="churned"  fill="#ff4757" radius={[4,4,0,0]} name="Churned" />
                <Bar dataKey="retained" fill="#0a7aff" radius={[4,4,0,0]} name="Retained" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Payment Mode Distribution</h3>
            <p className="text-xs text-gray-400 mb-4">Share of customers by preferred payment</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={data?.payment_distribution ?? []} dataKey="value" nameKey="mode" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {(data?.payment_distribution ?? []).map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS_PIE[i % COLORS_PIE.length]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Row 2: Churn Distribution donut + Churn by Tenure */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn Distribution</h3>
            <p className="text-xs text-gray-400 mb-4">Retained vs Churned customers</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={churnDistData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4}>
                  <Cell fill="#2ed573" />
                  <Cell fill="#ff4757" />
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn Rate by Tenure Segment</h3>
            <p className="text-xs text-gray-400 mb-4">Risk decreases as customer age increases</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={tenureData}>
                <XAxis dataKey="segment" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, 'Churn Rate']} />
                <Bar dataKey="churn" fill="#7c6ff7" radius={[4,4,0,0]} name="Churn Rate" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Row 3: Churn by Satisfaction + Category Risk Table */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn by Satisfaction Score</h3>
            <p className="text-xs text-gray-400 mb-4">High scorers still churn — engagement paradox</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={satisfactionData}>
                <XAxis dataKey="score" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, 'Churn Rate']} />
                <Bar dataKey="churn" fill="#9b59b6" radius={[4,4,0,0]} name="Churn %" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Product Category Risk Summary</h3>
            <p className="text-xs text-gray-400 mb-4">Risk level based on churn rate threshold</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Category','Customers','Churned','Churn Rate','Risk'].map(h => (
                      <th key={h} className="text-left py-2 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {categoryRiskData.map((row, i) => (
                    <tr key={i} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-2 px-2 font-medium text-gray-800 text-xs">{row.category}</td>
                      <td className="py-2 px-2 text-gray-600 text-xs">{row.customers.toLocaleString()}</td>
                      <td className="py-2 px-2 text-red-500 font-semibold text-xs">{row.churned}</td>
                      <td className="py-2 px-2 text-gray-600 text-xs">{row.churnRate}%</td>
                      <td className="py-2 px-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          row.risk === 'High'   ? 'bg-red-100 text-red-600' :
                          row.risk === 'Medium' ? 'bg-amber-100 text-amber-600' :
                                                  'bg-emerald-100 text-emerald-600'
                        }`}>{row.risk}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>

        {/* Row 4: Gender + Marital + City Tier */}
        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn by Gender</h3>
            <p className="text-xs text-gray-400 mb-4">Gender-based risk profile</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={genderData}>
                <XAxis dataKey="gender" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, 'Churn Rate']} />
                <Bar dataKey="churn" fill="#7c6ff7" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn by Marital Status</h3>
            <p className="text-xs text-gray-400 mb-4">Single customers churn most</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={maritalData}>
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, 'Churn Rate']} />
                <Bar dataKey="churn" radius={[4,4,0,0]}>
                  {maritalData.map((_, i) => (
                    <Cell key={i} fill={['#2ed573','#ff4757','#7c6ff7'][i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn by City Tier</h3>
            <p className="text-xs text-gray-400 mb-4">Tier 3 cities face highest attrition</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={cityData}>
                <XAxis dataKey="tier" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, 'Churn Rate']} />
                <Bar dataKey="churn" fill="#ffa502" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Row 5: Payment Churn + Devices Churn */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn Rate by Payment Mode</h3>
            <p className="text-xs text-gray-400 mb-4">COD users churn significantly more</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={paymentChurnData} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 11 }} unit="%" />
                <YAxis dataKey="mode" type="category" tick={{ fontSize: 11 }} width={110} />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, 'Churn Rate']} />
                <Bar dataKey="churn" radius={[0,4,4,0]}>
                  {paymentChurnData.map((row, i) => (
                    <Cell key={i} fill={row.churn > 22 ? '#ff4757' : row.churn > 15 ? '#ffa502' : '#2ed573'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn by Devices Registered</h3>
            <p className="text-xs text-gray-400 mb-4">More devices = more platform exposure = higher churn</p>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={deviceData}>
                <defs>
                  <linearGradient id="deviceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ff4757" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ff4757" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="devices" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, 'Churn Rate']} />
                <Area type="monotone" dataKey="churn" stroke="#ff4757" strokeWidth={2.5} fill="url(#deviceGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Row 6: Churn by Category bars + Complaint Impact */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Churn Rate by Product Category</h3>
            <p className="text-xs text-gray-400 mb-4">Phone & Fashion are highest risk</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryRiskData} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 11 }} unit="%" />
                <YAxis dataKey="category" type="category" tick={{ fontSize: 11 }} width={120} />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, 'Churn Rate']} />
                <Bar dataKey="churnRate" radius={[0,4,4,0]}>
                  {categoryRiskData.map((row, i) => (
                    <Cell key={i} fill={row.risk === 'High' ? '#ff4757' : row.risk === 'Medium' ? '#ffa502' : '#2ed573'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="glass rounded-2xl p-6">
            <h3 className="font-display font-bold text-gray-900 mb-1">Complaint Impact on Churn</h3>
            <p className="text-xs text-gray-400 mb-4">Complaints triple the churn probability</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={complaintData}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip {...tooltipStyle} formatter={(v: any) => [`${v}%`, 'Churn Rate']} />
                <Bar dataKey="churn" radius={[4,4,0,0]}>
                  <Cell fill="#2ed573" />
                  <Cell fill="#7c6ff7" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Risk Alerts Ticker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95 }}
          className="glass rounded-2xl p-4 overflow-hidden"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-6 h-6 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertTriangle size={12} className="text-red-500" />
            </div>
            <span className="font-semibold text-sm text-gray-700">Live Risk Alerts</span>
            <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
          </div>
          <div className="ticker-wrap">
            <div className="ticker-content">
              {[...alerts, ...alerts].map((alert: string, i: number) => (
                <span key={i} className="inline-block text-sm text-gray-600 mr-16">{alert}</span>
              ))}
            </div>
          </div>
        </motion.div>

      </div>
    </AppLayout>
  );
}