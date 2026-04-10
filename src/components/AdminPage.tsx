import React from 'react';
import { auth } from '../lib/firebase';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { useAuthStore } from '../store/useAuthStore';
import AdminDashboard from './AdminDashboard';
import { ShieldCheck, LogIn, LogOut, Loader2 } from 'lucide-react';

export default function AdminPage() {
  const { user, isAdmin, isLoading } = useAuthStore();

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login Failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  // 1. ระหว่างรอโหลดข้อมูลสิทธิ์
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-indigo-600" size={48} />
          <p className="text-slate-500 font-medium">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  // 2. ถ้ายังไม่ได้ล็อกอิน หรือไม่ใช่ Admin
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 text-center">
          <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
            <ShieldCheck size={40} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h1>
          <p className="text-slate-500 mb-8">คุณไม่มีสิทธิ์เข้าถึงหน้านี้ (ตรวจสอบอีเมล: {user?.email || 'ยังไม่ได้เข้าสู่ระบบ'})</p>
          
          <button
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-3 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <LogIn size={20} /> เข้าสู่ระบบด้วย Google
          </button>
        </div>
      </div>
    );
  }

  // 3. ถ้าล็อกอินแล้ว และเป็น Admin (ให้เห็นหน้า Dashboard)
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 ml-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold">A</div>
            <div>
              <p className="text-sm font-bold text-slate-800">{user.displayName}</p>
              <p className="text-[10px] text-slate-400">ผู้ดูแลระบบ (Admin Only)</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-2xl transition-colors"
          >
            <LogOut size={18} /> ออกจากระบบ
          </button>
        </div>
        
        {/* เรียกใช้ Component Dashboard ที่เราเขียนไว้ก่อนหน้า */}
        <AdminDashboard />
      </div>
    </div>
  );
}
