import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';
import {
  Home,
  BookOpen,
  Award,
  CreditCard,
  User,
  Users,
  Bell,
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
  Upload,
  AlertCircle,
  ExternalLink,
  Sliders,
  Eye,
  EyeOff,
  Menu,
  X,
  GraduationCap,
  ArrowLeft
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
  upiPayeeName: 'SHAMAR SIR COACHING',
  signatoryName: 'Shamar Ali',
  signatoryDesignation: 'Teacher & Mentor',
  adminId: 'Shamar sc',
  adminPassword: 'TanSham0009',
  classFees: {
    'Class 7 Foundation': 500,
    'Class 8 Foundation': 500,
    'Class 9 Pre-Board': 600,
    'Class 10 HSLC Board': 700,
    'Class 11 HS': 1200,
    'Class 12 HS Board': 1200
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
  ' Both Mathematics & Science',
  'Maths & English Grammar',
  'Mathematics Only',
  'Science Only',
  'English Grammar Only'
];

const INSTITUTE_LOGO = '/logo.png';
const MENTOR_PHOTO = '/100714.jpg';
const UPI_QR_IMAGE = '/102772.png';

// ============================================================================
// UTILITY HELPERS
// ============================================================================
const formatINR = (n) => '\u20B9' + Number(n || 0).toLocaleString('en-IN');

const digitsOnly = (s = '') => String(s).replace(/\D/g, '');

const waNumber = (phone = '+91 6001984131') => {
  const d = digitsOnly(phone);
  return d.length === 10 ? '91' + d : d;
};

const formatTelPhone = (phone = '+91 6001984131') => {
  const d = digitsOnly(phone);
  if (!d) return '+916001984131';
  if (d.length === 10) return '+91' + d;
  return '+' + d;
};

const todayISO = () => new Date().toISOString().split('T')[0];

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'SS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const calcGrade = (score) => {
  const n = Number(score || 0);
  if (n >= 90) return 'A+';
  if (n >= 80) return 'A';
  if (n >= 70) return 'B+';
  if (n >= 60) return 'B';
  if (n >= 50) return 'C';
  if (n >= 33) return 'D';
  return 'F';
};

const makeId = (prefix) =>
  prefix + '-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();

const handleCallClick = (e, phone, showToast) => {
  if (e && e.preventDefault) e.preventDefault();
  const tel = formatTelPhone(phone);
  try {
    navigator.clipboard?.writeText(phone || tel);
  } catch (_) {}
  if (showToast) {
    showToast('Opening dialer for ' + (phone || tel) + ' (number copied)');
  }
  try {
    window.location.href = 'tel:' + tel;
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
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
        wPt +
        ' ' +
        hPt +
        '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n'
    );

    offsets.push(byteLen);
    pushStr(
      '4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' +
        canvas.width +
        ' /Height ' +
        canvas.height +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
        imgLen +
        ' >>\nstream\n'
    );
    pushBytes(imgBytes);
    pushStr('\nendstream\nendobj\n');

    const contentStream = 'q\n' + wPt + ' 0 0 ' + hPt + ' 0 0 cm\n/Im0 Do\nQ\n';
    offsets.push(byteLen);
    pushStr(
      '5 0 obj\n<< /Length ' + contentStream.length + ' >>\nstream\n' + contentStream + 'endstream\nendobj\n'
    );

    const xrefStart = byteLen;
    pushStr('xref\n0 6\n0000000000 65535 f \n');
    for (let i = 1; i <= 5; i++) {
      pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
    }
    pushStr('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xrefStart + '\n%%EOF');

    const pdfBlob = new Blob(parts, { type: 'application/pdf' });
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.pdf') ? filename : filename + '.pdf';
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

    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 8;
    drawRoundedRect(ctx, 18, 18, canvas.width - 36, canvas.height - 36, 28);
    ctx.stroke();

    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, '#1E3A8A');
    grad.addColorStop(1, '#2563EB');
    ctx.fillStyle = grad;
    drawRoundedRect(ctx, 22, 22, canvas.width - 44, 155, 24);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText(settings.instituteName || 'Shamar Sir Coaching Centre', 56, 82);
    ctx.fillStyle = '#DBEAFE';
    ctx.font = '22px sans-serif';
    ctx.fillText(settings.address || '', 56, 118);
    ctx.fillStyle = '#FCD34D';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('OFFICIAL STUDENT IDENTITY CARD  |  SESSION ' + (settings.academicSession || '2026-27'), 56, 154);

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

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(student.fullName || '', 300, 260);

    ctx.fillStyle = '#1D4ED8';
    ctx.font = 'bold 28px monospace';
    ctx.fillText((student.studentId || '') + '  (Roll No. ' + (student.rollNo || '') + ')', 300, 305);

    ctx.fillStyle = '#334155';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Class / Batch: ' + (student.className || ''), 300, 352);
    ctx.font = '22px sans-serif';
    ctx.fillText('Parent / Guardian: ' + (student.parentName || ''), 300, 392);
    ctx.fillText('Phone: +91 ' + (student.phone || ''), 300, 428);
    ctx.fillText('Subjects: ' + (student.subjects || 'Maths, Science & English'), 300, 464);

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
    ctx.fillText('Helpline: ' + (settings.phone || ''), 56, 558);
    ctx.font = '18px sans-serif';
    ctx.fillText('Verified Digital ID | Valid for Session ' + (settings.academicSession || '2026-27'), 56, 594);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1E3A8A';
    ctx.font = 'italic bold 28px serif';
    ctx.fillText(settings.signatoryName || 'Shamar Ali', canvas.width - 56, 562);
    ctx.fillStyle = '#64748B';
    ctx.font = '18px sans-serif';
    ctx.fillText(
      'Authorized Signatory | ' + (settings.signatoryDesignation || 'Founder & Director'),
      canvas.width - 56,
      594
    );
    ctx.textAlign = 'left';

    downloadCanvasAsPdf(canvas, 'ID-Card-' + (student.studentId || student.rollNo || 'Student') + '.pdf', showToast);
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
  ctx.fillText('Helpline / WhatsApp: ' + (settings.phone || '') + '  |  UPI: ' + (settings.upiId || ''), 70, 222);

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

  const rows = [
    ['Student Full Name', student.fullName],
    ['Student ID / Roll No.', (student.studentId || '') + '  (Roll ' + (student.rollNo || '') + ')'],
    ['Class / Batch', student.className],
    ['Parent / Guardian', (student.parentName || '') + ' (+91 ' + (student.phone || '') + ')'],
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
  ctx.fillText('INR ' + Number(receipt.amount || 0).toLocaleString('en-IN') + '/-', 1130, y + 78);
  ctx.textAlign = 'left';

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

  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E3A8A';
  ctx.font = 'italic bold 42px serif';
  ctx.fillText(settings.signatoryName || 'Shamar Ali', 1150, 1520);
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(
    'Authorized Signatory | ' + (settings.signatoryDesignation || 'Teacher & Monitor'),
    1150,
    1562
  );
  ctx.fillStyle = '#64748B';
  ctx.font = '20px sans-serif';
  ctx.fillText(settings.instituteName || 'Shamar Sir Coaching Centre', 1150, 1598);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '20px sans-serif';
  ctx.fillText('This is a computer-generated official fee receipt.', 620, 1690);
  ctx.textAlign = 'left';

  downloadCanvasAsPdf(canvas, 'Fee-Receipt-' + (receipt.receiptNo || student.rollNo || 'Receipt') + '.pdf', showToast);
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

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#1E3A8A');
  grad.addColorStop(1, '#2563EB');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, 260);

  ctx.fillStyle = '#FCD34D';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('OFFICIAL PROGRESS REPORT CARD  |  SESSION ' + (settings.academicSession || '2026-27'), 70, 72);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 50px sans-serif';
  ctx.fillText(settings.instituteName || 'Shamar Sir Coaching Centre', 70, 138);
  ctx.fillStyle = '#DBEAFE';
  ctx.font = '24px sans-serif';
  ctx.fillText(settings.address || '', 70, 182);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(result.examTitle || 'Monthly Unit Test', 70, 228);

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
  ctx.fillText('Parent: ' + (student.parentName || ''), 105, 450);
  ctx.fillText('Roll No.: ' + (student.rollNo || '') + '  |  ID: ' + (student.studentId || ''), 680, 450);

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
  ctx.fillText(total + ' / 300', 110, y + 108);
  ctx.fillStyle = passed ? '#059669' : '#DC2626';
  ctx.fillText(pct + '%', 410, y + 108);
  ctx.fillStyle = '#1E3A8A';
  ctx.fillText(overallGrade, 690, y + 108);
  ctx.fillStyle = passed ? '#059669' : '#DC2626';
  ctx.fillText(passed ? 'PASS' : 'FAIL', 980, y + 108);

  ctx.fillStyle = '#64748B';
  ctx.font = '22px sans-serif';
  ctx.fillText('Helpline: ' + (settings.phone || ''), 70, 1525);
  ctx.fillText('Published Date: ' + (result.publishedDate || todayISO()), 70, 1562);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E3A8A';
  ctx.font = 'italic bold 42px serif';
  ctx.fillText(settings.signatoryName || 'Shamar Ali', 1150, 1520);
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(
    'Authorized Signatory | ' + (settings.signatoryDesignation || 'Founder & Director'),
    1150,
    1562
  );
  ctx.fillStyle = '#64748B';
  ctx.font = '20px sans-serif';
  ctx.fillText(settings.instituteName || 'Shamar Sir Coaching Centre', 1150, 1598);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '20px sans-serif';
  ctx.fillText('This is an official computer-generated progress report card.', 620, 1690);
  ctx.textAlign = 'left';

  downloadCanvasAsPdf(canvas, 'Report-Card-' + (student.studentId || student.rollNo || 'Report') + '.pdf', showToast);
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [cloudOnline, setCloudOnline] = useState(false);
  const [toast, setToast] = useState('');

  // Core Data synced with Firestore
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [students, setStudents] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [results, setResults] = useState([]);
  const [notices, setNotices] = useState([]);

  // Admission Form State
  const [admForm, setAdmForm] = useState({
    fullName: '',
    parentName: '',
    phone: '',
    className: CLASS_LIST[2],
    subjects: SUBJECT_PREFS[0],
    photo: ''
  });
  const [admSubmitted, setAdmSubmitted] = useState(false);

  // Student Portal Lookup / Login State
  const [portalQuery, setPortalQuery] = useState('');
  const [activeStudentId, setActiveStudentId] = useState('');

  // UPI Fee Payment Form State
  const [feeClass, setFeeClass] = useState(CLASS_LIST[2]);
  const [feeSubmitForm, setFeeSubmitForm] = useState({
    studentQuery: '',
    month: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
    amount: 800,
    utr: ''
  });

  // Admin Auth & Sub-tab State
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoginId, setAdminLoginId] = useState('');
  const [adminLoginPass, setAdminLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [adminTab, setAdminTab] = useState('admissions');
  const [studentSearch, setStudentSearch] = useState('');

  // Admin Forms
  const [newStudent, setNewStudent] = useState({
    fullName: '',
    parentName: '',
    phone: '',
    className: CLASS_LIST[2],
    subjects: SUBJECT_PREFS[0]
  });
  const [newReceipt, setNewReceipt] = useState({
    studentId: '',
    month: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
    amount: 800,
    utr: ''
  });
  const [newResult, setNewResult] = useState({
    studentId: '',
    examTitle: 'Monthly Unit Test',
    maths: '',
    science: '',
    english: ''
  });
  const [newNotice, setNewNotice] = useState({ title: '', body: '', important: false });
  const [editSettings, setEditSettings] = useState(DEFAULT_SETTINGS);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  // Firebase Auth & Real-time Listeners
  useEffect(() => {
    if (!fbAuth || !fbDb) return;
    let unsubs = [];

    const unsubAuth = onAuthStateChanged(fbAuth, (user) => {
      if (!user) {
        signInAnonymously(fbAuth).catch((err) => {
          console.warn('Anonymous auth error:', err);
        });
        return;
      }

      setCloudOnline(true);

      const u1 = onSnapshot(
        doc(fbDb, 'settings', 'main'),
        (snap) => {
          if (snap.exists()) {
            const merged = {
              ...DEFAULT_SETTINGS,
              ...snap.data(),
              classFees: { ...DEFAULT_SETTINGS.classFees, ...(snap.data().classFees || {}) }
            };
            setSettings(merged);
            setEditSettings(merged);
          }
        },
        () => setCloudOnline(false)
      );

      const u2 = onSnapshot(collection(fbDb, 'students'), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setStudents(list);
      });

      const u3 = onSnapshot(collection(fbDb, 'admissions'), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setAdmissions(list);
      });

      const u4 = onSnapshot(collection(fbDb, 'receipts'), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setReceipts(list);
      });

      const u5 = onSnapshot(collection(fbDb, 'results'), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setResults(list);
      });

      const u6 = onSnapshot(collection(fbDb, 'notices'), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setNotices(list);
      });

      unsubs = [u1, u2, u3, u4, u5, u6];
    });

    return () => {
      unsubAuth();
      unsubs.forEach((fn) => fn && fn());
    };
  }, []);

  // Keep fee amount synced with selected class
  useEffect(() => {
    const fee = settings.classFees?.[feeClass] || 800;
    setFeeSubmitForm((prev) => ({ ...prev, amount: fee }));
  }, [feeClass, settings.classFees]);

  // Matched student in Student Portal
  const activeStudent = useMemo(() => {
    if (activeStudentId) {
      return students.find((s) => s.id === activeStudentId) || null;
    }
    return null;
  }, [activeStudentId, students]);

  // Pre-fill Pay Fees form when a student logs in
  useEffect(() => {
    if (activeStudent) {
      if (activeStudent.className && CLASS_LIST.includes(activeStudent.className)) {
        setFeeClass(activeStudent.className);
      }
      setFeeSubmitForm((prev) => ({
        ...prev,
        studentQuery: activeStudent.studentId || activeStudent.fullName || ''
      }));
    }
  }, [activeStudent]);

  const studentReceipts = useMemo(() => {
    if (!activeStudent) return [];
    return receipts.filter(
      (r) =>
        (r.studentId === activeStudent.studentId || r.studentDocId === activeStudent.id) &&
        r.status !== 'pending'
    );
  }, [activeStudent, receipts]);

  const studentPendingReceipts = useMemo(() => {
    if (!activeStudent) return [];
    return receipts.filter(
      (r) =>
        (r.studentId === activeStudent.studentId || r.studentDocId === activeStudent.id) &&
        r.status === 'pending'
    );
  }, [activeStudent, receipts]);

  const currentMonthLabel = useMemo(
    () => new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }),
    []
  );

  const isCurrentMonthPaid = useMemo(() => {
    if (!activeStudent) return false;
    return studentReceipts.some(
      (r) => (r.month || '').toLowerCase() === currentMonthLabel.toLowerCase()
    );
  }, [activeStudent, studentReceipts, currentMonthLabel]);

  const studentResults = useMemo(() => {
    if (!activeStudent) return [];
    return results.filter(
      (r) => r.studentId === activeStudent.studentId || r.studentDocId === activeStudent.id
    );
  }, [activeStudent, results]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        (s.fullName || '').toLowerCase().includes(q) ||
        (s.studentId || '').toLowerCase().includes(q) ||
        String(s.rollNo || '').toLowerCase().includes(q) ||
        (s.phone || '').includes(q) ||
        (s.className || '').toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const totalCollected = useMemo(
    () =>
      receipts
        .filter((r) => r.status !== 'pending')
        .reduce((sum, r) => sum + Number(r.amount || 0), 0),
    [receipts]
  );

  // Compress photo upload to keep Firestore documents small
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        const maxSide = 260;
        const scale = Math.min(maxSide / img.width, maxSide / img.height, 1);
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, c.width, c.height);
        setAdmForm((prev) => ({ ...prev, photo: c.toDataURL('image/jpeg', 0.78) }));
        showToast('Photo attached!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Submit Admission Application
  const submitAdmission = async (e) => {
    e.preventDefault();
    if (!admForm.fullName.trim() || !admForm.parentName.trim() || digitsOnly(admForm.phone).length < 10) {
      showToast('Please enter student name, parent name, and a valid 10-digit phone.');
      return;
    }
    const id = makeId('ADM');
    const payload = {
      id,
      fullName: admForm.fullName.trim(),
      parentName: admForm.parentName.trim(),
      phone: digitsOnly(admForm.phone).slice(-10),
      className: admForm.className,
      subjects: admForm.subjects,
      photo: admForm.photo || '',
      status: 'pending',
      appliedDate: todayISO(),
      createdAt: Date.now()
    };
    try {
      if (fbDb) {
        await setDoc(doc(fbDb, 'admissions', id), payload);
      } else {
        setAdmissions((prev) => [payload, ...prev]);
      }
      setAdmSubmitted(true);
      showToast('Admission form submitted successfully!');
    } catch (err) {
      console.error(err);
      showToast('Could not save admission. Check connection.');
    }
  };

  // Lookup / Login Student in Portal
  const lookupStudent = (e) => {
    e.preventDefault();
    const q = portalQuery.trim().toLowerCase();
    if (!q) {
      showToast('Enter Student ID, Roll No., or Phone Number');
      return;
    }
    const qDigits = digitsOnly(q);
    const match = students.find(
      (s) =>
        (s.studentId || '').toLowerCase() === q ||
        String(s.rollNo || '').toLowerCase() === q ||
        (qDigits.length >= 10 && digitsOnly(s.phone).endsWith(qDigits.slice(-10))) ||
        (s.fullName || '').toLowerCase() === q
    );
    if (match) {
      setActiveStudentId(match.id);
      setTab('home');
      showToast('Welcome, ' + match.fullName + '!');
    } else {
      setActiveStudentId('');
      showToast('No student record found. Check ID, Roll No., or Phone.');
    }
  };

  const handleStudentLogout = () => {
    setActiveStudentId('');
    setPortalQuery('');
    setTab('home');
    setMenuOpen(false);
    showToast('Logged out successfully');
  };

  // Submit UPI Payment Proof (Pending Admin Verification)
  const submitUpiProof = async (e) => {
    e.preventDefault();
    if (!feeSubmitForm.studentQuery.trim() || !feeSubmitForm.utr.trim()) {
      showToast('Enter Student Name/ID and UPI UTR / Transaction Reference.');
      return;
    }
    const q = feeSubmitForm.studentQuery.trim().toLowerCase();
    const matched = students.find(
      (s) =>
        (s.studentId || '').toLowerCase() === q ||
        String(s.rollNo || '').toLowerCase() === q ||
        (s.fullName || '').toLowerCase().includes(q)
    );
    const id = makeId('RCP');
    const payload = {
      id,
      receiptNo: 'SSCC-RCP-' + String(Date.now()).slice(-6),
      studentDocId: matched ? matched.id : '',
      studentId: matched ? matched.studentId : feeSubmitForm.studentQuery.trim(),
      studentName: matched ? matched.fullName : feeSubmitForm.studentQuery.trim(),
      className: matched ? matched.className : feeClass,
      month: feeSubmitForm.month.trim() || 'Monthly Fee',
      amount: Number(feeSubmitForm.amount || 0),
      utr: feeSubmitForm.utr.trim(),
      paidDate: todayISO(),
      status: 'pending',
      createdAt: Date.now()
    };
    try {
      if (fbDb) {
        await setDoc(doc(fbDb, 'receipts', id), payload);
      } else {
        setReceipts((prev) => [payload, ...prev]);
      }
      setFeeSubmitForm((prev) => ({ ...prev, utr: '' }));
      showToast('Payment proof submitted for verification!');
    } catch (err) {
      console.error(err);
      showToast('Failed to submit payment proof.');
    }
  };

  // Admin Login
  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (
      adminLoginId.trim() === (settings.adminId || DEFAULT_SETTINGS.adminId) &&
      adminLoginPass === (settings.adminPassword || DEFAULT_SETTINGS.adminPassword)
    ) {
      setIsAdmin(true);
      setAdminLoginPass('');
      showToast('Admin Dashboard unlocked');
    } else {
      showToast('Invalid Admin ID or Password');
    }
  };

  // Approve Admission -> Create Student
  const approveAdmission = async (adm) => {
    const nextRoll = students.length + 1;
    const rollStr = String(nextRoll).padStart(2, '0');
    const studentId = 'SSCC-' + new Date().getFullYear() + '-' + String(nextRoll).padStart(3, '0');
    const stuDocId = makeId('STU');
    const stuPayload = {
      id: stuDocId,
      studentId,
      rollNo: rollStr,
      fullName: adm.fullName,
      parentName: adm.parentName,
      phone: adm.phone,
      className: adm.className,
      subjects: adm.subjects,
      photo: adm.photo || '',
      joinedDate: todayISO(),
      createdAt: Date.now()
    };
    try {
      if (fbDb) {
        await setDoc(doc(fbDb, 'students', stuDocId), stuPayload);
        await updateDoc(doc(fbDb, 'admissions', adm.id), { status: 'approved', studentId });
      } else {
        setStudents((prev) => [stuPayload, ...prev]);
        setAdmissions((prev) => prev.map((a) => (a.id === adm.id ? { ...a, status: 'approved', studentId } : a)));
      }
      showToast('Approved! Student ID: ' + studentId);
    } catch (err) {
      console.error(err);
      showToast('Failed to approve admission.');
    }
  };

  const deleteAdmission = async (id) => {
    try {
      if (fbDb) await deleteDoc(doc(fbDb, 'admissions', id));
      else setAdmissions((prev) => prev.filter((a) => a.id !== id));
      showToast('Application removed');
    } catch (_) {}
  };

  // Add Student Manually
  const addStudentManual = async (e) => {
    e.preventDefault();
    if (!newStudent.fullName.trim() || !newStudent.parentName.trim()) {
      showToast('Student Name and Parent Name are required');
      return;
    }
    const nextRoll = students.length + 1;
    const studentId = 'SSCC-' + new Date().getFullYear() + '-' + String(nextRoll).padStart(3, '0');
    const id = makeId('STU');
    const payload = {
      id,
      studentId,
      rollNo: String(nextRoll).padStart(2, '0'),
      fullName: newStudent.fullName.trim(),
      parentName: newStudent.parentName.trim(),
      phone: digitsOnly(newStudent.phone).slice(-10),
      className: newStudent.className,
      subjects: newStudent.subjects,
      photo: '',
      joinedDate: todayISO(),
      createdAt: Date.now()
    };
    try {
      if (fbDb) await setDoc(doc(fbDb, 'students', id), payload);
      else setStudents((prev) => [payload, ...prev]);
      setNewStudent({
        fullName: '',
        parentName: '',
        phone: '',
        className: CLASS_LIST[2],
        subjects: SUBJECT_PREFS[0]
      });
      showToast('Student added (' + studentId + ')');
    } catch (_) {
      showToast('Error adding student');
    }
  };

  const deleteStudent = async (id) => {
    try {
      if (fbDb) await deleteDoc(doc(fbDb, 'students', id));
      else setStudents((prev) => prev.filter((s) => s.id !== id));
      showToast('Student deleted');
    } catch (_) {}
  };

  // Record Fee Receipt (Admin)
  const addFeeReceipt = async (e) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === newReceipt.studentId);
    if (!stu) {
      showToast('Select a student first');
      return;
    }
    const id = makeId('RCP');
    const payload = {
      id,
      receiptNo: 'SSCC-RCP-' + String(Date.now()).slice(-6),
      studentDocId: stu.id,
      studentId: stu.studentId,
      studentName: stu.fullName,
      className: stu.className,
      month: newReceipt.month.trim() || 'Monthly Fee',
      amount: Number(newReceipt.amount || 0),
      utr: newReceipt.utr.trim(),
      paidDate: todayISO(),
      status: 'paid',
      createdAt: Date.now()
    };
    try {
      if (fbDb) await setDoc(doc(fbDb, 'receipts', id), payload);
      else setReceipts((prev) => [payload, ...prev]);
      setNewReceipt((prev) => ({ ...prev, utr: '' }));
      showToast('Receipt recorded!');
    } catch (_) {
      showToast('Error saving receipt');
    }
  };

  const verifyReceipt = async (id) => {
    try {
      if (fbDb) await updateDoc(doc(fbDb, 'receipts', id), { status: 'paid' });
      else setReceipts((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'paid' } : r)));
      showToast('Payment marked as PAID');
    } catch (_) {}
  };

  const deleteReceipt = async (id) => {
    try {
      if (fbDb) await deleteDoc(doc(fbDb, 'receipts', id));
      else setReceipts((prev) => prev.filter((r) => r.id !== id));
      showToast('Receipt removed');
    } catch (_) {}
  };

  // Publish Result (Admin)
  const addResult = async (e) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === newResult.studentId);
    if (!stu) {
      showToast('Select a student first');
      return;
    }
    const id = makeId('RES');
    const payload = {
      id,
      studentDocId: stu.id,
      studentId: stu.studentId,
      studentName: stu.fullName,
      className: stu.className,
      examTitle: newResult.examTitle.trim() || 'Monthly Unit Test',
      maths: Number(newResult.maths || 0),
      science: Number(newResult.science || 0),
      english: Number(newResult.english || 0),
      publishedDate: todayISO(),
      createdAt: Date.now()
    };
    try {
      if (fbDb) await setDoc(doc(fbDb, 'results', id), payload);
      else setResults((prev) => [payload, ...prev]);
      setNewResult((prev) => ({ ...prev, maths: '', science: '', english: '' }));
      showToast('Result published!');
    } catch (_) {
      showToast('Error publishing result');
    }
  };

  const deleteResult = async (id) => {
    try {
      if (fbDb) await deleteDoc(doc(fbDb, 'results', id));
      else setResults((prev) => prev.filter((r) => r.id !== id));
      showToast('Result deleted');
    } catch (_) {}
  };

  // Post Notice (Admin)
  const addNotice = async (e) => {
    e.preventDefault();
    if (!newNotice.title.trim() || !newNotice.body.trim()) {
      showToast('Enter notice title and message');
      return;
    }
    const id = makeId('NTC');
    const payload = {
      id,
      title: newNotice.title.trim(),
      body: newNotice.body.trim(),
      important: Boolean(newNotice.important),
      date: todayISO(),
      createdAt: Date.now()
    };
    try {
      if (fbDb) await setDoc(doc(fbDb, 'notices', id), payload);
      else setNotices((prev) => [payload, ...prev]);
      setNewNotice({ title: '', body: '', important: false });
      showToast('Notice posted live!');
    } catch (_) {
      showToast('Error posting notice');
    }
  };

  const deleteNotice = async (id) => {
    try {
      if (fbDb) await deleteDoc(doc(fbDb, 'notices', id));
      else setNotices((prev) => prev.filter((n) => n.id !== id));
      showToast('Notice removed');
    } catch (_) {}
  };

  // Save Institute Settings (Admin)
  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      if (fbDb) await setDoc(doc(fbDb, 'settings', 'main'), editSettings);
      setSettings(editSettings);
      showToast('Institute settings saved to Cloud!');
    } catch (_) {
      showToast('Error saving settings');
    }
  };

  // Theme helper classes
  const bgPage = dark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const cardCls = dark
    ? 'bg-slate-900 border border-slate-800 text-slate-100'
    : 'bg-white border border-slate-200 text-slate-900';
  const inputCls = dark
    ? 'w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-pink-500 focus:outline-none'
    : 'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-pink-600 focus:outline-none';
  const subText = dark ? 'text-slate-400' : 'text-slate-600';

  const upiDeepLink =
    'upi://pay?pa=' +
    encodeURIComponent(settings.upiId) +
    '&pn=' +
    encodeURIComponent(settings.upiPayeeName || 'SHAMAR') +
    '&am=' +
    encodeURIComponent(String(feeSubmitForm.amount || 800)) +
    '&cu=INR&tn=' +
    encodeURIComponent('Coaching Fee - ' + (feeSubmitForm.month || 'Monthly'));

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'admission', label: 'Admission', icon: BookOpen },
    { id: 'portal', label: 'Portal', icon: Award },
    { id: 'fees', label: 'Pay Fees', icon: CreditCard }
  ];

  const isAuthenticated = Boolean(activeStudent || isAdmin);

  return (
    <div className={'min-h-screen transition-colors duration-200 ' + (isAuthenticated ? 'pb-24 ' : 'pb-10 ') + bgPage}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xl border border-pink-500/40">
          {toast}
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-pink-600 via-rose-600 to-fuchsia-700 text-white shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            {!logoError ? (
              <img
                src={INSTITUTE_LOGO}
                alt={settings.shortTitle || 'Institute Logo'}
                onError={() => setLogoError(true)}
                className="h-10 w-10 rounded-full border-2 border-white/80 bg-white object-contain p-0.5 shadow"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-300/80 bg-blue-950 text-amber-300 shadow">
                <GraduationCap className="h-5 w-5" />
              </div>
            )}
            <div>
              <h1 className="text-base font-extrabold leading-tight tracking-tight">
                {settings.shortTitle || 'Shamar Sir Coaching'}
              </h1>
              <p className="text-[11px] text-pink-100">Session {settings.academicSession}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle theme"
              className="rounded-full bg-white/15 p-2 hover:bg-white/25 transition"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((m) => !m)}
              aria-label="Open menu"
              className="rounded-full bg-white/15 p-2 hover:bg-white/25 transition"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Hamburger Menu Drawer */}
        {menuOpen && (
          <div className="border-t border-white/15 bg-slate-900/95 backdrop-blur-md text-white shadow-xl">
            <div className="mx-auto max-w-4xl px-4 py-3 space-y-2">
              {activeStudent && (
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-extrabold text-pink-300">{activeStudent.fullName}</p>
                    <p className="text-[11px] text-slate-300">
                      {activeStudent.studentId} • {activeStudent.className}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleStudentLogout}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500 transition"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </div>
              )}

              {isAuthenticated && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setTab(item.id);
                          setMenuOpen(false);
                        }}
                        className={
                          'flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ' +
                          (tab === item.id ? 'bg-pink-600 text-white' : 'bg-white/10 text-slate-200 hover:bg-white/15')
                        }
                      >
                        <Icon className="h-4 w-4" /> {item.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab('admin');
                    setMenuOpen(false);
                  }}
                  className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 px-4 py-2.5 text-xs font-extrabold text-white shadow hover:opacity-95 transition"
                >
                  <Shield className="h-4 w-4" /> {isAdmin ? 'Open Admin Dashboard' : 'Admin Login'}
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdmin(false);
                      setTab('home');
                      setMenuOpen(false);
                      showToast('Admin logged out');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/20 border border-rose-500/40 px-3.5 py-2 text-xs font-bold text-rose-300"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Admin Logout
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-4xl px-4 py-5 space-y-6">
        {(isAuthenticated || tab === 'admin') ? (
          <>
            {/* ======================== HOME TAB ======================== */}
            {tab === 'home' && isAuthenticated && (
              <>
                {/* Hero Card with Official Institute Logo */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-pink-950 to-rose-900 p-6 text-white shadow-xl">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    {!logoError ? (
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-2 border-pink-400/70 bg-white p-2 shadow-lg">
                        <img
                          src={INSTITUTE_LOGO}
                          alt={settings.instituteName}
                          onError={() => setLogoError(true)}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-amber-400/70 bg-gradient-to-br from-blue-900 to-indigo-950 text-amber-300 shadow-lg">
                        <GraduationCap className="h-11 w-11" />
                        <span className="mt-1 text-[10px] font-extrabold tracking-wider uppercase text-white">
                          SSCC
                        </span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <span className="inline-block rounded-full bg-pink-500/30 border border-pink-400/40 px-3 py-0.5 text-xs font-bold text-pink-200">
                        Admissions Open {settings.academicSession}
                      </span>
                      <h2 className="text-2xl font-extrabold tracking-tight">{settings.instituteName}</h2>
                      <p className="text-sm text-pink-100/90">{settings.tagline}</p>
                      <p className="text-xs text-slate-300">{settings.address}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <button
                      type="button"
                      onClick={() => setTab('portal')}
                      className="flex items-center justify-center gap-2 rounded-xl bg-pink-500 px-3 py-2.5 text-xs font-bold text-white shadow hover:bg-pink-400 transition"
                    >
                      <Award className="h-4 w-4" /> My Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('fees')}
                      className="flex items-center justify-center gap-2 rounded-xl bg-white/15 px-3 py-2.5 text-xs font-bold text-white hover:bg-white/25 transition"
                    >
                      <CreditCard className="h-4 w-4" /> Pay Fees
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleCallClick(e, settings.phone, showToast)}
                      className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 transition"
                    >
                      <Phone className="h-4 w-4" /> Call Sir
                    </button>
                    <a
                      href={
                        'https://wa.me/' +
                        waNumber(settings.phone) +
                        '?text=' +
                        encodeURIComponent('Hello Shamar Sir, I would like to inquire about coaching classes.')
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-green-500 transition"
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  </div>
                </section>

                {/* Live Notices */}
                <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-base font-bold">
                      <Bell className="h-5 w-5 text-pink-600" /> Live Notice Board
                    </h3>
                    <span className={'text-xs font-semibold ' + subText}>{notices.length} active</span>
                  </div>
                  {notices.length === 0 ? (
                    <p className={'text-sm ' + subText}>
                      No notices posted yet. Check back soon for batch schedules and exam updates.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {notices.map((n) => (
                        <div
                          key={n.id}
                          className={
                            'rounded-xl p-3.5 border ' +
                            (n.important
                              ? dark
                                ? 'bg-pink-950/40 border-pink-700/60'
                                : 'bg-pink-50 border-pink-200'
                              : dark
                                ? 'bg-slate-800/70 border-slate-700'
                                : 'bg-slate-50 border-slate-200')
                          }
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-bold">{n.title}</h4>
                            <span className={'text-[11px] ' + subText}>{n.date}</span>
                          </div>
                          <p className={'mt-1 text-xs leading-relaxed ' + subText}>{n.body}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Courses & Monthly Fee Structure */}
                <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                  <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
                    <BookOpen className="h-5 w-5 text-pink-600" /> Batches & Monthly Fee Structure
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {CLASS_LIST.map((cls) => (
                      <div
                        key={cls}
                        className={
                          'flex items-center justify-between rounded-xl p-3.5 border ' +
                          (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                        }
                      >
                        <div>
                          <p className="text-sm font-bold">{cls}</p>
                          <p className={'text-xs ' + subText}>Maths, Science & English</p>
                        </div>
                        <div className="text-right">
                          <p className="text-base font-extrabold text-pink-600">
                            {formatINR(settings.classFees?.[cls] || 0)}
                          </p>
                          <p className={'text-[11px] ' + subText}>per month</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {/* ======================== ADMISSION TAB ======================== */}
            {tab === 'admission' && isAuthenticated && (
              <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                <h2 className="text-lg font-extrabold">Online Student Admission Form</h2>
                <p className={'mt-1 text-xs ' + subText}>
                  Fill in your details below to apply for Session {settings.academicSession}.
                </p>

                {admSubmitted ? (
                  <div className="mt-6 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center space-y-3">
                    <CheckCircle className="mx-auto h-12 w-12 text-emerald-500" />
                    <h3 className="text-lg font-bold">Application Submitted!</h3>
                    <p className={'text-xs ' + subText}>
                      Your admission request has been received. Once Shamar Sir approves it, your Student ID & Digital ID
                      Card will be ready in the Student Portal.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 pt-2">
                      <a
                        href={
                          'https://wa.me/' +
                          waNumber(settings.phone) +
                          '?text=' +
                          encodeURIComponent(
                            'Hello Shamar Sir, I just submitted an online admission form for ' +
                              admForm.fullName +
                              ' (' +
                              admForm.className +
                              ').'
                          )
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-4 py-2 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-4 w-4" /> Inform on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setAdmSubmitted(false);
                          setAdmForm({
                            fullName: '',
                            parentName: '',
                            phone: '',
                            className: CLASS_LIST[2],
                            subjects: SUBJECT_PREFS[0],
                            photo: ''
                          });
                        }}
                        className="rounded-xl bg-pink-600 px-4 py-2 text-xs font-bold text-white"
                      >
                        Submit Another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={submitAdmission} className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold">Student Full Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Rahul Das"
                          value={admForm.fullName}
                          onChange={(e) => setAdmForm({ ...admForm, fullName: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold">Parent / Guardian Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Father / Mother Name"
                          value={admForm.parentName}
                          onChange={(e) => setAdmForm({ ...admForm, parentName: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold">Mobile / WhatsApp Number *</label>
                        <input
                          type="tel"
                          required
                          placeholder="10-digit mobile number"
                          value={admForm.phone}
                          onChange={(e) => setAdmForm({ ...admForm, phone: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold">Select Class / Batch</label>
                        <select
                          value={admForm.className}
                          onChange={(e) => setAdmForm({ ...admForm, className: e.target.value })}
                          className={inputCls}
                        >
                          {CLASS_LIST.map((c) => (
                            <option key={c} value={c}>
                              {c} ({formatINR(settings.classFees?.[c] || 0)}/mo)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold">Subjects Preference</label>
                      <select
                        value={admForm.subjects}
                        onChange={(e) => setAdmForm({ ...admForm, subjects: e.target.value })}
                        className={inputCls}
                      >
                        {SUBJECT_PREFS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold">Passport Photo (Optional, for ID Card)</label>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-pink-500 px-4 py-2 text-xs font-bold text-pink-600 hover:bg-pink-500/10">
                          <Upload className="h-4 w-4" /> Choose Photo
                          <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                        </label>
                        {admForm.photo && (
                          <img src={admForm.photo} alt="Preview" className="h-12 w-12 rounded-lg object-cover border" />
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 py-3 text-sm font-extrabold text-white shadow-lg hover:opacity-95 transition"
                    >
                      Submit Admission Application
                    </button>
                  </form>
                )}
              </section>
            )}

            {/* ======================== STUDENT PORTAL TAB ======================== */}
            {tab === 'portal' && isAuthenticated && (
              <div className="space-y-5">
                {isAdmin && !activeStudent && (
                  <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                    <h2 className="text-lg font-extrabold">Student Portal Preview (Admin)</h2>
                    <p className={'mt-1 text-xs ' + subText}>
                      Search any enrolled student to inspect their ID card, report cards, and fee receipts.
                    </p>
                    <form onSubmit={lookupStudent} className="mt-4 flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter Student ID (e.g. SSCC-2026-001), Roll No., or Phone"
                        value={portalQuery}
                        onChange={(e) => setPortalQuery(e.target.value)}
                        className={inputCls}
                      />
                      <button
                        type="submit"
                        className="shrink-0 rounded-xl bg-pink-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-pink-500"
                      >
                        Search
                      </button>
                    </form>
                  </section>
                )}

                {activeStudent && (
                  <>
                    {/* Digital ID Card Preview */}
                    <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                          {activeStudent.photo ? (
                            <img
                              src={activeStudent.photo}
                              alt={activeStudent.fullName}
                              className="h-16 w-16 rounded-2xl object-cover border-2 border-pink-500"
                            />
                          ) : (
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pink-600 text-xl font-extrabold text-white">
                              {getInitials(activeStudent.fullName)}
                            </div>
                          )}
                          <div>
                            <h3 className="text-lg font-extrabold">{activeStudent.fullName}</h3>
                            <p className="text-xs font-bold text-pink-600">
                              {activeStudent.studentId} • Roll No. {activeStudent.rollNo}
                            </p>
                            <p className={'text-xs ' + subText}>
                              {activeStudent.className} • Parent: {activeStudent.parentName}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => generateIdCardPdf(activeStudent, settings, showToast)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-500"
                          >
                            <Download className="h-4 w-4" /> Download ID Card (PDF)
                          </button>
                          <button
                            type="button"
                            onClick={handleStudentLogout}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600/15 px-3.5 py-2.5 text-xs font-bold text-rose-500 hover:bg-rose-600/25"
                          >
                            <LogOut className="h-4 w-4" /> Logout
                          </button>
                        </div>
                      </div>
                    </section>

                    {/* Monthly Fee & Pending Status */}
                    <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h3 className="flex items-center gap-2 text-base font-bold">
                            <CreditCard className="h-5 w-5 text-pink-600" /> Fee Status ({currentMonthLabel})
                          </h3>
                          <p className={'mt-1 text-xs ' + subText}>
                            Monthly Tuition Fee:{' '}
                            <strong className="text-pink-600">
                              {formatINR(settings.classFees?.[activeStudent.className] || 0)}
                            </strong>{' '}
                            • Total Paid Receipts: <strong>{studentReceipts.length}</strong>
                          </p>
                          {studentPendingReceipts.length > 0 && (
                            <p className="mt-1 text-xs font-semibold text-amber-500">
                              {studentPendingReceipts.length} payment proof(s) awaiting admin verification.
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {isCurrentMonthPaid ? (
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-extrabold text-emerald-500">
                              <CheckCircle className="h-4 w-4" /> {currentMonthLabel} Paid
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setTab('fees')}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-white shadow hover:bg-amber-400"
                            >
                              <AlertCircle className="h-4 w-4" /> Pay Pending Fee
                            </button>
                          )}
                        </div>
                      </div>
                    </section>

                    {/* Results */}
                    <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                      <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
                        <Award className="h-5 w-5 text-pink-600" /> Exam Report Cards ({studentResults.length})
                      </h3>
                      {studentResults.length === 0 ? (
                        <p className={'text-xs ' + subText}>No exam results published yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {studentResults.map((res) => {
                            const tot = Number(res.maths || 0) + Number(res.science || 0) + Number(res.english || 0);
                            const pct = ((tot / 300) * 100).toFixed(1);
                            return (
                              <div
                                key={res.id}
                                className={
                                  'flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ' +
                                  (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                                }
                              >
                                <div>
                                  <h4 className="text-sm font-bold">{res.examTitle}</h4>
                                  <p className={'text-xs ' + subText}>
                                    Maths: {res.maths} • Science: {res.science} • English: {res.english} — Total:{' '}
                                    {tot}/300 ({pct}%)
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => generateReportCardPdf(activeStudent, res, settings, showToast)}
                                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-pink-600 px-3.5 py-2 text-xs font-bold text-white"
                                >
                                  <Download className="h-3.5 w-3.5" /> Report PDF
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>

                    {/* Verified Fee Receipts */}
                    <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                      <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
                        <FileText className="h-5 w-5 text-emerald-600" /> Verified Fee Receipts (
                        {studentReceipts.length})
                      </h3>
                      {studentReceipts.length === 0 ? (
                        <p className={'text-xs ' + subText}>No verified fee receipts recorded yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {studentReceipts.map((rcp) => (
                            <div
                              key={rcp.id}
                              className={
                                'flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ' +
                                (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                              }
                            >
                              <div>
                                <h4 className="text-sm font-bold">
                                  {rcp.month} — {formatINR(rcp.amount)}
                                </h4>
                                <p className={'text-xs ' + subText}>
                                  Receipt: {rcp.receiptNo} • Paid: {rcp.paidDate}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => generateFeeReceiptPdf(activeStudent, rcp, settings, showToast)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white"
                              >
                                <Download className="h-3.5 w-3.5" /> Receipt PDF
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </>
                )}
              </div>
            )}

            {/* ======================== PAY FEES (UPI) TAB ======================== */}
            {tab === 'fees' && isAuthenticated && (
              <div className="space-y-5">
                <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                  <h2 className="text-lg font-extrabold">Pay Coaching Fees via UPI</h2>
                  <p className={'mt-1 text-xs ' + subText}>
                    Scan the QR code below or tap Open UPI App, then submit your 12-digit UTR number for receipt
                    verification.
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 items-center">
                    <div className="flex flex-col items-center rounded-2xl border border-pink-500/30 bg-white p-4 text-slate-900 shadow-sm">
                      <img
                        src={UPI_QR_IMAGE}
                        alt="UPI QR Code"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-52 w-52 object-contain"
                      />
                      <p className="mt-2 text-xs font-extrabold">{settings.upiPayeeName}</p>
                      <div className="mt-1 flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5">
                        <span className="text-xs font-mono font-bold">{settings.upiId}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(settings.upiId);
                            showToast('UPI ID copied!');
                          }}
                          className="text-pink-600 hover:text-pink-700"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-bold">Select Class / Batch</label>
                        <select value={feeClass} onChange={(e) => setFeeClass(e.target.value)} className={inputCls}>
                          {CLASS_LIST.map((c) => (
                            <option key={c} value={c}>
                              {c} — {formatINR(settings.classFees?.[c] || 0)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="rounded-xl bg-pink-600/10 border border-pink-500/30 p-3.5">
                        <p className={'text-xs ' + subText}>Payable Monthly Fee</p>
                        <p className="text-2xl font-extrabold text-pink-600">{formatINR(feeSubmitForm.amount)}</p>
                      </div>

                      <a
                        href={upiDeepLink}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 py-3 text-sm font-extrabold text-white shadow"
                      >
                        <ExternalLink className="h-4 w-4" /> Pay {formatINR(feeSubmitForm.amount)} in UPI App
                      </a>
                    </div>
                  </div>
                </section>

                {/* Submit UTR Proof */}
                <section className={'rounded-2xl p-5 shadow-sm ' + cardCls}>
                  <h3 className="text-base font-bold">Submit Payment Confirmation</h3>
                  <form onSubmit={submitUpiProof} className="mt-4 space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold">Student Name or Student ID *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Rahul Das or SSCC-2026-001"
                          value={feeSubmitForm.studentQuery}
                          onChange={(e) => setFeeSubmitForm({ ...feeSubmitForm, studentQuery: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold">Fee Month *</label>
                        <input
                          type="text"
                          required
                          value={feeSubmitForm.month}
                          onChange={(e) => setFeeSubmitForm({ ...feeSubmitForm, month: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold">Amount Paid (INR) *</label>
                        <input
                          type="number"
                          required
                          value={feeSubmitForm.amount}
                          onChange={(e) => setFeeSubmitForm({ ...feeSubmitForm, amount: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold">UPI UTR / Transaction Ref No. *</label>
                        <input
                          type="text"
                          required
                          placeholder="12-digit UTR number"
                          value={feeSubmitForm.utr}
                          onChange={(e) => setFeeSubmitForm({ ...feeSubmitForm, utr: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white hover:bg-emerald-500"
                    >
                      Submit Payment Proof for Receipt
                    </button>
                  </form>
                </section>
              </div>
            )}

            {/* ======================== ADMIN TAB ======================== */}
            {tab === 'admin' && (
              <>
                {!isAdmin ? (
                  <section className={'mx-auto max-w-md rounded-2xl p-6 shadow-sm ' + cardCls}>
                    <div className="mb-4 text-center">
                      <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-600/15 text-pink-600">
                        <Lock className="h-6 w-6" />
                      </div>
                      <h2 className="text-lg font-extrabold">Admin Dashboard Login</h2>
                      <p className={'text-xs ' + subText}>Authorized access for Shamar Sir Coaching</p>
                    </div>
                    <form onSubmit={handleAdminLogin} className="space-y-3.5">
                      <div>
                        <label className="mb-1 block text-xs font-bold">Admin ID</label>
                        <input
                          type="text"
                          required
                          value={adminLoginId}
                          onChange={(e) => setAdminLoginId(e.target.value)}
                          placeholder="Enter Admin ID"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold">Password</label>
                        <div className="relative">
                          <input
                            type={showPass ? 'text' : 'password'}
                            required
                            value={adminLoginPass}
                            onChange={(e) => setAdminLoginPass(e.target.value)}
                            placeholder="Enter Password"
                            className={inputCls}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPass((p) => !p)}
                            className="absolute right-3 top-2.5 text-slate-400"
                          >
                            {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 py-3 text-sm font-extrabold text-white shadow"
                      >
                        Unlock Dashboard
                      </button>
                    </form>

                    {!activeStudent && (
                      <button
                        type="button"
                        onClick={() => setTab('home')}
                        className={
                          'mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold ' +
                          subText
                        }
                      >
                        <ArrowLeft className="h-3.5 w-3.5" /> Back to Student Login
                      </button>
                    )}
                  </section>
                ) : (
                  <div className="space-y-5">
                    {/* Admin Stats */}
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold">Admin Control Panel</h2>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAdmin(false);
                          setTab('home');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/15 px-3 py-1.5 text-xs font-bold text-rose-500"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Logout
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className={'rounded-2xl p-4 ' + cardCls}>
                        <p className={'text-xs ' + subText}>Students</p>
                        <p className="text-2xl font-extrabold text-pink-600">{students.length}</p>
                      </div>
                      <div className={'rounded-2xl p-4 ' + cardCls}>
                        <p className={'text-xs ' + subText}>Pending Adm.</p>
                        <p className="text-2xl font-extrabold text-amber-500">
                          {admissions.filter((a) => a.status === 'pending').length}
                        </p>
                      </div>
                      <div className={'rounded-2xl p-4 ' + cardCls}>
                        <p className={'text-xs ' + subText}>Fee Collected</p>
                        <p className="text-xl font-extrabold text-emerald-500">{formatINR(totalCollected)}</p>
                      </div>
                      <div className={'rounded-2xl p-4 ' + cardCls}>
                        <p className={'text-xs ' + subText}>Live Notices</p>
                        <p className="text-2xl font-extrabold text-blue-500">{notices.length}</p>
                      </div>
                    </div>

                    {/* Admin Sub-tabs */}
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {[
                        { id: 'admissions', label: 'Admissions' },
                        { id: 'students', label: 'Students' },
                        { id: 'fees', label: 'Fees & Receipts' },
                        { id: 'results', label: 'Results' },
                        { id: 'notices', label: 'Notices' },
                        { id: 'settings', label: 'Settings' }
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setAdminTab(t.id)}
                          className={
                            'shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition ' +
                            (adminTab === t.id
                              ? 'bg-pink-600 text-white shadow'
                              : dark
                                ? 'bg-slate-800 text-slate-300'
                                : 'bg-white border border-slate-200 text-slate-700')
                          }
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {/* ADMISSIONS SUB-TAB */}
                    {adminTab === 'admissions' && (
                      <section className={'rounded-2xl p-5 space-y-3 ' + cardCls}>
                        <h3 className="text-base font-bold">Admission Applications ({admissions.length})</h3>
                        {admissions.length === 0 ? (
                          <p className={'text-xs ' + subText}>No admission applications yet.</p>
                        ) : (
                          admissions.map((adm) => (
                            <div
                              key={adm.id}
                              className={
                                'flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ' +
                                (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                              }
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <h4 className="text-sm font-bold">{adm.fullName}</h4>
                                  <span
                                    className={
                                      'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ' +
                                      (adm.status === 'approved'
                                        ? 'bg-emerald-500/20 text-emerald-500'
                                        : 'bg-amber-500/20 text-amber-500')
                                    }
                                  >
                                    {adm.status}
                                  </span>
                                </div>
                                <p className={'text-xs ' + subText}>
                                  {adm.className} • Parent: {adm.parentName} • +91 {adm.phone}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {adm.status !== 'approved' && (
                                  <button
                                    type="button"
                                    onClick={() => approveAdmission(adm)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                                  >
                                    <CheckCircle className="h-3.5 w-3.5" /> Approve
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => deleteAdmission(adm.id)}
                                  className="rounded-lg bg-rose-600/15 p-2 text-rose-500"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </section>
                    )}

                    {/* STUDENTS SUB-TAB */}
                    {adminTab === 'students' && (
                      <div className="space-y-4">
                        <section className={'rounded-2xl p-5 ' + cardCls}>
                          <h3 className="mb-3 text-base font-bold">Add Student Manually</h3>
                          <form onSubmit={addStudentManual} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <input
                              type="text"
                              required
                              placeholder="Student Full Name"
                              value={newStudent.fullName}
                              onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                              className={inputCls}
                            />
                            <input
                              type="text"
                              required
                              placeholder="Parent / Guardian Name"
                              value={newStudent.parentName}
                              onChange={(e) => setNewStudent({ ...newStudent, parentName: e.target.value })}
                              className={inputCls}
                            />
                            <input
                              type="tel"
                              placeholder="10-digit Phone"
                              value={newStudent.phone}
                              onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                              className={inputCls}
                            />
                            <select
                              value={newStudent.className}
                              onChange={(e) => setNewStudent({ ...newStudent, className: e.target.value })}
                              className={inputCls}
                            >
                              {CLASS_LIST.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                            <button
                              type="submit"
                              className="sm:col-span-2 rounded-xl bg-pink-600 py-2.5 text-xs font-extrabold text-white"
                            >
                              + Add Student & Generate ID
                            </button>
                          </form>
                        </section>

                        <section className={'rounded-2xl p-5 space-y-3 ' + cardCls}>
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="text-base font-bold">Enrolled Students ({filteredStudents.length})</h3>
                            <input
                              type="text"
                              placeholder="Search name, ID, class..."
                              value={studentSearch}
                              onChange={(e) => setStudentSearch(e.target.value)}
                              className={inputCls + ' sm:w-64'}
                            />
                          </div>
                          {filteredStudents.map((stu) => (
                            <div
                              key={stu.id}
                              className={
                                'flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ' +
                                (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                              }
                            >
                              <div>
                                <h4 className="text-sm font-bold">
                                  {stu.fullName}{' '}
                                  <span className="text-xs font-mono text-pink-600">({stu.studentId})</span>
                                </h4>
                                <p className={'text-xs ' + subText}>
                                  Roll {stu.rollNo} • {stu.className} • +91 {stu.phone}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => generateIdCardPdf(stu, settings, showToast)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white"
                                >
                                  <Download className="h-3.5 w-3.5" /> ID PDF
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteStudent(stu.id)}
                                  className="rounded-lg bg-rose-600/15 p-2 text-rose-500"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </section>
                      </div>
                    )}

                    {/* FEES SUB-TAB */}
                    {adminTab === 'fees' && (
                      <div className="space-y-4">
                        <section className={'rounded-2xl p-5 ' + cardCls}>
                          <h3 className="mb-3 text-base font-bold">Record Fee Payment</h3>
                          <form onSubmit={addFeeReceipt} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <select
                              required
                              value={newReceipt.studentId}
                              onChange={(e) => setNewReceipt({ ...newReceipt, studentId: e.target.value })}
                              className={inputCls}
                            >
                              <option value="">-- Select Student --</option>
                              {students.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.fullName} ({s.studentId})
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              required
                              placeholder="Month (e.g. December 2026)"
                              value={newReceipt.month}
                              onChange={(e) => setNewReceipt({ ...newReceipt, month: e.target.value })}
                              className={inputCls}
                            />
                            <input
                              type="number"
                              required
                              placeholder="Amount (INR)"
                              value={newReceipt.amount}
                              onChange={(e) => setNewReceipt({ ...newReceipt, amount: e.target.value })}
                              className={inputCls}
                            />
                            <input
                              type="text"
                              placeholder="UTR / Cash Note (Optional)"
                              value={newReceipt.utr}
                              onChange={(e) => setNewReceipt({ ...newReceipt, utr: e.target.value })}
                              className={inputCls}
                            />
                            <button
                              type="submit"
                              className="sm:col-span-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white"
                            >
                              + Generate Verified Receipt
                            </button>
                          </form>
                        </section>

                        <section className={'rounded-2xl p-5 space-y-3 ' + cardCls}>
                          <h3 className="text-base font-bold">All Fee Receipts ({receipts.length})</h3>
                          {receipts.map((rcp) => {
                            const stu = students.find(
                              (s) => s.id === rcp.studentDocId || s.studentId === rcp.studentId
                            ) || {
                              fullName: rcp.studentName,
                              studentId: rcp.studentId,
                              rollNo: '-',
                              className: rcp.className,
                              parentName: '-',
                              phone: ''
                            };
                            return (
                              <div
                                key={rcp.id}
                                className={
                                  'flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ' +
                                  (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                                }
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-bold">
                                      {rcp.studentName} — {formatINR(rcp.amount)}
                                    </h4>
                                    <span
                                      className={
                                        'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ' +
                                        (rcp.status === 'pending'
                                          ? 'bg-amber-500/20 text-amber-500'
                                          : 'bg-emerald-500/20 text-emerald-500')
                                      }
                                    >
                                      {rcp.status || 'paid'}
                                    </span>
                                  </div>
                                  <p className={'text-xs ' + subText}>
                                    {rcp.month} • {rcp.receiptNo} {rcp.utr ? '• UTR: ' + rcp.utr : ''}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  {rcp.status === 'pending' && (
                                    <button
                                      type="button"
                                      onClick={() => verifyReceipt(rcp.id)}
                                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                                    >
                                      Verify
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => generateFeeReceiptPdf(stu, rcp, settings, showToast)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white"
                                  >
                                    <Download className="h-3.5 w-3.5" /> PDF
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteReceipt(rcp.id)}
                                    className="rounded-lg bg-rose-600/15 p-2 text-rose-500"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </section>
                      </div>
                    )}

                    {/* RESULTS SUB-TAB */}
                    {adminTab === 'results' && (
                      <div className="space-y-4">
                        <section className={'rounded-2xl p-5 ' + cardCls}>
                          <h3 className="mb-3 text-base font-bold">Publish Exam Result</h3>
                          <form onSubmit={addResult} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <select
                              required
                              value={newResult.studentId}
                              onChange={(e) => setNewResult({ ...newResult, studentId: e.target.value })}
                              className={inputCls}
                            >
                              <option value="">-- Select Student --</option>
                              {students.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.fullName} ({s.studentId})
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              required
                              placeholder="Exam Title (e.g. Pre-Board Test 1)"
                              value={newResult.examTitle}
                              onChange={(e) => setNewResult({ ...newResult, examTitle: e.target.value })}
                              className={inputCls}
                            />
                            <input
                              type="number"
                              min="0"
                              max="100"
                              required
                              placeholder="Maths Marks (/100)"
                              value={newResult.maths}
                              onChange={(e) => setNewResult({ ...newResult, maths: e.target.value })}
                              className={inputCls}
                            />
                            <input
                              type="number"
                              min="0"
                              max="100"
                              required
                              placeholder="Science Marks (/100)"
                              value={newResult.science}
                              onChange={(e) => setNewResult({ ...newResult, science: e.target.value })}
                              className={inputCls}
                            />
                            <input
                              type="number"
                              min="0"
                              max="100"
                              required
                              placeholder="English Marks (/100)"
                              value={newResult.english}
                              onChange={(e) => setNewResult({ ...newResult, english: e.target.value })}
                              className={inputCls}
                            />
                            <button
                              type="submit"
                              className="rounded-xl bg-pink-600 py-2.5 text-xs font-extrabold text-white"
                            >
                              Publish Result
                            </button>
                          </form>
                        </section>

                        <section className={'rounded-2xl p-5 space-y-3 ' + cardCls}>
                          <h3 className="text-base font-bold">Published Results ({results.length})</h3>
                          {results.map((res) => {
                            const stu = students.find(
                              (s) => s.id === res.studentDocId || s.studentId === res.studentId
                            ) || {
                              fullName: res.studentName,
                              studentId: res.studentId,
                              rollNo: '-',
                              className: res.className,
                              parentName: '-'
                            };
                            return (
                              <div
                                key={res.id}
                                className={
                                  'flex flex-col gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ' +
                                  (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                                }
                              >
                                <div>
                                  <h4 className="text-sm font-bold">
                                    {res.studentName} — {res.examTitle}
                                  </h4>
                                  <p className={'text-xs ' + subText}>
                                    M: {res.maths} | S: {res.science} | E: {res.english}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => generateReportCardPdf(stu, res, settings, showToast)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white"
                                  >
                                    <Download className="h-3.5 w-3.5" /> PDF
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteResult(res.id)}
                                    className="rounded-lg bg-rose-600/15 p-2 text-rose-500"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </section>
                      </div>
                    )}

                    {/* NOTICES SUB-TAB */}
                    {adminTab === 'notices' && (
                      <div className="space-y-4">
                        <section className={'rounded-2xl p-5 ' + cardCls}>
                          <h3 className="mb-3 text-base font-bold">Post Live Notice</h3>
                          <form onSubmit={addNotice} className="space-y-3">
                            <input
                              type="text"
                              required
                              placeholder="Notice Heading"
                              value={newNotice.title}
                              onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                              className={inputCls}
                            />
                            <textarea
                              rows={3}
                              required
                              placeholder="Notice details..."
                              value={newNotice.body}
                              onChange={(e) => setNewNotice({ ...newNotice, body: e.target.value })}
                              className={inputCls}
                            />
                            <label className="flex items-center gap-2 text-xs font-semibold">
                              <input
                                type="checkbox"
                                checked={newNotice.important}
                                onChange={(e) => setNewNotice({ ...newNotice, important: e.target.checked })}
                              />
                              Highlight as Important
                            </label>
                            <button
                              type="submit"
                              className="w-full rounded-xl bg-pink-600 py-2.5 text-xs font-extrabold text-white"
                            >
                              Publish Notice
                            </button>
                          </form>
                        </section>

                        <section className={'rounded-2xl p-5 space-y-2 ' + cardCls}>
                          <h3 className="text-base font-bold">Active Notices ({notices.length})</h3>
                          {notices.map((n) => (
                            <div
                              key={n.id}
                              className={
                                'flex items-center justify-between gap-2 rounded-xl border p-3 ' +
                                (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                              }
                            >
                              <div>
                                <h4 className="text-sm font-bold">{n.title}</h4>
                                <p className={'text-xs ' + subText}>{n.body}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteNotice(n.id)}
                                className="rounded-lg bg-rose-600/15 p-2 text-rose-500"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </section>
                      </div>
                    )}

                    {/* SETTINGS SUB-TAB */}
                    {adminTab === 'settings' && (
                      <section className={'rounded-2xl p-5 ' + cardCls}>
                        <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
                          <Sliders className="h-5 w-5 text-pink-600" /> Institute & Fee Settings
                        </h3>
                        <form onSubmit={saveSettings} className="space-y-3">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-xs font-bold">Institute Name</label>
                              <input
                                type="text"
                                value={editSettings.instituteName}
                                onChange={(e) => setEditSettings({ ...editSettings, instituteName: e.target.value })}
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-bold">Academic Session</label>
                              <input
                                type="text"
                                value={editSettings.academicSession}
                                onChange={(e) =>
                                  setEditSettings({ ...editSettings, academicSession: e.target.value })
                                }
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-bold">Helpline Phone</label>
                              <input
                                type="text"
                                value={editSettings.phone}
                                onChange={(e) => setEditSettings({ ...editSettings, phone: e.target.value })}
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-bold">UPI ID</label>
                              <input
                                type="text"
                                value={editSettings.upiId}
                                onChange={(e) => setEditSettings({ ...editSettings, upiId: e.target.value })}
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-bold">Admin ID</label>
                              <input
                                type="text"
                                value={editSettings.adminId}
                                onChange={(e) => setEditSettings({ ...editSettings, adminId: e.target.value })}
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-bold">Admin Password</label>
                              <input
                                type="text"
                                value={editSettings.adminPassword}
                                onChange={(e) => setEditSettings({ ...editSettings, adminPassword: e.target.value })}
                                className={inputCls}
                              />
                            </div>
                          </div>

                          <div className="pt-2">
                            <p className="mb-2 text-xs font-bold">Monthly Class Fees (INR)</p>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {CLASS_LIST.map((cls) => (
                                <div key={cls} className="flex items-center justify-between gap-2">
                                  <span className="text-xs">{cls}</span>
                                  <input
                                    type="number"
                                    value={editSettings.classFees?.[cls] || 0}
                                    onChange={(e) =>
                                      setEditSettings({
                                        ...editSettings,
                                        classFees: {
                                          ...editSettings.classFees,
                                          [cls]: Number(e.target.value || 0)
                                        }
                                      })
                                    }
                                    className={inputCls + ' w-28'}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="w-full rounded-xl bg-pink-600 py-3 text-sm font-extrabold text-white"
                          >
                            Save Settings to Firebase
                          </button>
                        </form>
                      </section>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          /* ======================== STUDENT LOGIN SCREEN ======================== */
          <section className={'mx-auto mt-6 max-w-md rounded-3xl p-6 shadow-md ' + cardCls}>
            <div className="flex items-center gap-3.5 mb-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pink-500/15 text-pink-600">
                <Lock className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold tracking-tight">Student Portal Login</h2>
                <p className={'text-xs leading-relaxed ' + subText}>
                  Login with your Student ID, Roll No., or Phone to access study resources, pending fees, and results.
                </p>
              </div>
            </div>

            <form onSubmit={lookupStudent} className="space-y-3.5">
              <div>
                <input
                  type="text"
                  required
                  placeholder="Enter Student ID (e.g. SSCC-2026-001), Roll No., or Phone"
                  value={portalQuery}
                  onChange={(e) => setPortalQuery(e.target.value)}
                  className={
                    'w-full rounded-2xl border px-4 py-3.5 text-sm font-bold outline-none transition ' +
                    (dark
                      ? 'border-slate-700 bg-slate-800 text-white placeholder-slate-400 focus:border-pink-500'
                      : 'border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400 focus:border-pink-600')
                  }
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-600 to-rose-600 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-pink-500/25 hover:opacity-95 transition"
              >
                <Search className="h-4 w-4" /> Access Student Portal
              </button>
            </form>
          </section>
        )}
      </main>

      {/* Bottom Navigation Bar (Visible only after login) */}
      {isAuthenticated && (
        <nav
          className={
            'fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md ' +
            (dark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200')
          }
        >
          <div className="mx-auto flex max-w-4xl items-center justify-around py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={
                    'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-bold transition ' +
                    (active ? 'text-pink-600' : subText)
                  }
                >
                  <Icon className={'h-5 w-5 ' + (active ? 'stroke-[2.5]' : '')} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
