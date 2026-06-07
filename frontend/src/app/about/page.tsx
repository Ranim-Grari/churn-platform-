'use client';

import { motion } from 'framer-motion';
import { Github, Linkedin, Users, Shield, Sparkles } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';

const TEAM = [
  {
    name: 'Farah El Akkari',
    role: 'ML Engineer & Data Scientist',
    bio: 'Architected the LightGBM churn prediction model and feature engineering pipeline.',
    gradient: 'from-blue-400 to-cyan-500',
    initials: 'FA',
  },
  {
    name: 'Lamis Chaieb',
    role: 'UI/UX Designer & Frontend',
    bio: 'Designed the glassmorphic interface, animations, and data visualizations.',
    gradient: 'from-purple-400 to-pink-500',
    initials: 'LC',
  },
  {
    name: 'Ranim Grari',
    role: 'Backend & API Engineer',
    bio: 'Developed the FastAPI backend and Groq LLM integration for AI strategies.',
    gradient: 'from-emerald-400 to-teal-500',
    initials: 'RG',
  },
  {
    name: 'Wiem Aouadi',
    role: 'Full-Stack Developer',
    bio: 'Built the Next.js frontend and Supabase authentication integration.',
    gradient: 'from-amber-400 to-orange-500',
    initials: 'WA',
  },
  {
    name: 'Ismail Ghozzi',
    role: 'Product Lead & Data Analyst',
    bio: 'Led product strategy, dataset curation, and customer retention research.',
    gradient: 'from-coral-400 to-rose-500',
    initials: 'IG',
  },
];

const TECH_STACK = [
  { name: 'Next.js 14', cat: 'Frontend', color: 'bg-gray-900 text-white' },
  { name: 'FastAPI', cat: 'Backend', color: 'bg-teal-500 text-white' },
  { name: 'Supabase', cat: 'Auth & DB', color: 'bg-emerald-500 text-white' },
  { name: 'Groq LLaMA3', cat: 'AI / LLM', color: 'bg-purple-500 text-white' },
  { name: 'LightGBM', cat: 'ML Model', color: 'bg-blue-500 text-white' },
  { name: 'Tailwind CSS', cat: 'Styling', color: 'bg-cyan-500 text-white' },
  { name: 'Framer Motion', cat: 'Animations', color: 'bg-pink-500 text-white' },
  { name: 'Recharts', cat: 'Charts', color: 'bg-amber-500 text-white' },
];

export default function AboutPage() {
  return (
    <AppLayout>
      <div className="p-6 space-y-8">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-8 text-center relative overflow-hidden"
        >
          <motion.div
            className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-200/20 to-purple-200/20 rounded-full blur-3xl"
            animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-glow">
              <Shield size={24} className="text-white" />
            </div>
            <h1 className="font-display font-extrabold text-3xl text-gray-900 mb-3">About ChurnGuard AI</h1>
            <p className="text-gray-500 max-w-xl mx-auto leading-relaxed">
              Built by a team of 5 passionate engineers and designers, ChurnGuard AI brings together machine learning, 
              generative AI, and modern UX to help e-commerce businesses stop customer churn before it happens.
            </p>
          </div>
        </motion.div>

        {/* Team */}
        <div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex items-center gap-2 mb-4">
            <Users size={16} className="text-gray-400" />
            <h2 className="font-display font-bold text-gray-900">The Team</h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TEAM.map((member, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="glass rounded-2xl p-5"
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${member.gradient} 
                               flex items-center justify-center text-white font-display font-bold text-lg mb-4 shadow-md`}>
                  {member.initials}
                </div>
                <h3 className="font-display font-bold text-gray-900 mb-0.5">{member.name}</h3>
                <p className="text-xs font-semibold text-primary-500 mb-2">{member.role}</p>
                <p className="text-sm text-gray-500 leading-relaxed">{member.bio}</p>

                <div className="flex gap-2 mt-4">
                  <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                    <Github size={14} />
                  </button>
                  <button className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors">
                    <Linkedin size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-6"
        >
          <div className="flex items-center gap-2 mb-5">
            <Sparkles size={15} className="text-gray-400" />
            <h2 className="font-display font-bold text-gray-900">Tech Stack</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {TECH_STACK.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.05 }}
                whileHover={{ scale: 1.05 }}
                className="flex items-center gap-2"
              >
                <span className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${t.color}`}>{t.name}</span>
                <span className="text-xs text-gray-400">{t.cat}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
