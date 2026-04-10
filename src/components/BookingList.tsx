import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Users, CheckCircle2, Timer, XCircle } from 'lucide-react';

export default function BookingList() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ดึงข้อมูล 10 รายการล่าสุด และเรียงตามเวลาที่สร้าง
    const q = query(
      collection(db, 'bookings'), 
      orderBy('createdAt', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBookings(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center py-12 text-slate-400">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-sm font-medium">กำลังเชื่อมต่อฐานข้อมูล...</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <AnimatePresence mode='popLayout'>
        {bookings.length > 0 ? (
          bookings.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.1 }}
              className="group bg-white/60 hover:bg-white backdrop-blur-md p-5 rounded-[2rem] border border-white/50 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-2xl ${
                    item.status === 'approved' ? 'bg-emerald-100 text-emerald-600' : 
                    item.status === 'cancelled' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                  }`}>
                    {item.status === 'approved' ? <CheckCircle2 size={24} /> : 
                     item.status === 'cancelled' ? <XCircle size={24} /> : <Timer size={24} />}
                  </div>
                  
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">
                      {item.activityName}
                    </h3>
                    <div className="flex flex-wrap gap-y-1 gap-x-4 mt-1 text-sm text-slate-500 font-medium">
                      <span className="flex items-center gap-1.5"><Calendar size={14} className="text-slate-400"/> {item.date}</span>
                      <span className="flex items-center gap-1.5"><Clock size={14} className="text-slate-400"/> {item.startTime} - {item.endTime}</span>
                      <span className="flex items-center gap-1.5"><Users size={14} className="text-slate-400"/> {item.studentCount} คน</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <div className="text-left md:text-right">
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">ผู้จอง/หน่วยงาน</p>
                    <p className="text-sm font-bold text-slate-700">{item.organization}</p>
                  </div>
                  <div className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest ${
                    item.status === 'approved' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100' : 
                    item.status === 'cancelled' ? 'bg-rose-500 text-white' : 'bg-amber-400 text-white shadow-lg shadow-amber-100'
                  }`}>
                    {item.status === 'approved' ? 'Confirmed' : item.status === 'cancelled' ? 'Cancelled' : 'Pending'}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20 bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-medium italic">ยังไม่มีรายการจองในขณะนี้</p>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
