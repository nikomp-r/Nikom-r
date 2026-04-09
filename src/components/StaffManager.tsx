import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, writeBatch, doc, query, orderBy } from 'firebase/firestore';
import Papa from 'papaparse';
import { motion } from 'framer-motion';
import { Upload, FileSpreadsheet, Phone, Mail, User, Trash2, CheckCircle2 } from 'lucide-react';

export default function StaffManager() {
  const [staff, setStaff] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'staff'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStaff(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadStatus("กำลังประมวลผลไฟล์...");

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const data = results.data;
        try {
          const batchSize = 450;
          for (let i = 0; i < data.length; i += batchSize) {
            const batch = writeBatch(db);
            const chunk = data.slice(i, i + batchSize);
            
            chunk.forEach((item: any) => {
              const staffRef = doc(collection(db, 'staff'));
              batch.set(staffRef, {
                name: item.name || 'ไม่ระบุชื่อ',
                phone: item.phone || '-',
                email: item.email || '-',
                updatedAt: new Date().toISOString()
              });
            });
            await batch.commit();
          }
          setUploadStatus(`อัปเดตรายชื่ออาจารย์ ${data.length} ท่าน เรียบร้อยแล้ว!`);
        } catch (error) {
          setUploadStatus("เกิดข้อผิดพลาดในการอัปโหลด กรุณาตรวจสอบรูปแบบไฟล์");
        } finally {
          setIsUploading(false);
          setTimeout(() => setUploadStatus(null), 5000);
        }
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("ลบรายชื่ออาจารย์ท่านนี้?")) {
      await deleteDoc(doc(db, 'staff', id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-100">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <FileSpreadsheet /> จัดการฐานข้อมูลอาจารย์
            </h2>
            <p className="text-indigo-100 opacity-80 text-sm">อัปเดตข้อมูลเบอร์โทรและอีเมลผ่านไฟล์ CSV (คอลัมน์: name, phone, email)</p>
          </div>
          
          <label className="relative cursor-pointer group">
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              onChange={handleFileUpload}
              disabled={isUploading}
            />
            <div className={`flex items-center gap-2 px-6 py-4 rounded-2xl font-bold transition-all ${isUploading ? 'bg-slate-200 text-slate-400' : 'bg-white text-indigo-600 hover:shadow-lg active:scale-95'}`}>
              <Upload size={20} />
              {isUploading ? 'กำลังอัปโหลด...' : 'อัปโหลด CSV'}
            </div>
          </label>
        </div>

        {uploadStatus && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-3 bg-white/20 rounded-xl text-sm flex items-center gap-2">
            <CheckCircle2 size={16} /> {uploadStatus}
          </motion.div>
        )}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-8 py-5">ชื่อ-นามสกุล</th>
                <th className="px-8 py-5">ข้อมูลการติดต่อ</th>
                <th className="px-8 py-5 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {staff.length > 0 ? staff.map((person) => (
                <tr key={person.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-5 font-bold text-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center">
                        <User size={20} />
                      </div>
                      {person.name}
                    </div>
                  </td>
                  <td className="px-8 py-5 space-y-1">
                    <div className="flex items-center gap-2 text-slate-600"><Phone size={14} className="text-slate-400"/> {person.phone}</div>
                    <div className="flex items-center gap-2 text-slate-600"><Mail size={14} className="text-slate-400"/> {person.email}</div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => handleDelete(person.id)}
                      className="text-slate-300 hover:text-rose-500 transition-colors p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={3} className="px-8 py-20 text-center text-slate-400 italic">
                    ยังไม่มีข้อมูลอาจารย์ในระบบ กรุณาอัปโหลดไฟล์ CSV
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
import { deleteDoc } from 'firebase/firestore';
