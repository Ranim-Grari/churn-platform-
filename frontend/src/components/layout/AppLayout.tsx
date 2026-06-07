'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Search, Menu } from 'lucide-react';
import Sidebar from '@/components/layout/Sidebar';
import AudioPlayer from '@/components/layout/AudioPlayer';
import { supabase } from '@/lib/supabase';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Analytics Dashboard',
  '/landing': 'Home',
  '/marketing': 'Category Marketing AI',
  '/predictor': 'Churn Predictor',
  '/reports': 'Reports & Export',
  '/loyalty': 'Loyalty Tier Simulator',
  '/chatbot': 'AI Marketing Chatbot',
  '/about': 'About Us',
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace('/auth');
      } else {
        setUser(data.session.user);
      }
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace('/auth');
      else setUser(session.user);
    });

    return () => listener.subscription.unsubscribe();
  }, [router]);

  if (checking) {
    return (
      <div className="flex items-center justify-center h-screen mesh-bg">
        <motion.div
          className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600"
          animate={{ rotate: 360, borderRadius: ['20%', '50%', '20%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    );
  }

  const title = PAGE_TITLES[pathname] || 'ChurnGuard AI';
  const initials = user?.email?.slice(0, 2).toUpperCase() || 'CG';

  return (
    <div className="flex h-screen overflow-hidden mesh-bg">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar — desktop */}
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      </div>

      {/* Sidebar — mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 bottom-0 w-60 z-30 lg:hidden"
          >
            <Sidebar collapsed={false} onToggle={() => setMobileOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex-shrink-0 flex items-center justify-between px-4 sm:px-6 py-3.5 
                           bg-white/70 backdrop-blur-xl border-b border-white/90 shadow-glass z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-500"
            >
              <Menu size={18} />
            </button>
            <div>
              <motion.h1
                key={pathname}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display font-bold text-gray-900 text-base sm:text-lg"
              >
                {title}
              </motion.h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl 
                            border border-gray-100 text-gray-400 text-sm">
              <Search size={13} />
              <span>Search…</span>
              <kbd className="text-xs bg-white border border-gray-200 rounded px-1.5 py-0.5 font-mono">⌘K</kbd>
            </div>

            {/* Audio player */}
            <AudioPlayer />

            {/* Notifications */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative p-2 rounded-xl hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-coral-500 rounded-full" />
            </motion.button>

            {/* Avatar */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 
                         flex items-center justify-center text-white text-xs font-bold cursor-pointer shadow-glow"
            >
              {initials}
            </motion.div>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
