/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, List, Shield, Users, LogIn, LogOut } from 'lucide-react';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from './lib/firebase';
import { useAuthStore } from './store/useAuthStore';
import AuthProvider from './components/AuthProvider';
import BookingForm from './components/BookingForm';
import BookingList from './components/BookingList';
import AdminDashboard from './components/AdminDashboard';
import StaffManager from './components/StaffManager';

function Navigation() {
  const { user, isAdmin, isLoading } = useAuthStore();
  const location = useLocation();

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navItems = [
    { path: '/', label: 'จองกิจกรรม', icon: Calendar },
    { path: '/list', label: 'รายการจอง', icon: List },
  ];

  if (isAdmin) {
    navItems.push(
      { path: '/admin', label: 'จัดการการจอง', icon: Shield },
      { path: '/staff', label: 'จัดการอาจารย์', icon: Users }
    );
  }

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                <Calendar size={24} />
              </div>
              <span className="font-bold text-xl text-slate-800 hidden sm:block">Science Camp</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                    location.pathname === item.path
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isLoading ? (
              <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse" />
            ) : user ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-800">{user.displayName}</p>
                  <p className="text-xs text-slate-500">{isAdmin ? 'Administrator' : 'User'}</p>
                </div>
                <img
                  src={user.photoURL || ''}
                  alt={user.displayName || ''}
                  className="w-10 h-10 rounded-full border-2 border-indigo-100"
                  referrerPolicy="no-referrer"
                />
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
              >
                <LogIn size={20} />
                เข้าสู่ระบบ
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function PageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
          <Navigation />
          <PageTransition>
            <Routes>
              <Route path="/" element={<BookingForm />} />
              <Route path="/list" element={<BookingList />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/staff" element={<StaffManager />} />
            </Routes>
          </PageTransition>
          
          <footer className="py-12 text-center text-slate-400 text-sm">
            <p>© {new Date().getFullYear()} Science Camp Workshop Booking System</p>
            <p className="mt-1">Built with React, Tailwind CSS & Firebase</p>
          </footer>
        </div>
      </AuthProvider>
    </Router>
  );
}
