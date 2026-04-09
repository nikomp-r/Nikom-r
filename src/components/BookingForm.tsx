import React, { useState } from 'react';
import { db } from '../lib/firebase';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, Building, Phone, Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { sendEmail, emailTemplates } from '../lib/mailService';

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

      await addDoc(collection(db, 'bookings'), {
        ...bookingData,
        academicYear,
        month,
      });

      // Send notification email
      await sendEmail(
        bookingData.email,
        'ยืนยันการรับคำขอจองค่ายวิทย์',
        emailTemplates.newBooking(bookingData.firstName, bookingData.activityName)
      );

      setStatus({ type: 'success', message: 'ส่งคำขอจองเรียบร้อยแล้ว! กรุณารออีเมลยืนยันจาก Admin นะครับ' });
      (e.target as HTMLFormElement).reset();
    } catch (error: any) {
      setStatus({ type: 'error', message: error.message || 'เกิดข้อผิดพลาดบางอย่าง กรุณาลองใหม่อีกครั้ง' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
          <Calendar size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">จองค่ายวิทย์อัจฉริยะ</h2>
          <p className="text-slate-500">กรอกข้อมูลเพื่อสำรองที่พักและกิจกรรม</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <User size={16} /> ชื่อจริง
            </label>
            <input required name="firstName" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="สมชาย" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <User size={16} /> นามสกุล
            </label>
            <input required name="lastName" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="ใจดี" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <Building size={16} /> หน่วยงาน / โรงเรียน
          </label>
          <input required name="organization" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="ระบุชื่อหน่วยงานของคุณ" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Phone size={16} /> เบอร์โทรศัพท์
            </label>
            <input required name="phone" type="tel" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="08x-xxx-xxxx" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Mail size={16} /> อีเมล
            </label>
            <input required name="email" type="email" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="example@gmail.com" />
          </div>
        </div>

        <hr className="border-slate-100 my-2" />

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
             หัวข้อกิจกรรมที่ต้องการจอง
          </label>
          <input required name="activityName" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="เช่น การทดลองเคมีเบื้องต้น" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Calendar size={16} /> วันที่
            </label>
            <input required name="date" type="date" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" min={new Date().toISOString().split('T')[0]} />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Clock size={16} /> เริ่ม
            </label>
            <input required name="startTime" type="time" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Clock size={16} /> สิ้นสุด
            </label>
            <input required name="endTime" type="time" className="w-full p-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" />
          </div>
        </div>

        {status && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }}
            className={`p-4 rounded-2xl flex items-center gap-3 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
          >
            {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <p className="text-sm font-medium">{status.message}</p>
          </motion.div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-4 rounded-2xl font-bold text-white transition-all transform hover:scale-[1.02] active:scale-[0.98] ${loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200'}`}
        >
          {loading ? 'กำลังตรวจสอบข้อมูล...' : 'ยืนยันการส่งคำขอจอง'}
        </button>
      </form>
    </motion.div>
  );
}
