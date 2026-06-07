'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Zap, BarChart3, Tags, FileDown,
  Award, MessageSquare, Users, LogOut, Shield, ChevronRight,
  Home,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useState } from 'react';

const navItems = [
  { href: '/landing',    label: 'Home',          icon: Home },
  { href: '/dashboard',  label: 'Dashboard',     icon: LayoutDashboard },
  { href: '/marketing',  label: 'Marketing AI',  icon: Tags },
  { href: '/predictor',  label: 'Predictor',     icon: Zap },
  { href: '/reports',    label: 'Reports',       icon: FileDown },
  { href: '/loyalty',    label: 'Loyalty Tiers', icon: Award },
  { href: '/chatbot',    label: 'AI Chatbot',    icon: MessageSquare },
  { href: '/about',      label: 'About Us',      icon: Users },
];

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export default function Sidebar({ collapsed = false, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push('/auth');
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="flex flex-col h-full bg-white/80 backdrop-blur-xl border-r border-white/90 shadow-glass overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100/80">
        <motion.div
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 
                     flex items-center justify-center flex-shrink-0 shadow-glow"
          whileHover={{ rotate: 5 }}
        >
          <Shield size={18} className="text-white" />
        </motion.div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <p className="font-display font-bold text-gray-900 text-sm leading-none">ChurnGuard</p>
              <p className="text-xs text-primary-500 font-medium mt-0.5">AI Platform</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item, i) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
            >
              <Link href={item.href}>
                <motion.div
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.97 }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150
                    ${active
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                    }`}
                >
                  <Icon size={18} className="flex-shrink-0" />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className={`text-sm ${active ? 'font-semibold' : 'font-medium'} whitespace-nowrap`}
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {active && !collapsed && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500"
                    />
                  )}
                </motion.div>
              </Link>
            </motion.div>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="px-2 pb-2">
        <motion.button
          onClick={onToggle}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl 
                     text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-all text-xs"
        >
          <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronRight size={14} />
          </motion.div>
          {!collapsed && <span>Collapse</span>}
        </motion.button>
      </div>

      {/* Logout */}
      <div className="px-2 pb-4 border-t border-gray-100/80 pt-2">
        <motion.button
          onClick={handleLogout}
          disabled={loggingOut}
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl 
                     text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all text-sm"
        >
          <LogOut size={16} className="flex-shrink-0" />
          {!collapsed && <span className="font-medium">{loggingOut ? 'Logging out…' : 'Log Out'}</span>}
        </motion.button>
      </div>
    </motion.aside>
  );
}
