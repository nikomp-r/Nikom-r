import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, Clock, User, School, Filter } from 'lucide-react';

export default function BookingList() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear());

  useEffect(() => {
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBookings(data);
    });

    return () => unsubscribe();
  }, []);

  const filteredBookings = bookings.filter(item => {
    const monthMatch = filterMonth === 'all' || item.month?.toString() === filterMonth;
    const yearMatch = item.academicYear === filterYear;
    return monthMatch && yearMatch;
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'cancelled': return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-amber-100 text-amber-700 border-amber-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved': return 'อนุมัติแล้ว';
      case 'cancelled': return 'ยกเลิกแล้ว';
      default: return 'รอตรวจสอบ';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-2 text-slate-600">
          <Filter size={20} />
          <span className="font-semibold">ตัวกรองข้อมูล</span>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <select 
            className="p-2 bg-slate-50 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            value={filterYear}
            onChange={(e) => setFilterYear(Number(e.target.value))}
          >
            {[2024, 2025, 2026, 2027].map(y => (
              <option key={y} value={y}>ปีการศึกษา {y}/{y+1}</option>
            ))}
          </select>

          <select 
            className="p-2 bg-slate-50 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          >
            <option value="all">ทุกเดือน</option>
            {["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"].map((m, i) => (
              <option key={i+1} value={i+1}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4">
        <AnimatePresence mode='popLayout'>
          {filteredBookings.length > 0 ? (
            filteredBookings.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 hover:border-indigo-200 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex gap-4 items-start">
                  <div className="p-4 bg-slate-50 rounded-2xl text-indigo-600">
                    <CalendarDays size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">{item.activityName}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-slate-500">
                      <span className="flex items-center gap-1"><User size={14} /> {item.firstName} {item.lastName}</span>
                      <span className="flex items-center gap-1"><School size={14} /> {item.organization}</span>
                    </div>
                    <div className="flex gap-4 mt-3 text-sm font-medium">
                      <span className="flex items-center gap-1 text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
                        <CalendarDays size={14} /> {item.date}
                      </span>
                      <span className="flex items-center gap-1 text-slate-700 bg-slate-100 px-3 py-1 rounded-full">
                        <Clock size={14} /> {item.startTime} - {item.endTime} น.
                      </span>
                    </div>
                  </div>
                </div>

                <div className={`px-4 py-2 rounded-full border text-sm font-bold text-center ${getStatusStyle(item.status)}`}>
                  {getStatusText(item.status)}
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
              <p className="text-slate-400">ไม่พบรายการจองในช่วงเวลาที่เลือก</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
