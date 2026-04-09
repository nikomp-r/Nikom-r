import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { useAuthStore } from '../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Trash2, Users, CalendarCheck, Clock, ShieldCheck, Mail, Phone } from 'lucide-react';
import { sendEmail, emailTemplates } from '../lib/mailService';

export default function AdminDashboard() {
  const { isAdmin } = useAuthStore();
  const [bookings, setBookings] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0 });

  useEffect(() => {
    if (!isAdmin) return;

    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(data);
      
      setStats({
        total: data.length,
        pending: data.filter((b: any) => b.status === 'pending').length,
        approved: data.filter((b: any) => b.status === 'approved').length,
      });
    });

    return () => unsubscribe();
  }, [isAdmin]);

  const handleUpdateStatus = async (id: string, newStatus: string, booking: any) => {
    try {
      const bookingRef = doc(db, 'bookings', id);
      await updateDoc(bookingRef, { status: newStatus });
      
      // Send status update email
      await sendEmail(
        booking.email,
        `อัปเดตสถานะการจอง: ${newStatus === 'approved' ? 'อนุมัติแล้ว' : 'ยกเลิกแล้ว'}`,
        emailTemplates.statusUpdate(booking.firstName, booking.activityName, newStatus)
      );
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการอัปเดตสถานะครับ");
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("คุณมั่นใจใช่ไหมที่จะลบรายการจองนี้? ข้อมูลจะหายไปถาวรนะครับ")) {
      await deleteDoc(doc(db, 'bookings', id));
    }
  };

  if (!isAdmin) return (
    <div className="text-center py-20">
      <ShieldCheck size={64} className="mx-auto text-slate-300 mb-4" />
      <h2 className="text-2xl font-bold text-slate-800">พื้นที่นี้สำหรับผู้ดูแลระบบเท่านั้น</h2>
      <p className="text-slate-500">กรุณาล็อกอินด้วยบัญชี Admin เพื่อเข้าใช้งานครับ</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'รายการจองทั้งหมด', value: stats.total, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'รอการตรวจสอบ', value: stats.pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'อนุมัติแล้ว', value: stats.approved, icon: CalendarCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-5">
            <div className={`p-4 ${item.bg} ${item.color} rounded-2xl`}>
              <item.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{item.label}</p>
              <p className="text-3xl font-bold text-slate-800">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">จัดการคำขอจองค่ายวิทย์</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-sm">
              <tr>
                <th className="px-8 py-4 font-semibold">ผู้จอง / หน่วยงาน</th>
                <th className="px-8 py-4 font-semibold">กิจกรรม / วันเวลา</th>
                <th className="px-8 py-4 font-semibold">สถานะ</th>
                <th className="px-8 py-4 font-semibold text-right">ดำเนินการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence>
                {bookings.map((item) => (
                  <motion.tr 
                    key={item.id} 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-8 py-6">
                      <div className="font-bold text-slate-800">{item.firstName} {item.lastName}</div>
                      <div className="text-sm text-slate-500">{item.organization}</div>
                      <div className="flex gap-3 mt-1 text-xs text-indigo-500">
                        <span className="flex items-center gap-1"><Mail size={12}/> {item.email}</span>
                        <span className="flex items-center gap-1"><Phone size={12}/> {item.phone}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="font-medium text-slate-700">{item.activityName}</div>
                      <div className="text-sm text-slate-500 italic">{item.date} ({item.startTime}-{item.endTime})</div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        item.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
                        item.status === 'cancelled' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {item.status === 'approved' ? 'อนุมัติแล้ว' : item.status === 'cancelled' ? 'ยกเลิกแล้ว' : 'รอตรวจสอบ'}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right space-x-2">
                      {item.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleUpdateStatus(item.id, 'approved', item)}
                            className="p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-shadow shadow-md shadow-emerald-100"
                            title="อนุมัติ"
                          >
                            <Check size={18} />
                          </button>
                          <button 
                            onClick={() => handleUpdateStatus(item.id, 'cancelled', item)}
                            className="p-2 bg-rose-500 text-white rounded-xl hover:bg-rose-600 transition-shadow shadow-md shadow-rose-100"
                            title="ยกเลิก"
                          >
                            <X size={18} />
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-2 bg-slate-100 text-slate-400 rounded-xl hover:bg-rose-50 hover:text-rose-500 transition-colors"
                        title="ลบข้อมูล"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
