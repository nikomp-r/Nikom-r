import React from 'react';
import { motion } from 'framer-motion';
import BookingForm from './BookingForm';
import BookingList from './BookingList';

import { ShieldCheck, LogOut, LayoutDashboard, Beaker, Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* --- Hero Section with Science Background --- */}
      <div className="relative pt-20 h-[550px] flex items-center justify-center overflow-hidden -mt-8 -mx-4 sm:-mx-6 lg:-mx-8 w-[calc(100%+2rem)] sm:w-[calc(100%+3rem)] lg:w-[calc(100%+4rem)]">
        {/* Background Layer */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=2070')`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/70 via-slate-900/40 to-[#F8FAFC]" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4">
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-sm font-bold mb-6">
              <Sparkles size={16} className="text-amber-400" />
              ยินดีต้อนรับสู่อาณาจักรวิทยาศาสตร์
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 drop-shadow-2xl tracking-tight">
              ค้นพบ <span className="text-indigo-400 italic">ความลับ</span> ของจักรวาล
            </h1>
            <p className="text-lg md:text-xl text-indigo-100/90 max-w-2xl mx-auto font-medium leading-relaxed">
              เปิดจองกิจกรรมค่ายวิทย์ทุกแขนง ฟิสิกส์ เคมี ชีวะ และดาราศาสตร์<br/> 
              สัมผัสการทดลองจริงผ่านเครื่องมือที่ทันสมัยที่สุด
            </p>
          </motion.div>
        </div>
      </div>

      {/* --- Content Area --- */}
      <div className="max-w-7xl mx-auto px-6 -mt-24 relative z-20 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left: Booking Form */}
          <div className="lg:col-span-5">
            <div className="sticky top-28">
              <BookingForm />
            </div>
          </div>

          {/* Right: Real-time Feed */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white/70 backdrop-blur-xl p-8 rounded-[3rem] shadow-xl border border-white">
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="text-3xl font-black text-slate-800">ตารางกิจกรรม</h2>
                  <p className="text-slate-500 font-medium">อัปเดตสถานะการจองล่าสุดแบบเรียลไทม์</p>
                </div>
                <div className="flex gap-2 pb-1">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Live Now</span>
                </div>
              </div>
              <BookingList />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
