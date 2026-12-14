```react
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, updateDoc, deleteDoc, onSnapshot, collection } from 'firebase/firestore';
import {
  Home,
  BookOpen,
  Award,
  CreditCard,
  User,
  Users,
  Bell,
  Calendar,
  CheckCircle,
  XCircle,
  Phone,
  MessageCircle,
  Download,
  Copy,
  Lock,
  LogOut,
  Moon,
  Sun,
  Plus,
  Trash2,
  Search,
  FileText,
  Shield,
  ChevronRight,
  ArrowLeft,
  Upload,
  AlertCircle,
  ExternalLink,
  Sliders,
  Printer,
  Eye,
  EyeOff
} from 'lucide-react';

// ============================================================================
// LIVE FIREBASE CONFIGURATION (SHAMAR SIR COACHING CENTRE)
// ============================================================================
const firebaseConfig = {
  apiKey: 'AIzaSyDPVTO28-J59qwX047XIcw8EKRbY28ukSQ',
  authDomain: 'shamar-sir-coaching-centre.firebaseapp.com',
  projectId: 'shamar-sir-coaching-centre',
  storageBucket: 'shamar-sir-coaching-centre.firebasestorage.app',
  messagingSenderId: '1010087590588',
  appId: '1:1010087590588:web:9293892e6b3f067363eeb9'
};

let fbApp = null;
let fbAuth = null;
let fbDb = null;

try {
  fbApp = initializeApp(firebaseConfig);
  fbAuth = getAuth(fbApp);
  fbDb = getFirestore(fbApp);
} catch (err) {
  console.warn('Firebase initialization warning:', err);
}

// ============================================================================
// DEFAULT INSTITUTE SETTINGS & CONSTANTS (ZERO DEMO DATA)
// ============================================================================
const DEFAULT_SETTINGS = {
  id: 'main',
  instituteName: 'Shamar Sir Coaching Centre',
  shortTitle: 'Shamar Sir Coaching',
  academicSession: '2026-27',
  tagline: 'Strong Foundations in Mathematics, Science & English (Classes 7 to 12)',
  address: 'Singari Juria Road, Sillongani, Amtola, Nagaon - 782002, Assam',
  headerAddress: 'Address : 02, Amtola, Nagaon (Assam) 782002',
  phone: '+91 6001984131',
  upiId: 'mail2shamar-2@okhdfcbank',
  upiPayeeName: 'SHAMAR',
  signatoryName: 'Shamar Ali',
  signatoryDesignation: 'Founder & Director',
  adminId: 'Shamar sc',
  adminPassword: 'TanSham0009',
  classFees: {
    'Class 7 Foundation': 600,
    'Class 8 Foundation': 700,
    'Class 9 Pre-Board': 800,
    'Class 10 HSLC Board': 1000,
    'Class 11 HS': 1200,
    'Class 12 HS Board': 1500
  }
};

const CLASS_LIST = [
  'Class 7 Foundation',
  'Class 8 Foundation',
  'Class 9 Pre-Board',
  'Class 10 HSLC Board',
  'Class 11 HS',
  'Class 12 HS Board'
];

const SUBJECT_PREFS = [
  'All 3 Subjects (Maths, Science & English)',
  'Maths & Science',
  'Mathematics Only',
  'Science Only',
  'English Only'
];

const MENTOR_PHOTO = '100714.jpg';
const UPI_QR_IMAGE = '102772.png';

const formatINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const formatINR = (n) => "\u20B9" + Number(n || 0).toLocaleString("en-IN");
const digitsOnly = (s = '') => String(s).replace(/\D/g, '');
const waNumber = (phone = '+91 6001984131') => {
  const d = digitsOnly(phone);
  return d.length === 10 ? "91" + d : d;
};

const formatTelPhone = (phone = '+91 6001984131') => {
  const d = digitsOnly(phone);
  if (!d) return '+916001984131';
  if (d.length === 10) return `+91${d}`;
  return `+${d}`;
};

const handleCallClick = (e, phone, showToast) => {
  const tel = formatTelPhone(phone);
  try {
    navigator.clipboard?.writeText(phone || tel);
  } catch (_) {}
  if (showToast) {
    showToast(`Opening dialer for ${phone || tel} (number copied)`);
  }
  try {
    window.open(`tel:${tel}`, '_top');
  } catch (_) {}
};

// ============================================================================
// ZERO-DEPENDENCY PURE JS CANVAS-TO-PDF (PDF 1.4 /DCTDecode) GENERATOR
// ============================================================================
const downloadCanvasAsPdf = (canvas, filename, showToast) => {
  try {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    const base64 = dataUrl.split(',')[1];
    const binStr = atob(base64);
    const imgLen = binStr.length;
    const imgBytes = new Uint8Array(imgLen);
    for (let i = 0; i < imgLen; i++) imgBytes[i] = binStr.charCodeAt(i);

    const wPt = Math.round((canvas.width * 72) / 150);
    const hPt = Math.round((canvas.height * 72) / 150);

    const enc = new TextEncoder();
    const parts = [];
    const offsets = [0];
    let byteLen = 0;

    const pushStr = (s) => {
      const b = enc.encode(s);
      parts.push(b);
      byteLen += b.length;
    };
    const pushBytes = (b) => {
      parts.push(b);
      byteLen += b.length;
    };

    pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

    offsets.push(byteLen);
    pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

    offsets.push(byteLen);
    pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

    offsets.push(byteLen);
    pushStr(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
    );

    offsets.push(byteLen);
    pushStr(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgLen} >>\nstream\n`
    );
    pushBytes(imgBytes);
    pushStr('\nendstream\nendobj\n');

    const contentStream = `q\n${wPt} 0 0 ${hPt} 0 0 cm\n/Im0 Do\nQ\n`;
    offsets.push(byteLen);
    pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

    const xrefStart = byteLen;
    pushStr(`xref\n0 6\n0000000000 65535 f \n`);
    for (let i = 1; i <= 5; i++) {
      pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    const pdfBlob = new Blob(parts, { type: 'application/pdf' });
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (showToast) showToast('PDF downloaded!');
  } catch (err) {
    console.warn('PDF generation fallback to PNG:', err);
    try {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = filename.replace(/\.pdf$/i, '.png');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (showToast) showToast('Document downloaded!');
    } catch (_) {
      if (showToast) showToast('Unable to download file on this browser.');
    }
  }
};

const drawRoundedRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const generateIdCardPdf = (student, settings, showToast) => {
  if (!student) return;
  const canvas = document.createElement('canvas');
  canvas.width = 1050;
  canvas.height = 660;
  const ctx = canvas.getContext('2d');

  const finalize = (photoImg) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer border
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 8;
    drawRoundedRect(ctx, 18, 18, canvas.width - 36, canvas.height - 36, 28);
    ctx.stroke();

    // Header gradient
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, '#1E3A8A');
    grad.addColorStop(1, '#2563EB');
    ctx.fillStyle = grad;
    drawRoundedRect(ctx, 22, 22, canvas.width - 44, 155, 24);
    ctx.fill();

    // Header text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText(settings.instituteName || 'Shamar Sir Coaching Centre', 56, 82);
    ctx.fillStyle = '#DBEAFE';
    ctx.font = '22px sans-serif';
    ctx.fillText(settings.address || '', 56, 118);
    ctx.fillStyle = '#FCD34D';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`OFFICIAL STUDENT IDENTITY CARD  •  SESSION ${settings.academicSession || '2026-27'}`, 56, 154);

    // Photo frame
    ctx.save();
    drawRoundedRect(ctx, 56, 215, 210, 230, 22);
    ctx.clip();
    if (photoImg) {
      ctx.drawImage(photoImg, 56, 215, 210, 230);
    } else {
      ctx.fillStyle = '#DBEAFE';
      ctx.fillRect(56, 215, 210, 230);
      ctx.fillStyle = '#1E3A8A';
      ctx.font = 'bold 74px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(getInitials(student.fullName), 161, 355);
      ctx.textAlign = 'left';
    }
    ctx.restore();
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 56, 215, 210, 230, 22);
    ctx.stroke();

    // Student details
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(student.fullName || '', 300, 260);

    ctx.fillStyle = '#1D4ED8';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(`${student.studentId}  (Roll No. ${student.rollNo})`, 300, 305);

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`Class / Batch: ${student.className}`, 300, 352);
    ctx.font = '22px sans-serif';
    ctx.fillText(`Parent / Guardian: ${student.parentName}`, 300, 392);
    ctx.fillText(`Phone: +91 ${student.phone}`, 300, 428);
    ctx.fillText(`Subjects: ${student.subjects || 'Maths, Science & English'}`, 300, 464);

    // Footer bar
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(26, 510, canvas.width - 52, 124);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(26, 510);
    ctx.lineTo(canvas.width - 26, 510);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`Helpline: ${settings.phone}`, 56, 558);
    ctx.font = '18px sans-serif';
    ctx.fillText(`Verified Digital ID • Valid for Session ${settings.academicSession}`, 56, 594);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1E3A8A';
    ctx.font = 'italic bold 28px serif';
    ctx.fillText(settings.signatoryName || 'Shamar Ali', canvas.width - 56, 562);
    ctx.fillStyle = '#64748B';
    ctx.font = '18px sans-serif';
    ctx.fillText(`Authorized Signatory • ${settings.signatoryDesignation || 'Founder & Director'}`, canvas.width - 56, 594);
    ctx.textAlign = 'left';

    downloadCanvasAsPdf(canvas, `ID-Card-${student.studentId || student.rollNo}.pdf`, showToast);
  };

  if (student.photo) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finalize(img);
    img.onerror = () => finalize(null);
    img.src = student.photo;
  } else {
    finalize(null);
  }
};

const generateFeeReceiptPdf = (student, receipt, settings, showToast) => {
  if (!student || !receipt) return;
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#1E3A8A');
  grad.addColorStop(1, '#2563EB');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, 250);

  ctx.fillStyle = '#FCD34D';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('OFFICIAL FEE RECEIPT', 70, 75);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 50px sans-serif';
  ctx.fillText(settings.instituteName || 'Shamar Sir Coaching Centre', 70, 140);
  ctx.fillStyle = '#DBEAFE';
  ctx.font = '24px sans-serif';
  ctx.fillText(settings.address || '', 70, 185);
  ctx.fillText(`Helpline / WhatsApp: ${settings.phone}  |  UPI: ${settings.upiId}`, 70, 222);

  // Meta box
  ctx.fillStyle = '#F8FAFC';
  drawRoundedRect(ctx, 70, 300, 1100, 140, 20);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('RECEIPT NUMBER', 105, 348);
  ctx.fillText('DATE PAID', 520, 348);
  ctx.fillText('ACADEMIC SESSION', 860, 348);

  ctx.fillStyle = '#1E3A8A';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(receipt.receiptNo || 'SSCC-RCP-2026', 105, 398);
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(receipt.paidDate || todayISO(), 520, 398);
  ctx.fillText(settings.academicSession || '2026-27', 860, 398);

  // Student & Fee details table
  const rows = [
    ['Student Full Name', student.fullName],
    ['Student ID / Roll No.', `${student.studentId}  (Roll ${student.rollNo})`],
    ['Class / Batch', student.className],
    ['Parent / Guardian', `${student.parentName} (+91 ${student.phone})`],
    ['Fee Month / Description', receipt.month || 'Monthly Tuition Fee'],
    ['Payment Mode', receipt.utr ? 'UPI / Online Transfer' : 'UPI / Cash'],
    ['UTR / Transaction Ref', receipt.utr || 'Verified by Admin']
  ];

  let y = 500;
  rows.forEach(([label, val], idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    ctx.fillRect(70, y, 1100, 82);
    ctx.strokeStyle = '#E2E8F0';
    ctx.strokeRect(70, y, 1100, 82);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(label, 105, y + 50);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(val || ''), 1135, y + 50);
    ctx.textAlign = 'left';
    y += 82;
  });

  // Amount Paid highlight
  y += 35;
  ctx.fillStyle = '#ECFDF5';
  drawRoundedRect(ctx, 70, y, 1100, 125, 20);
  ctx.fill();
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#065F46';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('TOTAL AMOUNT RECEIVED', 110, y + 74);
  ctx.textAlign = 'right';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(`INR ${Number(receipt.amount || 0).toLocaleString('en-IN')}/-`, 1130, y + 78);
  ctx.textAlign = 'left';

  // PAID stamp
  ctx.save();
  ctx.translate(250, y + 260);
  ctx.rotate(-0.18);
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, -120, -45, 240, 90, 14);
  ctx.stroke();
  ctx.fillStyle = '#059669';
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAID', 0, 16);
  ctx.restore();

  // Signatory
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E3A8A';
  ctx.font = 'italic bold 42px serif';
  ctx.fillText(settings.signatoryName || 'Shamar Ali', 1150, 1520);
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Authorized Signatory • ${settings.signatoryDesignation || 'Founder & Director'}`, 1150, 1562);
  ctx.fillStyle = '#64748B';
  ctx.font = '20px sans-serif';
  ctx.fillText(settings.instituteName || 'Shamar Sir Coaching Centre', 1150, 1598);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '20px sans-serif';
  ctx.fillText('This is a computer-generated official fee receipt.', 620, 1690);
  ctx.textAlign = 'left';

  downloadCanvasAsPdf(canvas, `Fee-Receipt-${receipt.receiptNo || student.rollNo}.pdf`, showToast);
};

const generateReportCardPdf = (student, result, settings, showToast) => {
  if (!student || !result) return;
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext('2d');

  const total = Number(result.maths || 0) + Number(result.science || 0) + Number(result.english || 0);
  const pct = ((total / 300) * 100).toFixed(1);
  const overallGrade = calcGrade(pct);
  const passed = Number(result.maths) >= 33 && Number(result.science) >= 33 && Number(result.english) >= 33;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#1E3A8A');
  grad.addColorStop(1, '#2563EB');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, 260);

  ctx.fillStyle = '#FCD34D';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`OFFICIAL PROGRESS REPORT CARD  •  SESSION ${settings.academicSession || '2026-27'}`, 70, 72);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 50px sans-serif';
  ctx.fillText(settings.instituteName || 'Shamar Sir Coaching Centre', 70, 138);
  ctx.fillStyle = '#DBEAFE';
  ctx.font = '24px sans-serif';
  ctx.fillText(settings.address || '', 70, 182);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(result.examTitle || 'Monthly Unit Test', 70, 228);

  // Student info box
  ctx.fillStyle = '#F8FAFC';
  drawRoundedRect(ctx, 70, 310, 1100, 170, 20);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('STUDENT NAME', 105, 358);
  ctx.fillText('CLASS / BATCH', 680, 358);
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(student.fullName || '', 105, 404);
  ctx.fillStyle = '#1D4ED8';
  ctx.fillText(student.className || '', 680, 404);

  ctx.fillStyle = '#475569';
  ctx.font = '24px sans-serif';
  ctx.fillText(`Parent: ${student.parentName}`, 105, 450);
  ctx.fillText(`Roll No.: ${student.rollNo}  |  ID: ${student.studentId}`, 680, 450);

  // Marks Table
  let y = 540;
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(70, y, 1100, 76);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('SUBJECT', 105, y + 48);
  ctx.textAlign = 'center';
  ctx.fillText('MAX MARKS', 620, y + 48);
  ctx.fillText('MARKS OBTAINED', 850, y + 48);
  ctx.fillText('GRADE', 1070, y + 48);
  ctx.textAlign = 'left';
  y += 76;

  [
    { name: 'Mathematics', score: result.maths },
    { name: 'Science', score: result.science },
    { name: 'English', score: result.english }
  ].forEach((row, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    ctx.fillRect(70, y, 1100, 92);
    ctx.strokeStyle = '#E2E8F0';
    ctx.strokeRect(70, y, 1100, 92);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(row.name, 105, y + 56);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748B';
    ctx.font = '26px sans-serif';
    ctx.fillText('100', 620, y + 56);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(String(row.score ?? 0), 850, y + 56);
    ctx.fillStyle = '#1D4ED8';
    ctx.fillText(calcGrade(row.score), 1070, y + 56);
    ctx.textAlign = 'left';
    y += 92;
  });

  // Summary box
  y += 45;
  ctx.fillStyle = passed ? '#ECFDF5' : '#FEF2F2';
  drawRoundedRect(ctx, 70, y, 1100, 150, 22);
  ctx.fill();
  ctx.strokeStyle = passed ? '#10B981' : '#EF4444';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('TOTAL MARKS', 110, y + 52);
  ctx.fillText('PERCENTAGE', 410, y + 52);
  ctx.fillText('OVERALL GRADE', 690, y + 52);
  ctx.fillText('RESULT', 980, y + 52);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(`${total} / 300`, 110, y + 108);
  ctx.fillStyle = passed ? '#059669' : '#DC2626';
  ctx.fillText(`${pct}%`, 410, y + 108);
  ctx.fillStyle = '#1E3A8A';
  ctx.fillText(overallGrade, 690, y + 108);
  ctx.fillStyle = passed ? '#059669' : '#DC2626';
  ctx.fillText(passed ? 'PASS' : 'FAIL', 980, y + 108);

  // Signatory
  ctx.fillStyle = '#64748B';
  ctx.font = '22px sans-serif';
  ctx.fillText(`Helpline: ${settings.phone}`, 70, 1525);
  ctx.fillText(`Published Date: ${result.publishedDate || todayISO()}`, 70, 1562);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E3A8A';
  ctx.font = 'italic bold 42px serif';
  ctx.fillText(settings.signatoryName || 'Shamar Ali', 1150, 1520);
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 24px sans-
