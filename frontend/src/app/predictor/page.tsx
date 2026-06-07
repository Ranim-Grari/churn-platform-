'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { Zap, Upload, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { predictSingle, predictBatch } from '@/lib/api';

// ── Gauge Chart ──────────────────────────────────────────────────────────────
function GaugeChart({ probability }: { probability: number }) {
  const pct = Math.max(0, Math.min(1, probability));
  const angle = -140 + pct * 280;
  const color = pct >= 0.7 ? '#ff4757' : pct >= 0.4 ? '#ffa502' : '#2ed573';
  const label = pct >= 0.7 ? 'High Risk' : pct >= 0.4 ? 'Medium Risk' : 'Low Risk';

  const arcPath = (pct: number, color: string, sw = 14) => {
    const r = 80;
    const cx = 120, cy = 120;
    const startAngle = -220;
    const endAngle = startAngle + pct * 260;
    const toRad = (d: number) => (d * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(startAngle));
    const y1 = cy + r * Math.sin(toRad(startAngle));
    const x2 = cx + r * Math.cos(toRad(endAngle));
    const y2 = cy + r * Math.sin(toRad(endAngle));
    const large = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };

  const needleAngle = -130 + pct * 260;
  const nr = (d: number) => (d * Math.PI) / 180;
  const nx = 120 + 60 * Math.cos(nr(needleAngle));
  const ny = 120 + 60 * Math.sin(nr(needleAngle));

  return (
    <div className="flex flex-col items-center">
      <svg width="240" height="160" viewBox="0 0 240 160">
        {/* Track */}
        <path d={arcPath(1, '#f0f4ff')} fill="none" stroke="#f0f4ff" strokeWidth="14" strokeLinecap="round" />
        {/* Value arc */}
        <motion.path
          d={arcPath(pct, color)}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        {/* Needle */}
        <motion.line
          x1="120" y1="120" x2={nx} y2={ny}
          stroke="#374151"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ rotate: -130, originX: 120, originY: 120 }}
          animate={{ rotate: needleAngle - (-130), originX: '120px', originY: '120px' }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
        <circle cx="120" cy="120" r="5" fill="#374151" />
        {/* Center text */}
        <text x="120" y="108" textAnchor="middle" className="font-bold" fontSize="22" fontWeight="700" fill={color}>
          {(pct * 100).toFixed(1)}%
        </text>
        <text x="120" y="128" textAnchor="middle" fontSize="11" fill="#9ca3af">{label}</text>
      </svg>
    </div>
  );
}

// ── Single Predictor Form ────────────────────────────────────────────────────
const defaultForm = {
  tenure: 12,
  warehouse_to_home: 15,
  satisfaction_score: 3,
  complain: 0,
  cashback_amount: 150,
  order_amount_hike_from_last_year: 15,
  coupon_used: 3,
  order_count: 3,
  day_since_last_order: 10,
  hour_spend_on_app: 3,
};

function SinglePredictor() {
  const [form, setForm] = useState(defaultForm);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const field = (key: keyof typeof defaultForm, label: string, min: number, max: number, step = 1) => (
    <div key={key}>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={form[key]}
        onChange={e => setForm(prev => ({ ...prev, [key]: parseFloat(e.target.value) || 0 }))}
        className="input-glass w-full"
      />
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await predictSingle(form);
      setResult(res);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Prediction failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
          <Zap size={14} className="text-white" />
        </div>
        <div>
          <h2 className="font-display font-bold text-gray-900">Single Customer Predictor</h2>
          <p className="text-xs text-gray-400">Enter customer attributes to get churn probability</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {field('tenure', 'Tenure (months)', 0, 72)}
          {field('warehouse_to_home', 'Distance (km)', 0, 100)}
          {field('satisfaction_score', 'Satisfaction (1–5)', 1, 5)}
          {field('complain', 'Complaint Filed (0/1)', 0, 1)}
          {field('cashback_amount', 'Cashback Amount ($)', 0, 500, 0.5)}
          {field('order_count', 'Order Count', 0, 30)}
          {field('coupon_used', 'Coupons Used', 0, 20)}
          {field('day_since_last_order', 'Days Since Last Order', 0, 100)}
          {field('hour_spend_on_app', 'Hours on App / week', 0, 10, 0.5)}
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5 mb-4">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ scale: 1.01, y: -1 }}
          whileTap={{ scale: 0.97 }}
          className="btn-primary flex items-center gap-2 w-full sm:w-auto"
        >
          {loading ? (
            <motion.div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }} />
          ) : <Zap size={15} />}
          {loading ? 'Predicting…' : 'Predict Churn Risk'}
        </motion.button>
      </form>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-8 pt-6 border-t border-gray-100"
          >
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <GaugeChart probability={result.churn_probability} />
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-2">
                  {result.churn_prediction ? (
                    <span className="badge-high px-3 py-1 rounded-full text-sm font-semibold">⚠️ Likely to Churn</span>
                  ) : (
                    <span className="badge-low px-3 py-1 rounded-full text-sm font-semibold">✅ Likely to Stay</span>
                  )}
                  <span className={`px-3 py-1 rounded-full text-sm font-medium badge-${result.risk_level.toLowerCase()}`}>
                    {result.risk_level} Risk
                  </span>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  This customer has a <strong>{(result.churn_probability * 100).toFixed(1)}%</strong> probability of churning.
                  {result.churn_prediction ? ' Immediate retention action is recommended.' : ' Continue regular engagement.'}
                </p>
                {result.model_mode === 'demo' && (
                  <p className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100">
                    Demo mode — add your .pkl model for trained predictions.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


// ── Page ─────────────────────────────────────────────────────────────────────
export default function PredictorPage() {
  return (
    <AppLayout>
      <div className="p-6 space-y-6">
        <SinglePredictor />
      </div>
    </AppLayout>
  );
}
