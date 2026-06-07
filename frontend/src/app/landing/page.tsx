'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import { ArrowRight, Zap, Shield, TrendingUp, BarChart2, MessageSquare, Award } from 'lucide-react';

const steps = [
  { icon: BarChart2, color: 'bg-blue-50 text-blue-600', n: '01', title: 'Upload Your Data', desc: 'Connect your customer dataset or drag-and-drop a CSV. Our engine ingests it in seconds.' },
  { icon: Zap, color: 'bg-purple-50 text-purple-600', n: '02', title: 'AI Analyzes Risk', desc: 'Our trained LightGBM model scores each customer with a churn probability and risk tier.' },
  { icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600', n: '03', title: 'Act on Insights', desc: 'Groq-powered AI crafts personalised retention campaigns for each at-risk segment instantly.' },
];

const features = [
  { icon: Shield, label: 'Churn Predictor', desc: '92% accuracy ML model trained on real e-commerce data.', color: 'from-blue-500 to-cyan-500' },
  { icon: MessageSquare, label: 'AI Chatbot', desc: 'Ask anything about retention , get expert answers in < 1 second.', color: 'from-purple-500 to-pink-500' },
  { icon: Award, label: 'Loyalty Tiers', desc: 'Simulate Bronze → Platinum programs with real scatter data.', color: 'from-amber-500 to-orange-500' },
  { icon: BarChart2, label: 'Live Dashboard', desc: 'KPI cards, recharts, and scrolling risk alerts : all real-time.', color: 'from-emerald-500 to-teal-500' },
];

export default function LandingPage() {
  return (
    <AppLayout>
      <div className="min-h-full">
        {/* Hero */}
        <section className="relative px-6 sm:px-12 pt-16 pb-24 overflow-hidden">
          <motion.div
            className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-200/30 to-purple-200/20 rounded-full blur-3xl"
            animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-0 left-10 w-64 h-64 bg-gradient-to-br from-pink-200/20 to-coral-200/20 rounded-full blur-3xl"
            animate={{ x: [0, -15, 0], y: [0, 15, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          />

          <div className="max-w-3xl relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-600 text-sm font-medium mb-8"
            >
              <span className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-pulse" />
              AI-Powered Retention Platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-display font-extrabold text-5xl sm:text-6xl text-gray-900 leading-[1.1] mb-6"
            >
              Stop Losing<br />
              <span className="gradient-text">Customers</span><br />
              Before They Leave.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-gray-500 leading-relaxed mb-10 max-w-xl"
            >
              ChurnGuard AI predicts which customers are about to churn and automatically generates personalised retention strategies to win them back.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-3"
            >
              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary flex items-center gap-2"
                >
                  Go to Dashboard <ArrowRight size={16} />
                </motion.button>
              </Link>
              <Link href="/predictor">
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-ghost flex items-center gap-2"
                >
                  <Zap size={15} /> Try Predictor
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* How it works */}
        <section className="px-6 sm:px-12 py-16 bg-white/50">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display font-bold text-3xl text-gray-900 mb-3">How It Works</h2>
            <p className="text-gray-500 max-w-lg mx-auto">From raw data to retention campaigns in three simple steps.</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  whileHover={{ y: -4 }}
                  className="glass rounded-2xl p-6 relative"
                >
                  <span className="absolute top-4 right-4 font-display font-extrabold text-3xl text-gray-100">
                    {step.n}
                  </span>
                  <div className={`w-10 h-10 rounded-xl ${step.color} flex items-center justify-center mb-4`}>
                    <Icon size={18} />
                  </div>
                  <h3 className="font-display font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Features */}
        <section className="px-6 sm:px-12 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display font-bold text-3xl text-gray-900 mb-3">Everything You Need</h2>
            <p className="text-gray-500">One platform, four powerful tools.</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="glass rounded-2xl p-5"
                >
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-md`}>
                    <Icon size={16} className="text-white" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1.5 text-sm">{f.label}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
