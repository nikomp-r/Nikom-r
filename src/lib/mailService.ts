export const sendEmail = async (to: string, subject: string, body: string) => {
  const gasUrl = import.meta.env.VITE_GAS_URL;
  
  if (!gasUrl) {
    console.warn("ไม่ได้ตั้งค่า GAS URL ในระบบครับ (Email notification skipped)");
    return;
  }

  try {
    await fetch(gasUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ to, subject, body }),
    });
  } catch (error) {
    console.error("ส่งอีเมลไม่สำเร็จ:", error);
  }
};

export const emailTemplates = {
  newBooking: (name: string, activity: string) => `
    <div style="font-family: sans-serif; padding: 20px; color: #333;">
      <h2 style="color: #4f46e5;">ได้รับคำขอจองใหม่แล้ว!</h2>
      <p>สวัสดีครับคุณ <b>${name}</b>,</p>
      <p>ระบบได้รับคำขอจองกิจกรรม <b>"${activity}"</b> ของคุณเรียบร้อยแล้ว</p>
      <p>กรุณารอการตรวจสอบและอนุมัติจากเจ้าหน้าที่ภายใน 1-2 วันทำการครับ</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="font-size: 12px; color: #666;">นี่คืออีเมลอัตโนมัติ กรุณาอย่าตอบกลับ</p>
    </div>
  `,
  statusUpdate: (name: string, activity: string, status: string) => `
    <div style="font-family: sans-serif; padding: 20px; color: #333;">
      <h2 style="color: ${status === 'approved' ? '#10b981' : '#f43f5e'};">
        อัปเดตสถานะการจอง: ${status === 'approved' ? 'อนุมัติแล้ว' : 'ไม่สามารถอนุมัติได้'}
      </h2>
      <p>เรียนคุณ <b>${name}</b>,</p>
      <p>รายการจองกิจกรรม <b>"${activity}"</b> ของคุณได้รับการตรวจสอบแล้ว</p>
      <p>สถานะปัจจุบันคือ: <b>${status === 'approved' ? 'ยืนยันการเข้าร่วม' : 'ถูกยกเลิก'}</b></p>
      ${status === 'approved' ? '<p>แล้วพบกันในวันจัดกิจกรรมนะครับ!</p>' : '<p>ต้องขออภัยในความไม่สะดวกมา ณ ที่นี้ครับ</p>'}
    </div>
  `
};
