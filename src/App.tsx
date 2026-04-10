/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, List, Shield, Users, LogIn, LogOut, Beaker, ShieldCheck, LayoutDashboard } from 'lucide-react';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from './lib/firebase';
import { useAuthStore } from './store/useAuthStore';
import Home from './components/Home';
import BookingList from './components/BookingList';
import AdminPage from './components/AdminPage';
import StaffManager from './components/StaffManager';

function Navigation() {
  const { user, isAdmin, isLoading } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      
      // ตรวจสอบว่าหลังจาก Login แล้ว อีเมลนี้เป็น Admin หรือไม่
      const adminEmails = (import.meta.env.VITE_ADMIN_EMAILS || '').split(',');
      const userEmail = result.user.email || '';
      
      if (adminEmails.includes(userEmail)) {
        // ถ้าเป็น Admin ให้พาไปหน้าจัดการทันที
        navigate('/admin');
      } else {
        alert("คุณเข้าสู่ระบบสำเร็จ แต่ไม่มีสิทธิ์เข้าถึงหน้า Admin ครับ");
      }
    } catch (error) {
      console.error("Login Error:", error);
      alert("ไม่สามารถล็อกอินได้ กรุณาลองใหม่อีกครั้ง");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-lg border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-200">
              <Beaker size={24} />
            </div>
            <span className="text-xl font-black text-slate-800 tracking-tight">
              SCIENCE<span className="text-indigo-600">CAMP</span>
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {isLoading ? (
            <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-3 bg-white p-1.5 pr-4 rounded-2xl border border-slate-100 shadow-sm">
              <img 
                src={user.photoURL || ''} 
                className="w-8 h-8 rounded-xl" 
                alt="profile" 
                referrerPolicy="no-referrer"
              />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-800 leading-none">{user.displayName}</p>
                <p className="text-[10px] text-indigo-500 font-bold uppercase leading-none mt-1">{isAdmin ? 'Admin' : 'User'}</p>
              </div>
              {isAdmin && (
                <Link to="/admin" className="ml-2 p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors">
                  <LayoutDashboard size={18} />
                </Link>
              )}
              <button onClick={handleLogout} className="ml-1 p-2 text-slate-400 hover:text-rose-500 transition-colors">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleLogin} 
              className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:shadow-xl transition-all active:scale-95"
            >
              <ShieldCheck size={18} /> สำหรับเจ้าหน้าที่
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

function PageTransition({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isHome = location.pathname === '/';
  
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className={isHome ? "" : "py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#F8FAFC] font-sans text-slate-900">
        <Navigation />
        <PageTransition>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/list" element={<BookingList />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/staff" element={<StaffManager />} />
          </Routes>
        </PageTransition>
        
        <footer className="py-12 text-center text-slate-400 text-sm border-t border-slate-200/50 bg-white/50 backdrop-blur-sm">
          <p>© 2026 Science Camp Workshop System | RBRU Smart Science Education</p>
        </footer>
      </div>
    </Router>
  );
}
