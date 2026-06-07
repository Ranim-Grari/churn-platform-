'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileDown, TrendingDown, Users, Star, DollarSign, ChevronDown, ChevronUp } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import api, { fetchHighRiskCustomers } from '@/lib/api';

const fetchReportSummary = () => api.get('/reports/summary').then(r => r.data);

function KpiCard({ label, value, icon: Icon, color, delay }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass rounded-2xl p-4 flex items-center gap-3"
    >
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon size={16} className="text-white" />
      </div>
      <div>
        <p className="text-lg font-display font-extrabold text-gray-900 leading-none">{value}</p>
        <p className="text-xs text-gray-500 mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
}

function ReportSection({ title, content, delay }: { title: string; content: string; delay: number }) {
  const [open, setOpen] = useState(true);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass rounded-2xl overflow-hidden"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition-colors"
      >
        <h3 className="font-display font-bold text-gray-900 text-sm text-left">{title}</h3>
        {open
          ? <ChevronUp size={15} className="text-gray-400 flex-shrink-0" />
          : <ChevronDown size={15} className="text-gray-400 flex-shrink-0" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <p className="px-6 pb-5 text-sm text-gray-600 leading-relaxed border-t border-gray-100/80 pt-4">
              {content}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function RiskBadge({ level }: { level: string }) {
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
      level === 'High' ? 'badge-high' : 'badge-medium'
    }`}>{level}</span>
  );
}

export default function ReportsPage() {
  const [summary, setSummary]     = useState<any>(null);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [activeTab, setActiveTab] = useState<'report' | 'table'>('report');

  useEffect(() => {
    Promise.all([
      fetchReportSummary().catch(() => null),
      fetchHighRiskCustomers().catch(() => ({ customers: [] })),
    ]).then(([sum, cust]) => {
      setSummary(sum);
      setCustomers(cust?.customers ?? []);
    }).finally(() => setLoading(false));
  }, []);

  const kpis = summary ? [
    { label: 'Total Customers',   value: summary.kpis.total_customers.toLocaleString(), icon: Users,        color: 'bg-gradient-to-br from-primary-400 to-primary-600' },
    { label: 'Churned',           value: summary.kpis.churned.toLocaleString(),          icon: TrendingDown,  color: 'bg-gradient-to-br from-red-400 to-rose-500' },
    { label: 'Churn Rate',        value: `${summary.kpis.churn_rate_pct}%`,              icon: TrendingDown,  color: 'bg-gradient-to-br from-amber-400 to-orange-500' },
    { label: 'Avg Satisfaction',  value: `${summary.kpis.avg_satisfaction}/5`,           icon: Star,          color: 'bg-gradient-to-br from-yellow-400 to-amber-500' },
    { label: 'Avg Tenure',        value: `${summary.kpis.avg_tenure_months} mo`,         icon: Users,         color: 'bg-gradient-to-br from-purple-400 to-purple-600' },
    { label: 'Avg Cashback',      value: `$${summary.kpis.avg_cashback_usd}`,            icon: DollarSign,    color: 'bg-gradient-to-br from-emerald-400 to-teal-500' },
  ] : [];

  return (
    <AppLayout>
      <div className="p-6 space-y-5">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-glow">
                <FileDown size={15} className="text-white" />
              </div>
              <div>
                <h2 className="font-display font-bold text-gray-900">E-Commerce Health Report</h2>
                <p className="text-xs text-gray-400">
                  {summary ? `Generated ${summary.generated_at} · computed from real dataset` : 'Loading…'}
                </p>
              </div>
            </div>
            <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
              {(['report', 'table'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                  }`}
                >
                  {tab === 'report' ? '📋 Narrative Report' : '⚠️ Risk Table'}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3,4,5].map(i => <div key={i} className="h-20 rounded-2xl shimmer" />)}
          </div>
        ) : (
          <>
            {activeTab === 'report' && (
              <div className="space-y-5">
                {/* KPI strip */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {kpis.map((k, i) => <KpiCard key={i} {...k} delay={i * 0.06} />)}
                </div>
                {/* Narrative sections */}
                <div className="space-y-3">
                  {(summary?.sections ?? []).map((sec: any, i: number) => (
                    <ReportSection key={i} title={sec.title} content={sec.content} delay={i * 0.07} />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'table' && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
                <h3 className="font-display font-bold text-gray-900 mb-1">High-Risk Customers</h3>
                <p className="text-xs text-gray-400 mb-5">{customers.length} customers flagged for immediate action</p>

                {customers.length === 0 ? (
                  <p className="text-center text-gray-400 py-10 text-sm">No data — ensure the backend is running.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100">
                          {['ID','Tenure','Satisfaction','Complaint','Cashback','Churn Prob','Risk','Category','Days Since Order'].map(h => (
                            <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide first:pl-0">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {customers.map((c, i) => (
                          <motion.tr
                            key={c.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.02 }}
                            className="border-b border-gray-50 hover:bg-gray-50/60 transition-colors"
                          >
                            <td className="py-3 px-3 first:pl-0 font-mono text-xs text-gray-700">{c.id}</td>
                            <td className="py-3 px-3 text-gray-600">{c.tenure}mo</td>
                            <td className="py-3 px-3 text-gray-600">{c.satisfaction}/5</td>
                            <td className="py-3 px-3">
                              {c.complain
                                ? <span className="text-red-500 font-medium">Yes</span>
                                : <span className="text-gray-400">No</span>}
                            </td>
                            <td className="py-3 px-3 text-gray-600">${c.cashback}</td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-1.5">
                                <div className="w-14 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${c.churn_probability * 100}%` }}
                                    transition={{ delay: i * 0.02, duration: 0.5 }}
                                    className="h-full bg-red-400 rounded-full"
                                  />
                                </div>
                                <span className="font-semibold text-red-600 text-xs">
                                  {(c.churn_probability * 100).toFixed(0)}%
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-3"><RiskBadge level={c.risk_level} /></td>
                            <td className="py-3 px-3 text-gray-600 text-xs">{c.category}</td>
                            <td className="py-3 px-3 text-gray-600">{c.last_order_days}d</td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}