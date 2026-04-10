// src/components/BookingForm.tsx (เวอร์ชันอัปเดตเพิ่มจำนวนนักเรียน)
'use client';

import React, { useState } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, Building, Phone, Mail, CheckCircle2, AlertCircle, Sparkles, Users } from 'lucide-react';

export default function BookingForm() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    const formData = new FormData(e.currentTarget);
    const bookingData = {
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      organization: formData.get('organization') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      activityName: formData.get('activityName') as string,
      studentCount: formData.get('studentCount') as string, // ข้อมูลที่เพิ่มใหม่
      date: formData.get('date') as string,
      startTime: formData.get('startTime') as string,
      endTime: formData.get('endTime') as string,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    try {
      const selectedDate = new Date(bookingData.date);
      const month = selectedDate.getMonth() + 1;
      const year = selectedDate.getFullYear();
      const academicYear = month >= 8 ? year : year - 1;

      const q = query(
        collection(db, 'bookings'),
        where('date', '==', bookingData.date),
        where('status', '==', 'approved')
      );
      
      const querySnapshot = await getDocs(q);
      const isConflict = querySnapshot.docs.some(doc => {
        const existing = doc.data();
        return (
          (bookingData.startTime >= existing.startTime && bookingData.startTime < existing.endTime) ||
          (bookingData.endTime > existing.startTime && bookingData.endTime <= existing.endTime)
        );
      });

      if (isConflict) {
        throw new Error('ช่วงเวลานี้มีการจองและได้รับการอนุมัติแล้ว กรุณาเลือกเวลาอื่นครับ');
      }

      await addDoc(collection(db, 'bookings'), { ...bookingData, academicYear, month });
      setStatus({ type: 'success', message: 'ส่งคำขอจองเรียบร้อยแล้ว!' });
      (e.target as HTMLFormElement).reset();
    } catch (error: any) {
      setStatus({ type: 'error', message: error.message || 'เกิดข้อผิดพลาด' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl"><Sparkles size={28} /></div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">จองกิจกรรมค่ายวิทย์</h2>
          <p className="text-slate-500">กรอกข้อมูลเพื่อจองกิจกรรมและวันเวลา</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">ชื่อจริง</label>
            <input required name="firstName" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">นามสกุล</label>
            <input required name="lastName" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">หน่วยงาน / โรงเรียน</label>
            <input required name="organization" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2"><Users size={16}/> จำนวนนักเรียนที่เข้าร่วม (คน)</label>
            <input required name="studentCount" type="number" min="1" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="เช่น 40" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">เบอร์โทรศัพท์</label>
            <input required name="phone" type="tel" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">อีเมล</label>
            <input required name="email" type="email" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">หัวข้อกิจกรรม</label>
          <input required name="activityName" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="เช่น แล็บเคมี, ดูดาว" />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">วันที่</label>
            <input required name="date" type="date" className="w-full p-2.5 bg-slate-50 border-none rounded-xl text-sm outline-none" min={new Date().toISOString().split('T')[0]} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">เริ่ม</label>
            <input required name="startTime" type="time" className="w-full p-2.5 bg-slate-50 border-none rounded-xl text-sm outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">สิ้นสุด</label>
            <input required name="endTime" type="time" className="w-full p-2.5 bg-slate-50 border-none rounded-xl text-sm outline-none" />
          </div>
        </div>

        {status && (
          <div className={`p-4 rounded-2xl flex items-center gap-3 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
            {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <p className="text-sm">{status.message}</p>
          </div>
        )}

        <button type="submit" disabled={loading} className={`w-full py-4 rounded-2xl font-bold text-white ${loading ? 'bg-slate-400' : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200'}`}>
          {loading ? 'กำลังส่งข้อมูล...' : 'ยืนยันการจองกิจกรรม'}
        </button>
      </form>
    </motion.div>
  );
}