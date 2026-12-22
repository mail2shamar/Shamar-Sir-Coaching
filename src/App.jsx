import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  BellRing,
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
  ArrowLeft,
  UserPlus,
  ClipboardCheck,
  Clock,
  FolderOpen,
  Link2,
  LayoutDashboard,
  ChevronRight,
  GraduationCap,
  Pencil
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

const APP_ICON = '/icon-512x512.png';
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

// Normalize manual category labels so casing/extra spaces don't duplicate folders
const cleanLabel = (s = '') => String(s || '').trim().replace(/\s+/g, ' ');
const normalizeKey = (s = '') => cleanLabel(s).toLowerCase();

// Backward-compatible getters for both newly uploaded and existing Firestore notes
const getNoteClass = (note) => cleanLabel(note?.classCategory || note?.category) || 'Others';
const getNoteSubject = (note) => cleanLabel(note?.subjectCategory || note?.subCategory) || 'General';
const getNoteType = (note) => cleanLabel(note?.noteType || '');

// Google Drive URL helpers (smooth preview & direct download inside WebView/APK)
const extractDriveFileId = (url = '') => {
  const s = String(url || '').trim();
  const matchFile = s.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (matchFile) return matchFile[1];
  const matchOpen = s.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/i);
  if (matchOpen) return matchOpen[1];
  return '';
};

const getDrivePreviewUrl = (url = '') => {
  const id = extractDriveFileId(url);
  return id ? 'https://drive.google.com/file/d/' + id + '/preview' : url;
};

const getDriveDownloadUrl = (url = '') => {
  const id = extractDriveFileId(url);
  return id ? 'https://drive.google.com/uc?export=download&id=' + id : '';
};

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

// Trigger Native Browser / Android PWA Push Notification
const sendDevicePushNotification = async (title, body, tag = 'sscc-push') => {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const options = {
      body,
      icon: APP_ICON,
      badge: APP_ICON,
      tag,
      renotify: true,
      vibrate: [200, 100, 200]
    };

    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) {
        await reg.showNotification(title, options);
        return;
      }
    }
    new Notification(title, options);
  } catch (err) {
    console.warn('Device push notification error:', err);
  }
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
  const [appLoading, setAppLoading] = useState(true);
  const [splashExiting, setSplashExiting] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  const [dark, setDark] = useState(false);
  const [tab, setTab] = useState('home');
  const [publicView, setPublicView] = useState('login'); // 'login' | 'apply' | 'admin'
  const [showTracker, setShowTracker] = useState(false);
  const [trackQuery, setTrackQuery] = useState('');
  const [lastSubmittedAdmId, setLastSubmittedAdmId] = useState('');
  const [secretTapCount, setSecretTapCount] = useState(0);

  const [menuOpen, setMenuOpen] = useState(false);
  const [cloudOnline, setCloudOnline] = useState(false);
  const [toast, setToast] = useState('');

  // Push Notification System State
  const [notifPermission, setNotifPermission] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });
  const [pushEvents, setPushEvents] = useState([]);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);
  const [liveBanner, setLiveBanner] = useState(null);
  const [lastSeenNotifTs, setLastSeenNotifTs] = useState(() => {
    try {
      return Number(localStorage.getItem('sscc_last_seen_notif') || Date.now());
    } catch (_) {
      return Date.now();
    }
  });
  const triggeredIdsRef = useRef(new Set());

  // Tracked applicant phones/IDs saved locally so device receives admission approval push
  const [myTrackedKeys, setMyTrackedKeys] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sscc_tracked_apps') || '[]');
    } catch (_) {
      return [];
    }
  });

  const rememberTrackedKey = (val) => {
    const clean = String(val || '').trim().toLowerCase();
    if (!clean) return;
    setMyTrackedKeys((prev) => {
      const next = Array.from(new Set([...prev, clean, digitsOnly(clean)].filter(Boolean)));
      try {
        localStorage.setItem('sscc_tracked_apps', JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  };

  // App Opening Loading Animation Timer
  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setSplashExiting(true);
    }, 1600);
    const doneTimer = setTimeout(() => {
      setAppLoading(false);
    }, 2150);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  // Core Data synced with Firestore
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [students, setStudents] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [results, setResults] = useState([]);
  const [notices, setNotices] = useState([]);
  const [studyNotes, setStudyNotes] = useState([]);

  // Student Notes Drill-Down Navigation State (Classes -> Subjects -> Notes)
  const [selectedNoteClassKey, setSelectedNoteClassKey] = useState('');
  const [selectedNoteSubjectKey, setSelectedNoteSubjectKey] = useState('');
  const [selectedNoteTypeKey, setSelectedNoteTypeKey] = useState('all');
  const [noteSearch, setNoteSearch] = useState('');

  // Admission Form State
  const [admForm, setAdmForm] = useState({
    fullName: '',
    parentName: '',
    phone: '',
    className: CLASS_LIST[2],
    subjects: SUBJECT_PREFS[0],
    photo: ''
  });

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

  // Admin Auth & Sub-tab State (Defaults to 'dashboard' on login)
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminLoginId, setAdminLoginId] = useState('');
  const [adminLoginPass, setAdminLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [adminTab, setAdminTab] = useState('dashboard');
  const [studentSearch, setStudentSearch] = useState('');

  // Admin Manual Student Form
  const [newStudent, setNewStudent] = useState({
    fullName: '',
    parentName: '',
    phone: '',
    className: CLASS_LIST[2],
    subjects: SUBJECT_PREFS[0],
    photo: ''
  });

  // Admin Upload / Edit Study Note Form (Manually typed Class, Subject & Notes Type)
  const [editingNoteId, setEditingNoteId] = useState('');
  const [newStudyNote, setNewStudyNote] = useState({
    classCategory: '',
    subjectCategory: '',
    noteType: '',
    title: '',
    description: '',
    fileUrl: '',
    fileData: '',
    fileName: '',
    fileType: ''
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
    }, 3400);
  };

  const copyLinkToClipboard = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('Link copied! Paste in Chrome or Drive app.');
    } catch (_) {
      showToast('Could not copy automatically. Long-press to copy.');
    }
  };

  // Request Push Notification Permission
  const enablePushNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('Push notifications are not supported on this browser.');
      return;
    }
    try {
      const res = await Notification.requestPermission();
      setNotifPermission(res);
      if (res === 'granted') {
        showToast('Push notifications enabled!');
        sendDevicePushNotification(
          settings.shortTitle || 'Shamar Sir Coaching',
          'Notifications are active! You will be alerted about new notices and admission updates.',
          'sscc-welcome'
        );
      } else {
        showToast('Notification permission denied in browser settings.');
      }
    } catch (err) {
      console.warn(err);
      showToast('Could not enable notifications.');
    }
  };

  // Broadcast a Push Event to Firestore so all connected devices receive it
  const broadcastPushEvent = async (payload) => {
    const id = makeId('PSH');
    const eventDoc = {
      id,
      ...payload,
      createdAt: Date.now()
    };
    triggeredIdsRef.current.add(id);
    try {
      if (fbDb) {
        await setDoc(doc(fbDb, 'push_notifications', id), eventDoc);
      } else {
        setPushEvents((prev) => [eventDoc, ...prev]);
      }
    } catch (err) {
      console.warn('Push broadcast warning:', err);
    }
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

      const u7 = onSnapshot(collection(fbDb, 'notes'), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setStudyNotes(list);
      });

      const u8 = onSnapshot(collection(fbDb, 'push_notifications'), (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setPushEvents(list);
      });

      unsubs = [u1, u2, u3, u4, u5, u6, u7, u8];
    });

    return () => {
      unsubAuth();
      unsubs.forEach((fn) => fn && fn());
    };
  }, []);

  // Listen for brand-new real-time push events and fire OS Push + In-App Alert
  useEffect(() => {
    if (!pushEvents.length) return;
    const latest = pushEvents[0];
    if (!latest || triggeredIdsRef.current.has(latest.id)) return;
    if ((latest.createdAt || 0) <= lastSeenNotifTs) return;

    triggeredIdsRef.current.add(latest.id);

    // Check if this push event is relevant to this user
    if (latest.type === 'admission_approved') {
      const targetPhone = digitsOnly(latest.targetPhone || '');
      const targetAppId = String(latest.admissionId || '').toLowerCase();
      const matchesUser =
        myTrackedKeys.includes(targetPhone) ||
        myTrackedKeys.includes(targetAppId) ||
        (trackQuery && digitsOnly(trackQuery) === targetPhone);

      if (matchesUser) {
        setLiveBanner(latest);
        sendDevicePushNotification(latest.title, latest.body, latest.id);
      }
    } else if (latest.type === 'notice') {
      setLiveBanner(latest);
      sendDevicePushNotification(latest.title, latest.body, latest.id);
    }
  }, [pushEvents, lastSeenNotifTs, myTrackedKeys, trackQuery]);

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

  // Visible notifications for current user
  const visibleNotifications = useMemo(() => {
    return pushEvents
      .filter((ev) => {
        if (ev.type === 'notice') return true;
        if (ev.type === 'admission_approved') {
          if (isAdmin) return true;
          const p = digitsOnly(ev.targetPhone || '');
          const aId = String(ev.admissionId || '').toLowerCase();
          return (
            myTrackedKeys.includes(p) ||
            myTrackedKeys.includes(aId) ||
            (activeStudent && digitsOnly(activeStudent.phone) === p)
          );
        }
        return false;
      })
      .slice(0, 20);
  }, [pushEvents, isAdmin, myTrackedKeys, activeStudent]);

  const unreadNotifCount = useMemo(() => {
    return visibleNotifications.filter((n) => (n.createdAt || 0) > lastSeenNotifTs).length;
  }, [visibleNotifications, lastSeenNotifTs]);

  const markNotificationsRead = () => {
    const now = Date.now();
    setLastSeenNotifTs(now);
    try {
      localStorage.setItem('sscc_last_seen_notif', String(now));
    } catch (_) {}
  };

  // Dynamic note suggestions (from previously uploaded notes) for Admin manual inputs
  const existingClassSuggestions = useMemo(() => {
    const map = new Map();
    studyNotes.forEach((n) => {
      const label = getNoteClass(n);
      const key = normalizeKey(label);
      if (key && !map.has(key)) map.set(key, label);
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [studyNotes]);

  const existingSubjectSuggestions = useMemo(() => {
    const map = new Map();
    studyNotes.forEach((n) => {
      const label = getNoteSubject(n);
      const key = normalizeKey(label);
      if (key && !map.has(key)) map.set(key, label);
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [studyNotes]);

  const existingTypeSuggestions = useMemo(() => {
    const map = new Map();
    studyNotes.forEach((n) => {
      const label = getNoteType(n);
      const key = normalizeKey(label);
      if (key && !map.has(key)) map.set(key, label);
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [studyNotes]);

  // Student Notes Hierarchy: Classes -> Subjects -> Notes
  const noteClassFolders = useMemo(() => {
    const map = new Map();
    studyNotes.forEach((note) => {
      const label = getNoteClass(note);
      const key = normalizeKey(label);
      const subjKey = normalizeKey(getNoteSubject(note));
      if (!map.has(key)) {
        map.set(key, { key, label, count: 0, subjects: new Set() });
      }
      const entry = map.get(key);
      entry.count += 1;
      entry.subjects.add(subjKey);
    });
    return Array.from(map.values())
      .map((entry) => ({
        key: entry.key,
        label: entry.label,
        noteCount: entry.count,
        subjectCount: entry.subjects.size
      }))
      .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  }, [studyNotes]);

  const activeNoteClassFolder = useMemo(() => {
    if (!selectedNoteClassKey) return null;
    return noteClassFolders.find((c) => c.key === selectedNoteClassKey) || null;
  }, [noteClassFolders, selectedNoteClassKey]);

  const noteSubjectFolders = useMemo(() => {
    if (!selectedNoteClassKey) return [];
    const map = new Map();
    studyNotes.forEach((note) => {
      if (normalizeKey(getNoteClass(note)) !== selectedNoteClassKey) return;
      const label = getNoteSubject(note);
      const key = normalizeKey(label);
      const typeLabel = getNoteType(note);
      if (!map.has(key)) {
        map.set(key, { key, label, count: 0, types: new Map() });
      }
      const entry = map.get(key);
      entry.count += 1;
      if (typeLabel) {
        const tKey = normalizeKey(typeLabel);
        if (!entry.types.has(tKey)) entry.types.set(tKey, typeLabel);
      }
    });
    return Array.from(map.values())
      .map((entry) => ({
        key: entry.key,
        label: entry.label,
        noteCount: entry.count,
        types: Array.from(entry.types.values())
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [studyNotes, selectedNoteClassKey]);

  const activeNoteSubjectFolder = useMemo(() => {
    if (!selectedNoteSubjectKey) return null;
    return noteSubjectFolders.find((s) => s.key === selectedNoteSubjectKey) || null;
  }, [noteSubjectFolders, selectedNoteSubjectKey]);

  const notesInSelectedSubject = useMemo(() => {
    if (!selectedNoteClassKey || !selectedNoteSubjectKey) return [];
    return studyNotes.filter(
      (note) =>
        normalizeKey(getNoteClass(note)) === selectedNoteClassKey &&
        normalizeKey(getNoteSubject(note)) === selectedNoteSubjectKey
    );
  }, [studyNotes, selectedNoteClassKey, selectedNoteSubjectKey]);

  const availableNoteTypesInSubject = useMemo(() => {
    const map = new Map();
    notesInSelectedSubject.forEach((note) => {
      const label = getNoteType(note);
      if (!label) return;
      const key = normalizeKey(label);
      if (!map.has(key)) map.set(key, label);
    });
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [notesInSelectedSubject]);

  const visibleNotesInSelectedSubject = useMemo(() => {
    if (selectedNoteTypeKey === 'all') return notesInSelectedSubject;
    return notesInSelectedSubject.filter((note) => normalizeKey(getNoteType(note)) === selectedNoteTypeKey);
  }, [notesInSelectedSubject, selectedNoteTypeKey]);

  // Global search across all classes, subjects, note types, titles & descriptions
  const searchedNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    if (!q) return [];
    return studyNotes.filter((note) => {
      return (
        (note.title || '').toLowerCase().includes(q) ||
        (note.description || '').toLowerCase().includes(q) ||
        getNoteClass(note).toLowerCase().includes(q) ||
        getNoteSubject(note).toLowerCase().includes(q) ||
        getNoteType(note).toLowerCase().includes(q)
      );
    });
  }, [studyNotes, noteSearch]);

  // Reset stale folder selection if admin deletes the last note inside it
  useEffect(() => {
    if (selectedNoteClassKey && !noteClassFolders.some((c) => c.key === selectedNoteClassKey)) {
      setSelectedNoteClassKey('');
      setSelectedNoteSubjectKey('');
      setSelectedNoteTypeKey('all');
    } else if (
      selectedNoteSubjectKey &&
      !noteSubjectFolders.some((s) => s.key === selectedNoteSubjectKey)
    ) {
      setSelectedNoteSubjectKey('');
      setSelectedNoteTypeKey('all');
    }
  }, [noteClassFolders, noteSubjectFolders, selectedNoteClassKey, selectedNoteSubjectKey]);

  // Track Admission Application matches
  const trackedAdmissions = useMemo(() => {
    const q = trackQuery.trim().toLowerCase();
    if (!q) return [];
    const qDigits = digitsOnly(q);
    return admissions.filter(
      (a) =>
        (a.id || '').toLowerCase() === q ||
        (a.studentId || '').toLowerCase() === q ||
        (qDigits.length >= 10 && digitsOnly(a.phone).endsWith(qDigits.slice(-10))) ||
        (a.fullName || '').toLowerCase().includes(q)
    );
  }, [admissions, trackQuery]);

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
  const compressImageFile = (file, onDone) => {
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
        onDone(c.toDataURL('image/jpeg', 0.78));
        showToast('Photo attached!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = (e) => {
    compressImageFile(e.target.files?.[0], (dataUrl) => {
      setAdmForm((prev) => ({ ...prev, photo: dataUrl }));
    });
  };

  const handleAdminStudentPhotoUpload = (e) => {
    compressImageFile(e.target.files?.[0], (dataUrl) => {
      setNewStudent((prev) => ({ ...prev, photo: dataUrl }));
    });
  };

  // Handle Study Note File Upload (PDF / Document up to 700 KB)
  const handleStudyNoteFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 700 * 1024) {
      showToast('File is larger than 700 KB. Upload to Google Drive and paste the link below.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setNewStudyNote((prev) => ({
        ...prev,
        fileData: ev.target.result,
        fileName: file.name,
        fileType: file.type || 'application/pdf'
      }));
      showToast('File attached: ' + file.name);
    };
    reader.readAsDataURL(file);
  };

  // Submit Admission Application -> Return directly to Login page & Track Application
  const submitAdmission = async (e) => {
    e.preventDefault();
    if (!admForm.fullName.trim() || !admForm.parentName.trim() || digitsOnly(admForm.phone).length < 10) {
      showToast('Please enter student name, parent name, and a valid 10-digit phone.');
      return;
    }
    const id = makeId('ADM');
    const cleanPhone = digitsOnly(admForm.phone).slice(-10);
    const payload = {
      id,
      fullName: admForm.fullName.trim(),
      parentName: admForm.parentName.trim(),
      phone: cleanPhone,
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
      rememberTrackedKey(cleanPhone);
      rememberTrackedKey(id);
      setAdmForm({
        fullName: '',
        parentName: '',
        phone: '',
        className: CLASS_LIST[2],
        subjects: SUBJECT_PREFS[0],
        photo: ''
      });
      setLastSubmittedAdmId(id);
      setTrackQuery(cleanPhone);
      setShowTracker(true);
      setPublicView('login');
      showToast('Admission submitted! Track your application status below.');
    } catch (err) {
      console.error(err);
      showToast('Could not save admission. Check connection.');
    }
  };

  // Lookup / Login Student in Portal
  const loginWithQuery = (rawQuery) => {
    const q = String(rawQuery || '').trim().toLowerCase();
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
      setPublicView('login');
      showToast('Welcome, ' + match.fullName + '!');
    } else {
      setActiveStudentId('');
      showToast('No approved student record found. Check ID, Roll No., or Phone.');
    }
  };

  const lookupStudent = (e) => {
    e.preventDefault();
    loginWithQuery(portalQuery);
  };

  const handleStudentLogout = () => {
    setActiveStudentId('');
    setPortalQuery('');
    setTab('home');
    setPublicView('login');
    setSelectedNoteClassKey('');
    setSelectedNoteSubjectKey('');
    setSelectedNoteTypeKey('all');
    setNoteSearch('');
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

  // Admin Login -> Opens Admin Dashboard Overview (NOT student add)
  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (
      adminLoginId.trim() === (settings.adminId || DEFAULT_SETTINGS.adminId) &&
      adminLoginPass === (settings.adminPassword || DEFAULT_SETTINGS.adminPassword)
    ) {
      setIsAdmin(true);
      setAdminLoginPass('');
      setPublicView('login');
      setTab('admin');
      setAdminTab('dashboard');
      showToast('Admin Dashboard unlocked');
    } else {
      showToast('Invalid Admin ID or Password');
    }
  };

  // Secret 5-tap on header avatar for hidden admin access
  const handleSecretHeaderTap = () => {
    if (isAdmin || activeStudent) return;
    const next = secretTapCount + 1;
    if (next >= 5) {
      setSecretTapCount(0);
      setPublicView('admin');
    } else {
      setSecretTapCount(next);
    }
  };

  // Approve Admission -> Create Student + Broadcast Push Notification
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

      await broadcastPushEvent({
        type: 'admission_approved',
        title: 'Admission Approved — ' + adm.fullName,
        body:
          'Congratulations ' +
          adm.fullName +
          '! Your admission for ' +
          adm.className +
          ' is approved. Student ID: ' +
          studentId,
        targetPhone: adm.phone,
        admissionId: adm.id,
        studentId
      });

      showToast('Approved! Student ID: ' + studentId + ' (Push notification sent)');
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

  // Add Student Manually (Admin)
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
      photo: newStudent.photo || '',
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
        subjects: SUBJECT_PREFS[0],
        photo: ''
      });
      showToast('Student added! ID: ' + studentId);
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

  const resetNoteForm = () => {
    setEditingNoteId('');
    setNewStudyNote({
      classCategory: '',
      subjectCategory: '',
      noteType: '',
      title: '',
      description: '',
      fileUrl: '',
      fileData: '',
      fileName: '',
      fileType: ''
    });
  };

  const startEditNote = (note) => {
    setEditingNoteId(note.id);
    setNewStudyNote({
      classCategory: getNoteClass(note),
      subjectCategory: getNoteSubject(note),
      noteType: getNoteType(note),
      title: note.title || '',
      description: note.description || '',
      fileUrl: note.fileUrl || '',
      fileData: note.fileData || '',
      fileName: note.fileName || '',
      fileType: note.fileType || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Upload or Update Study Note (Admin) — All categories manually typed
  const saveStudyNote = async (e) => {
    e.preventDefault();
    const cls = cleanLabel(newStudyNote.classCategory);
    const subj = cleanLabel(newStudyNote.subjectCategory);
    const nType = cleanLabel(newStudyNote.noteType);
    const title = cleanLabel(newStudyNote.title);

    if (!cls) {
      showToast('Please type a Class Category (e.g. Class 9, Class 10).');
      return;
    }
    if (!subj) {
      showToast('Please type a Subject Category (e.g. General Mathematics, English).');
      return;
    }
    if (!title) {
      showToast('Please enter the note title or chapter name.');
      return;
    }
    if (!newStudyNote.fileData && !newStudyNote.fileUrl.trim() && !newStudyNote.description.trim()) {
      showToast('Attach a PDF/file, paste a Google Drive link, or write note content.');
      return;
    }

    const isEditing = Boolean(editingNoteId);
    const existing = isEditing ? studyNotes.find((n) => n.id === editingNoteId) : null;
    const id = isEditing ? editingNoteId : makeId('NOTE');

    const payload = {
      id,
      classCategory: cls,
      subjectCategory: subj,
      noteType: nType,
      // Keep legacy fields mirrored for backward compatibility
      category: cls,
      subCategory: subj,
      title,
      description: newStudyNote.description.trim(),
      fileUrl: newStudyNote.fileUrl.trim(),
      fileData: newStudyNote.fileData || '',
      fileName: newStudyNote.fileName || '',
      fileType: newStudyNote.fileType || '',
      date: existing?.date || todayISO(),
      createdAt: existing?.createdAt || Date.now()
    };

    try {
      if (fbDb) {
        await setDoc(doc(fbDb, 'notes', id), payload);
      } else {
        setStudyNotes((prev) =>
          isEditing ? prev.map((n) => (n.id === id ? payload : n)) : [payload, ...prev]
        );
      }

      if (isEditing) {
        resetNoteForm();
        showToast('Study note updated!');
      } else {
        // Keep Class/Subject/Notes Type filled so uploading multiple notes in a row is fast
        setNewStudyNote((prev) => ({
          ...prev,
          title: '',
          description: '',
          fileUrl: '',
          fileData: '',
          fileName: '',
          fileType: ''
        }));
        showToast('Note published under ' + cls + ' → ' + subj + '!');
      }
    } catch (err) {
      console.error(err);
      showToast('Error saving study note.');
    }
  };

  const deleteStudyNote = async (id) => {
    try {
      if (fbDb) await deleteDoc(doc(fbDb, 'notes', id));
      else setStudyNotes((prev) => prev.filter((n) => n.id !== id));
      if (editingNoteId === id) resetNoteForm();
      showToast('Study note deleted');
    } catch (_) {}
  };

  // Download or Open Study Note (uses Drive preview URL when applicable)
  const openOrDownloadStudyNote = (note) => {
    if (note.fileData) {
      try {
        const a = document.createElement('a');
        a.href = note.fileData;
        a.download = note.fileName || (note.title || 'Study-Note').replace(/\s+/g, '-') + '.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('Downloading ' + (note.fileName || note.title) + '...');
      } catch (_) {
        showToast('Unable to download file.');
      }
    } else if (note.fileUrl) {
      const targetUrl = getDrivePreviewUrl(note.fileUrl);
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    } else {
      showToast('Read the note details directly on the card.');
    }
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

  // Post Notice (Admin) + Broadcast Push Notification
  const addNotice = async (e) => {
    e.preventDefault();
    if (!newNotice.title.trim() || !newNotice.body.trim()) {
      showToast('Enter notice title and message');
      return;
    }
    const id = makeId('NTC');
    const title = newNotice.title.trim();
    const body = newNotice.body.trim();
    const payload = {
      id,
      title,
      body,
      important: Boolean(newNotice.important),
      date: todayISO(),
      createdAt: Date.now()
    };
    try {
      if (fbDb) await setDoc(doc(fbDb, 'notices', id), payload);
      else setNotices((prev) => [payload, ...prev]);

      await broadcastPushEvent({
        type: 'notice',
        title: 'New Notice: ' + title,
        body
      });

      setNewNotice({ title: '', body: '', important: false });
      showToast('Notice posted & push notification sent!');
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

  // Logged-in navigation items: Home, Notes, Portal, Pay Fees (+ Admin if admin)
  const navItems = useMemo(() => {
    const items = [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'notes', label: 'Notes', icon: BookOpen },
      { id: 'portal', label: 'Portal', icon: Award },
      { id: 'fees', label: 'Pay Fees', icon: CreditCard }
    ];
    if (isAdmin) {
      items.push({ id: 'admin', label: 'Admin', icon: Shield });
    }
    return items;
  }, [isAdmin]);

  const isAuthenticated = Boolean(activeStudent || isAdmin);

  // Reusable Student Note Card (shows badges + Drive direct PDF & Copy Link actions)
  const renderStudentNoteCard = (note, showFolderBadges = false) => {
    const clsLabel = getNoteClass(note);
    const subjLabel = getNoteSubject(note);
    const typeLabel = getNoteType(note);
    const directDriveDl = note.fileUrl ? getDriveDownloadUrl(note.fileUrl) : '';

    return (
      <div
        key={note.id}
        className={
          'flex flex-col gap-3 rounded-2xl border p-4 ' +
          (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
        }
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {showFolderBadges && (
              <>
                <span className="rounded-full bg-pink-600/15 px-2.5 py-0.5 text-[10px] font-extrabold text-pink-600">
                  {clsLabel}
                </span>
                <span className="rounded-full bg-blue-600/15 px-2.5 py-0.5 text-[10px] font-extrabold text-blue-600">
                  {subjLabel}
                </span>
              </>
            )}
            {typeLabel && (
              <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-600">
                {typeLabel}
              </span>
            )}
            <span className={'text-[10px] ' + subText}>{note.date}</span>
          </div>
          <h4 className="text-sm font-extrabold">{note.title}</h4>
          {note.description && (
            <p className={'text-xs leading-relaxed ' + subText}>{note.description}</p>
          )}
        </div>

        {(note.fileData || note.fileUrl) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => openOrDownloadStudyNote(note)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 px-4 py-2 text-xs font-extrabold text-white shadow hover:opacity-95"
            >
              {note.fileData ? (
                <>
                  <Download className="h-3.5 w-3.5" /> Download Note
                </>
              ) : (
                <>
                  <ExternalLink className="h-3.5 w-3.5" /> Open Note
                </>
              )}
            </button>

            {directDriveDl && (
              <button
                type="button"
                onClick={() => window.open(directDriveDl, '_blank', 'noopener,noreferrer')}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-blue-500"
              >
                <Download className="h-3.5 w-3.5" /> Direct PDF
              </button>
            )}

            {note.fileUrl && (
              <button
                type="button"
                onClick={() => copyLinkToClipboard(note.fileUrl)}
                className={
                  'inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ' +
                  (dark
                    ? 'border-slate-600 bg-slate-700/70 text-slate-200 hover:bg-slate-600'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100')
                }
              >
                <Copy className="h-3.5 w-3.5" /> Copy Link
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={'min-h-screen transition-colors duration-200 ' + (isAuthenticated ? 'pb-24 ' : 'pb-10 ') + bgPage}>
      {/* Custom Splash / Loading Animation Keyframes */}
      <style>{`
        @keyframes splashPop {
          0% { opacity: 0; transform: scale(0.6) translateY(14px); }
          70% { opacity: 1; transform: scale(1.06) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes splashFadeUp {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes splashProgress {
          0% { width: 0%; }
          60% { width: 78%; }
          100% { width: 100%; }
        }
        @keyframes splashPulseRing {
          0% { transform: scale(0.95); opacity: 0.65; }
          70% { transform: scale(1.28); opacity: 0; }
          100% { transform: scale(1.28); opacity: 0; }
        }
        .anim-splash-pop {
          animation: splashPop 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .anim-splash-text {
          opacity: 0;
          animation: splashFadeUp 0.65s ease-out 0.25s forwards;
        }
        .anim-splash-sub {
          opacity: 0;
          animation: splashFadeUp 0.65s ease-out 0.45s forwards;
        }
        .anim-splash-bar {
          animation: splashProgress 1.65s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        .anim-splash-ring {
          animation: splashPulseRing 1.6s cubic-bezier(0.2, 0.8, 0.4, 1) infinite;
        }
      `}</style>

      {/* App Opening Loading Animation Overlay */}
      {appLoading && (
        <div
          className={
            'fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-pink-950 to-rose-950 px-6 text-white transition-all duration-500 ' +
            (splashExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100')
          }
        >
          <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />

          <div className="relative flex items-center justify-center anim-splash-pop">
            <span className="anim-splash-ring absolute h-28 w-28 rounded-3xl border-2 border-amber-400/60" />
            <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl border-2 border-amber-400/80 bg-[#172554] shadow-2xl shadow-pink-500/30">
              {!iconFailed ? (
                <img
                  src={APP_ICON}
                  alt="Shamar Sir Coaching"
                  onError={() => setIconFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <svg viewBox="0 0 120 120" className="h-16 w-16" fill="none">
                  <path d="M60 22L18 41L60 60L102 41L60 22Z" fill="#FACC15" />
                  <path d="M34 50V66C34 73 46 79 60 79C74 79 86 73 86 66V50L60 62L34 50Z" fill="#FDE047" />
                  <path d="M96 44V67" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
                  <path d="M26 78C39 74 51 77 60 84C69 77 81 74 94 78V95C81 91 69 94 60 100C51 94 39 91 26 95V78Z" fill="#FFFFFF" />
                </svg>
              )}
            </div>
          </div>

          <div className="mt-6 text-center anim-splash-text">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {settings.instituteName || 'Shamar Sir Coaching Centre'}
            </h1>
            <p className="mt-1 text-xs font-semibold tracking-wider uppercase text-amber-300">
              Session {settings.academicSession || '2026-27'}
            </p>
          </div>

          <div className="mt-8 w-56 anim-splash-sub">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
              <div className="anim-splash-bar h-full rounded-full bg-gradient-to-r from-amber-400 via-pink-500 to-rose-400" />
            </div>
            <p className="mt-2.5 text-center text-[11px] font-medium text-pink-200/80">
              Loading Student Portal...
            </p>
          </div>
        </div>
      )}

      {/* Live Push Notification Banner */}
      {liveBanner && (
        <div className="fixed top-16 left-1/2 z-50 w-[92%] max-w-md -translate-x-1/2 rounded-2xl border border-pink-500/50 bg-slate-900/95 p-4 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-600 text-white">
              <BellRing className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold text-pink-300">{liveBanner.title}</p>
              <p className="mt-0.5 text-xs text-slate-200 leading-snug">{liveBanner.body}</p>
              {liveBanner.type === 'admission_approved' && liveBanner.studentId && !isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    const sid = liveBanner.studentId;
                    setLiveBanner(null);
                    markNotificationsRead();
                    setPortalQuery(sid);
                    loginWithQuery(sid);
                  }}
                  className="mt-2 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-extrabold text-white"
                >
                  Login with {liveBanner.studentId}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setLiveBanner(null);
                markNotificationsRead();
              }}
              className="rounded-lg p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white shadow-xl border border-pink-500/40">
          {toast}
        </div>
      )}

      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-pink-600 via-rose-600 to-fuchsia-700 text-white shadow-lg">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div onClick={handleSecretHeaderTap} className="flex items-center gap-3 select-none">
            <img
              src={MENTOR_PHOTO}
              alt="Shamar Sir"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="h-10 w-10 rounded-full border-2 border-white/80 object-cover shadow"
            />
            <div>
              <h1 className="text-base font-extrabold leading-tight tracking-tight">
                {settings.shortTitle || 'Shamar Sir Coaching'}
              </h1>
              <p className="text-[11px] text-pink-100">Session {settings.academicSession}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification Bell Button */}
            <button
              type="button"
              onClick={() => {
                setNotifDrawerOpen((o) => !o);
                markNotificationsRead();
              }}
              aria-label="Notifications"
              className="relative rounded-full bg-white/15 p-2 hover:bg-white/25 transition"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-black text-slate-950">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle theme"
              className="rounded-full bg-white/15 p-2 hover:bg-white/25 transition"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setMenuOpen((m) => !m)}
                aria-label="Open menu"
                className="rounded-full bg-white/15 p-2 hover:bg-white/25 transition"
              >
                {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Notifications Drawer */}
        {notifDrawerOpen && (
          <div className="border-t border-white/15 bg-slate-900/95 backdrop-blur-md text-white shadow-xl">
            <div className="mx-auto max-w-4xl px-4 py-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-pink-300">
                  <BellRing className="h-4 w-4" /> Push Notifications
                </h3>
                {notifPermission !== 'granted' ? (
                  <button
                    type="button"
                    onClick={enablePushNotifications}
                    className="rounded-lg bg-pink-600 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-pink-500"
                  >
                    Enable Device Alerts
                  </button>
                ) : (
                  <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                    Alerts Active
                  </span>
                )}
              </div>

              {visibleNotifications.length === 0 ? (
                <p className="text-xs text-slate-400">No notifications yet.</p>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {visibleNotifications.map((item) => (
                    <div key={item.id} className="rounded-xl bg-white/10 p-3 text-xs">
                      <p className="font-bold text-white">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-300">{item.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Hamburger Menu Drawer (Authenticated Users Only) */}
        {isAuthenticated && menuOpen && (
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

              {isAdmin && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdmin(false);
                      setTab('home');
                      setPublicView('login');
                      setMenuOpen(false);
                      showToast('Admin logged out');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/20 border border-rose-500/40 px-3.5 py-2 text-xs font-bold text-rose-300"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Admin Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-4xl px-4 py-5 space-y-6">
        {isAuthenticated ? (
          <>
            {/* ======================== HOME TAB (LOGGED IN) ======================== */}
            {tab === 'home' && (
              <>
                {/* Push Notification Opt-In Prompt if not granted yet */}
                {notifPermission === 'default' && (
                  <div
                    className={
                      'flex items-center justify-between gap-3 rounded-2xl border p-3.5 ' +
                      (dark ? 'border-pink-700/50 bg-pink-950/30' : 'border-pink-200 bg-pink-50')
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <BellRing className="h-5 w-5 shrink-0 text-pink-600" />
                      <p className="text-xs font-semibold">
                        Turn on push notifications to get instant alerts for new notices & study notes.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={enablePushNotifications}
                      className="shrink-0 rounded-xl bg-pink-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-pink-500"
                    >
                      Allow
                    </button>
                  </div>
                )}

                {/* Hero Card */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-pink-950 to-rose-900 p-6 text-white shadow-xl">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <img
                      src={MENTOR_PHOTO}
                      alt={settings.signatoryName}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="h-24 w-24 rounded-2xl border-2 border-pink-400/70 object-cover shadow-lg shrink-0"
                    />

                    <div className="space-y-1.5">
                      <span className="inline-block rounded-full bg-pink-500/30 border border-pink-400/40 px-3 py-0.5 text-xs font-bold text-pink-200">
                        {activeStudent
                          ? 'Welcome, ' + activeStudent.fullName + ' (' + activeStudent.studentId + ')'
                          : 'Session ' + settings.academicSession}
                      </span>
                      <h2 className="text-2xl font-extrabold tracking-tight">{settings.instituteName}</h2>
                      <p className="text-sm text-pink-100/90">{settings.tagline}</p>
                      <p className="text-xs text-slate-300">{settings.address}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <button
                      type="button"
                      onClick={() => setTab('notes')}
                      className="flex items-center justify-center gap-2 rounded-xl bg-pink-500 px-3 py-2.5 text-xs font-bold text-white shadow hover:bg-pink-400 transition"
                    >
                      <BookOpen className="h-4 w-4" /> Study Notes
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('portal')}
                      className="flex items-center justify-center gap-2 rounded-xl bg-white/15 px-3 py-2.5 text-xs font-bold text-white hover:bg-white/25 transition"
                    >
                      <Award className="h-4 w-4" /> My Portal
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

            {/* ======================== STUDY NOTES TAB (CLASSES -> SUBJECTS -> NOTES) ======================== */}
            {tab === 'notes' && (
              <div className="space-y-4">
                <section className={'rounded-2xl p-5 shadow-sm space-y-3.5 ' + cardCls}>
                  <div>
                    <h2 className="flex items-center gap-2 text-lg font-extrabold">
                      <FolderOpen className="h-5 w-5 text-pink-600" /> Study Notes & Question Papers
                    </h2>
                    <p className={'mt-1 text-xs ' + subText}>
                      Tap a class to view its subjects, then tap a subject to browse uploaded notes.
                    </p>
                  </div>

                  {/* Global Search Input */}
                  <div className="relative">
                    <Search className={'pointer-events-none absolute left-3.5 top-3 h-4 w-4 ' + subText} />
                    <input
                      type="text"
                      placeholder="Search any class, subject, note type, or chapter..."
                      value={noteSearch}
                      onChange={(e) => setNoteSearch(e.target.value)}
                      className={inputCls + ' pl-10 pr-9'}
                    />
                    {noteSearch && (
                      <button
                        type="button"
                        onClick={() => setNoteSearch('')}
                        aria-label="Clear search"
                        className={'absolute right-2.5 top-2.5 rounded-lg p-0.5 ' + subText}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {/* Breadcrumb Navigation */}
                  {!noteSearch.trim() && (activeNoteClassFolder || activeNoteSubjectFolder) && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedNoteClassKey('');
                          setSelectedNoteSubjectKey('');
                          setSelectedNoteTypeKey('all');
                        }}
                        className="text-pink-600 hover:underline"
                      >
                        All Classes
                      </button>
                      {activeNoteClassFolder && (
                        <>
                          <ChevronRight className={'h-3.5 w-3.5 ' + subText} />
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedNoteSubjectKey('');
                              setSelectedNoteTypeKey('all');
                            }}
                            className={activeNoteSubjectFolder ? 'text-pink-600 hover:underline' : ''}
                          >
                            {activeNoteClassFolder.label}
                          </button>
                        </>
                      )}
                      {activeNoteSubjectFolder && (
                        <>
                          <ChevronRight className={'h-3.5 w-3.5 ' + subText} />
                          <span>{activeNoteSubjectFolder.label}</span>
                        </>
                      )}
                    </div>
                  )}
                </section>

                {/* SEARCH RESULTS MODE */}
                {noteSearch.trim() ? (
                  <section className={'rounded-2xl p-5 shadow-sm space-y-3 ' + cardCls}>
                    <h3 className="text-sm font-bold">Search Results ({searchedNotes.length})</h3>
                    {searchedNotes.length === 0 ? (
                      <p className={'py-6 text-center text-xs ' + subText}>
                        No notes matched "{noteSearch}".
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {searchedNotes.map((note) => renderStudentNoteCard(note, true))}
                      </div>
                    )}
                  </section>
                ) : !selectedNoteClassKey ? (
                  /* LEVEL 1: CLASSES LIST */
                  <section className={'rounded-2xl p-5 shadow-sm space-y-3 ' + cardCls}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">Select Class ({noteClassFolders.length})</h3>
                      <span className={'text-[11px] font-semibold ' + subText}>
                        {studyNotes.length} total note{studyNotes.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    {noteClassFolders.length === 0 ? (
                      <p className={'py-6 text-center text-xs ' + subText}>
                        No study notes have been uploaded yet. Check back soon!
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {noteClassFolders.map((clsFolder) => (
                          <button
                            key={clsFolder.key}
                            type="button"
                            onClick={() => {
                              setSelectedNoteClassKey(clsFolder.key);
                              setSelectedNoteSubjectKey('');
                              setSelectedNoteTypeKey('all');
                            }}
                            className={
                              'flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition hover:border-pink-500 active:scale-[0.99] ' +
                              (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                            }
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-600 to-rose-500 text-white shadow">
                                <GraduationCap className="h-5 w-5" />
                              </div>
                              <div className="min-w-0">
                                <h4 className="truncate text-sm font-extrabold">{clsFolder.label}</h4>
                                <p className={'text-xs ' + subText}>
                                  {clsFolder.subjectCount} subject{clsFolder.subjectCount === 1 ? '' : 's'} •{' '}
                                  {clsFolder.noteCount} note{clsFolder.noteCount === 1 ? '' : 's'}
                                </p>
                              </div>
                            </div>
                            <ChevronRight className={'h-5 w-5 shrink-0 ' + subText} />
                          </button>
                        ))}
                      </div>
                    )}
                  </section>
                ) : !selectedNoteSubjectKey ? (
                  /* LEVEL 2: SUBJECTS UNDER SELECTED CLASS */
                  <section className={'rounded-2xl p-5 shadow-sm space-y-3 ' + cardCls}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedNoteClassKey('');
                          setSelectedNoteSubjectKey('');
                          setSelectedNoteTypeKey('all');
                        }}
                        className={
                          'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ' +
                          (dark
                            ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                            : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200')
                        }
                      >
                        <ArrowLeft className="h-3.5 w-3.5" /> Back to Classes
                      </button>
                      <span className="rounded-full bg-pink-600/15 px-3 py-1 text-[11px] font-extrabold text-pink-600">
                        {activeNoteClassFolder?.label}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold pt-1">
                      Select Subject ({noteSubjectFolders.length})
                    </h3>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {noteSubjectFolders.map((subjFolder) => (
                        <button
                          key={subjFolder.key}
                          type="button"
                          onClick={() => {
                            setSelectedNoteSubjectKey(subjFolder.key);
                            setSelectedNoteTypeKey('all');
                          }}
                          className={
                            'flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition hover:border-blue-500 active:scale-[0.99] ' +
                            (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                          }
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow">
                              <BookOpen className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="truncate text-sm font-extrabold">{subjFolder.label}</h4>
                              <p className={'text-xs ' + subText}>
                                {subjFolder.noteCount} note{subjFolder.noteCount === 1 ? '' : 's'}
                              </p>
                              {subjFolder.types.length > 0 && (
                                <p className="truncate text-[10px] font-semibold text-amber-600">
                                  {subjFolder.types.join(' • ')}
                                </p>
                              )}
                            </div>
                          </div>
                          <ChevronRight className={'h-5 w-5 shrink-0 ' + subText} />
                        </button>
                      ))}
                    </div>
                  </section>
                ) : (
                  /* LEVEL 3: NOTES UNDER SELECTED CLASS & SUBJECT */
                  <section className={'rounded-2xl p-5 shadow-sm space-y-3.5 ' + cardCls}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedNoteSubjectKey('');
                          setSelectedNoteTypeKey('all');
                        }}
                        className={
                          'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ' +
                          (dark
                            ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                            : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200')
                        }
                      >
                        <ArrowLeft className="h-3.5 w-3.5" /> Back to Subjects
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-pink-600/15 px-2.5 py-1 text-[10px] font-extrabold text-pink-600">
                          {activeNoteClassFolder?.label}
                        </span>
                        <span className="rounded-full bg-blue-600/15 px-2.5 py-1 text-[10px] font-extrabold text-blue-600">
                          {activeNoteSubjectFolder?.label}
                        </span>
                      </div>
                    </div>

                    {/* Dynamic Notes Type Filter Pills */}
                    {availableNoteTypesInSubject.length > 0 && (
                      <div>
                        <p className={'mb-1.5 text-[10px] font-bold uppercase tracking-wider ' + subText}>
                          Filter by Notes Type
                        </p>
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          <button
                            type="button"
                            onClick={() => setSelectedNoteTypeKey('all')}
                            className={
                              'shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ' +
                              (selectedNoteTypeKey === 'all'
                                ? 'bg-amber-500 text-slate-950 shadow'
                                : dark
                                  ? 'bg-slate-800 text-slate-300'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200')
                            }
                          >
                            All Types ({notesInSelectedSubject.length})
                          </button>
                          {availableNoteTypesInSubject.map((t) => (
                            <button
                              key={t.key}
                              type="button"
                              onClick={() => setSelectedNoteTypeKey(t.key)}
                              className={
                                'shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition ' +
                                (selectedNoteTypeKey === t.key
                                  ? 'bg-amber-500 text-slate-950 shadow'
                                  : dark
                                    ? 'bg-slate-800 text-slate-300'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200')
                              }
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <h3 className="text-sm font-bold">
                      Notes ({visibleNotesInSelectedSubject.length})
                    </h3>

                    <div className="space-y-3">
                      {visibleNotesInSelectedSubject.map((note) => renderStudentNoteCard(note, false))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* ======================== STUDENT PORTAL TAB ======================== */}
            {tab === 'portal' && (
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
            {tab === 'fees' && (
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

            {/* ======================== ADMIN DASHBOARD TAB ======================== */}
            {tab === 'admin' && isAdmin && (
              <div className="space-y-5">
                {/* Admin Header */}
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold">Admin Control Panel</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAdmin(false);
                      setTab('home');
                      setPublicView('login');
                      showToast('Admin logged out');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/15 px-3 py-1.5 text-xs font-bold text-rose-500"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </div>

                {/* Quick Stats */}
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
                    <p className={'text-xs ' + subText}>Study Notes</p>
                    <p className="text-2xl font-extrabold text-blue-500">{studyNotes.length}</p>
                  </div>
                </div>

                {/* Admin Sub-tabs (Starts on Dashboard Overview!) */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {[
                    { id: 'dashboard', label: 'Dashboard' },
                    { id: 'admissions', label: 'Admissions' },
                    { id: 'students', label: 'Students' },
                    { id: 'notes', label: 'Upload Notes' },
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

                {/* ADMIN DASHBOARD OVERVIEW SUB-TAB */}
                {adminTab === 'dashboard' && (
                  <div className="space-y-4">
                    <section className={'rounded-2xl p-5 ' + cardCls}>
                      <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
                        <LayoutDashboard className="h-5 w-5 text-pink-600" /> Quick Management Actions
                      </h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <button
                          type="button"
                          onClick={() => setAdminTab('admissions')}
                          className={
                            'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition hover:border-pink-500 ' +
                            (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                          }
                        >
                          <ClipboardCheck className="h-5 w-5 text-amber-500" />
                          <span className="text-sm font-extrabold">Approve Admissions</span>
                          <span className={'text-[11px] ' + subText}>
                            {admissions.filter((a) => a.status === 'pending').length} pending request(s)
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAdminTab('students')}
                          className={
                            'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition hover:border-pink-500 ' +
                            (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                          }
                        >
                          <UserPlus className="h-5 w-5 text-pink-600" />
                          <span className="text-sm font-extrabold">Manage Students</span>
                          <span className={'text-[11px] ' + subText}>
                            {students.length} enrolled • Add manually
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAdminTab('notes')}
                          className={
                            'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition hover:border-pink-500 ' +
                            (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                          }
                        >
                          <BookOpen className="h-5 w-5 text-blue-500" />
                          <span className="text-sm font-extrabold">Upload Study Notes</span>
                          <span className={'text-[11px] ' + subText}>
                            {noteClassFolders.length} class{noteClassFolders.length === 1 ? '' : 'es'} • {studyNotes.length} note{studyNotes.length === 1 ? '' : 's'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAdminTab('fees')}
                          className={
                            'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition hover:border-pink-500 ' +
                            (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                          }
                        >
                          <CreditCard className="h-5 w-5 text-emerald-500" />
                          <span className="text-sm font-extrabold">Verify Fees</span>
                          <span className={'text-[11px] ' + subText}>
                            {receipts.filter((r) => r.status === 'pending').length} pending UPI proof(s)
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAdminTab('results')}
                          className={
                            'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition hover:border-pink-500 ' +
                            (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                          }
                        >
                          <Award className="h-5 w-5 text-purple-500" />
                          <span className="text-sm font-extrabold">Publish Results</span>
                          <span className={'text-[11px] ' + subText}>
                            {results.length} report card(s) live
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setAdminTab('notices')}
                          className={
                            'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition hover:border-pink-500 ' +
                            (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                          }
                        >
                          <BellRing className="h-5 w-5 text-rose-500" />
                          <span className="text-sm font-extrabold">Post Notice & Push</span>
                          <span className={'text-[11px] ' + subText}>
                            {notices.length} active notice(s)
                          </span>
                        </button>
                      </div>
                    </section>
                  </div>
                )}

                {/* UPLOAD NOTES SUB-TAB (MANUAL CLASS, SUBJECT & NOTES TYPE) */}
                {adminTab === 'notes' && (
                  <div className="space-y-4">
                    <section className={'rounded-2xl p-5 ' + cardCls}>
                      <div className="mb-4 flex items-start justify-between gap-2">
                        <div>
                          <h3 className="flex items-center gap-2 text-base font-bold">
                            <BookOpen className="h-5 w-5 text-pink-600" />
                            {editingNoteId ? 'Edit Study Note' : 'Upload Study Notes & Question Papers'}
                          </h3>
                          <p className={'mt-1 text-xs ' + subText}>
                            Type your own Class Category, Subject Category, and Notes Type manually. Students will see each class as a folder and its uploaded subjects inside.
                          </p>
                        </div>
                        {editingNoteId && (
                          <button
                            type="button"
                            onClick={resetNoteForm}
                            className="shrink-0 rounded-xl bg-slate-500/15 px-3 py-1.5 text-xs font-bold"
                          >
                            Cancel
                          </button>
                        )}
                      </div>

                      <form onSubmit={saveStudyNote} className="space-y-3.5">
                        {/* Class Category (Manual Input + Quick-Tap Existing Suggestions) */}
                        <div>
                          <label className="mb-1 block text-xs font-bold">Class Category *</label>
                          <input
                            type="text"
                            required
                            list="sscc-class-suggestions"
                            placeholder="e.g. Class 9, ASSEB Class 10, HS 1st Year, General..."
                            value={newStudyNote.classCategory}
                            onChange={(e) =>
                              setNewStudyNote({ ...newStudyNote, classCategory: e.target.value })
                            }
                            className={inputCls}
                          />
                          <datalist id="sscc-class-suggestions">
                            {existingClassSuggestions.map((item) => (
                              <option key={item} value={item} />
                            ))}
                          </datalist>
                          {existingClassSuggestions.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {existingClassSuggestions.map((item) => (
                                <button
                                  key={item}
                                  type="button"
                                  onClick={() =>
                                    setNewStudyNote({ ...newStudyNote, classCategory: item })
                                  }
                                  className={
                                    'rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ' +
                                    (normalizeKey(newStudyNote.classCategory) === normalizeKey(item)
                                      ? 'bg-pink-600 text-white'
                                      : dark
                                        ? 'bg-slate-800 text-slate-300 border border-slate-700'
                                        : 'bg-pink-50 text-pink-700 border border-pink-200')
                                  }
                                >
                                  {item}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Subject Category (Manual Input + Quick-Tap Existing Suggestions) */}
                        <div>
                          <label className="mb-1 block text-xs font-bold">Subject Category *</label>
                          <input
                            type="text"
                            required
                            list="sscc-subject-suggestions"
                            placeholder="e.g. General Mathematics, Science, English Grammar..."
                            value={newStudyNote.subjectCategory}
                            onChange={(e) =>
                              setNewStudyNote({ ...newStudyNote, subjectCategory: e.target.value })
                            }
                            className={inputCls}
                          />
                          <datalist id="sscc-subject-suggestions">
                            {existingSubjectSuggestions.map((item) => (
                              <option key={item} value={item} />
                            ))}
                          </datalist>
                          {existingSubjectSuggestions.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {existingSubjectSuggestions.map((item) => (
                                <button
                                  key={item}
                                  type="button"
                                  onClick={() =>
                                    setNewStudyNote({ ...newStudyNote, subjectCategory: item })
                                  }
                                  className={
                                    'rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ' +
                                    (normalizeKey(newStudyNote.subjectCategory) === normalizeKey(item)
                                      ? 'bg-blue-600 text-white'
                                      : dark
                                        ? 'bg-slate-800 text-slate-300 border border-slate-700'
                                        : 'bg-blue-50 text-blue-700 border border-blue-200')
                                  }
                                >
                                  {item}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Notes Type (Manual Input + Quick-Tap Existing Suggestions) */}
                        <div>
                          <label className="mb-1 block text-xs font-bold">Notes Type (Optional)</label>
                          <input
                            type="text"
                            list="sscc-type-suggestions"
                            placeholder="e.g. Chapter Notes, Previous Year Paper, Formula Sheet, Solutions..."
                            value={newStudyNote.noteType}
                            onChange={(e) =>
                              setNewStudyNote({ ...newStudyNote, noteType: e.target.value })
                            }
                            className={inputCls}
                          />
                          <datalist id="sscc-type-suggestions">
                            {existingTypeSuggestions.map((item) => (
                              <option key={item} value={item} />
                            ))}
                          </datalist>
                          {existingTypeSuggestions.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {existingTypeSuggestions.map((item) => (
                                <button
                                  key={item}
                                  type="button"
                                  onClick={() =>
                                    setNewStudyNote({ ...newStudyNote, noteType: item })
                                  }
                                  className={
                                    'rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ' +
                                    (normalizeKey(newStudyNote.noteType) === normalizeKey(item)
                                      ? 'bg-amber-500 text-slate-950'
                                      : dark
                                        ? 'bg-slate-800 text-slate-300 border border-slate-700'
                                        : 'bg-amber-50 text-amber-800 border border-amber-200')
                                  }
                                >
                                  {item}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold">Note Title / Chapter Name *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Chapter 1: Real Numbers - Solved Notes"
                            value={newStudyNote.title}
                            onChange={(e) => setNewStudyNote({ ...newStudyNote, title: e.target.value })}
                            className={inputCls}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold">Short Description / Notes Summary</label>
                          <textarea
                            rows={2}
                            placeholder="Optional chapter summary or exam instructions..."
                            value={newStudyNote.description}
                            onChange={(e) => setNewStudyNote({ ...newStudyNote, description: e.target.value })}
                            className={inputCls}
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-xs font-bold">Upload PDF / File (Max 700 KB)</label>
                            <div className="flex items-center gap-2">
                              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-pink-500 px-3.5 py-2.5 text-xs font-bold text-pink-600 hover:bg-pink-500/10">
                                <Upload className="h-4 w-4 shrink-0" />
                                <span className="truncate">
                                  {newStudyNote.fileName ? newStudyNote.fileName : 'Choose PDF / File'}
                                </span>
                                <input
                                  type="file"
                                  accept=".pdf,.doc,.docx,image/*"
                                  onChange={handleStudyNoteFileUpload}
                                  className="hidden"
                                />
                              </label>
                              {newStudyNote.fileName && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setNewStudyNote((prev) => ({
                                      ...prev,
                                      fileData: '',
                                      fileName: '',
                                      fileType: ''
                                    }))
                                  }
                                  aria-label="Remove attached file"
                                  className="rounded-xl bg-rose-600/15 p-2.5 text-rose-500"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-bold">Or Google Drive / PDF Link</label>
                            <input
                              type="url"
                              placeholder="https://drive.google.com/..."
                              value={newStudyNote.fileUrl}
                              onChange={(e) => setNewStudyNote({ ...newStudyNote, fileUrl: e.target.value })}
                              className={inputCls}
                            />
                            <p className={'mt-1 text-[10px] ' + subText}>
                              Set Drive access to "Anyone with the link — Viewer" so students don&apos;t hit a login prompt.
                            </p>
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 py-3 text-xs font-extrabold text-white shadow hover:opacity-95 transition"
                        >
                          {editingNoteId ? 'Save Changes to Study Note' : '+ Publish Study Note'}
                        </button>
                      </form>
                    </section>

                    <section className={'rounded-2xl p-5 space-y-3 ' + cardCls}>
                      <h3 className="text-base font-bold">Uploaded Notes ({studyNotes.length})</h3>
                      {studyNotes.length === 0 ? (
                        <p className={'text-xs ' + subText}>No study notes uploaded yet.</p>
                      ) : (
                        studyNotes.map((note) => {
                          const clsLabel = getNoteClass(note);
                          const subjLabel = getNoteSubject(note);
                          const typeLabel = getNoteType(note);
                          return (
                            <div
                              key={note.id}
                              className={
                                'flex items-center justify-between gap-3 rounded-xl border p-3.5 ' +
                                (dark ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50 border-slate-200')
                              }
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                  <span className="rounded-full bg-pink-600/15 px-2 py-0.5 text-[10px] font-bold text-pink-600">
                                    {clsLabel}
                                  </span>
                                  <span className="rounded-full bg-blue-600/15 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                                    {subjLabel}
                                  </span>
                                  {typeLabel && (
                                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                                      {typeLabel}
                                    </span>
                                  )}
                                </div>
                                <h4 className="truncate text-sm font-bold">{note.title}</h4>
                                <p className={'text-[11px] ' + subText}>
                                  {note.fileName ? 'File: ' + note.fileName : note.fileUrl ? 'External Link' : 'Text Note'} •{' '}
                                  {note.date}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => startEditNote(note)}
                                  aria-label="Edit note"
                                  className="rounded-lg bg-blue-600/15 p-2 text-blue-600"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteStudyNote(note.id)}
                                  aria-label="Delete note"
                                  className="rounded-lg bg-rose-600/15 p-2 text-rose-500"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </section>
                  </div>
                )}

                {/* STUDENTS SUB-TAB (ADD STUDENT MANUALLY) */}
                {adminTab === 'students' && (
                  <div className="space-y-4">
                    <section className={'rounded-2xl p-5 ' + cardCls}>
                      <h3 className="mb-1 flex items-center gap-2 text-base font-bold">
                        <UserPlus className="h-5 w-5 text-pink-600" /> Add Student Manually
                      </h3>
                      <p className={'mb-4 text-xs ' + subText}>
                        Enroll a student directly and generate their official Student ID & Roll Number.
                      </p>
                      <form onSubmit={addStudentManual} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold">Student Full Name *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Rahul Das"
                            value={newStudent.fullName}
                            onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold">Parent / Guardian Name *</label>
                          <input
                            type="text"
                            required
                            placeholder="Father / Mother Name"
                            value={newStudent.parentName}
                            onChange={(e) => setNewStudent({ ...newStudent, parentName: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold">Mobile / WhatsApp Number</label>
                          <input
                            type="tel"
                            placeholder="10-digit Phone"
                            value={newStudent.phone}
                            onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold">Select Class / Batch</label>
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
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold">Subjects Preference</label>
                          <select
                            value={newStudent.subjects}
                            onChange={(e) => setNewStudent({ ...newStudent, subjects: e.target.value })}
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
                          <label className="mb-1 block text-xs font-bold">Student Photo (Optional)</label>
                          <div className="flex items-center gap-3">
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-pink-500 px-3.5 py-2 text-xs font-bold text-pink-600 hover:bg-pink-500/10">
                              <Upload className="h-4 w-4" /> Choose Photo
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleAdminStudentPhotoUpload}
                                className="hidden"
                              />
                            </label>
                            {newStudent.photo && (
                              <img
                                src={newStudent.photo}
                                alt="Preview"
                                className="h-10 w-10 rounded-lg object-cover border"
                              />
                            )}
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="sm:col-span-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 py-3 text-xs font-extrabold text-white shadow hover:opacity-95 transition"
                        >
                          + Add Student & Generate Student ID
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
                      {filteredStudents.length === 0 ? (
                        <p className={'text-xs ' + subText}>No students found.</p>
                      ) : (
                        filteredStudents.map((stu) => (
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
                        ))
                      )}
                    </section>
                  </div>
                )}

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
                            {adm.studentId && (
                              <p className="text-xs font-mono font-bold text-emerald-500">
                                Assigned ID: {adm.studentId}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {adm.status !== 'approved' && (
                              <button
                                type="button"
                                onClick={() => approveAdmission(adm)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                              >
                                <CheckCircle className="h-3.5 w-3.5" /> Approve & Notify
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
                      <h3 className="mb-1 flex items-center gap-2 text-base font-bold">
                        <BellRing className="h-5 w-5 text-pink-600" /> Post Live Notice & Send Push Notification
                      </h3>
                      <p className={'mb-3 text-xs ' + subText}>
                        Publishing a notice immediately sends a push alert to students.
                      </p>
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
                          Publish Notice & Notify Students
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
        ) : (
          /* ======================== PRE-LOGIN LANDING / AUTH SCREENS ======================== */
          <>
            {/* VIEW 1: APPLY FOR ADMISSION FORM */}
            {publicView === 'apply' && (
              <section className={'mx-auto max-w-xl rounded-3xl p-6 shadow-md ' + cardCls}>
                <button
                  type="button"
                  onClick={() => setPublicView('login')}
                  className={
                    'mb-4 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition ' +
                    (dark
                      ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                      : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200')
                  }
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
                </button>

                <h2 className="text-xl font-extrabold">Online Student Admission Form</h2>
                <p className={'mt-1 text-xs ' + subText}>
                  Fill in your details below to apply for Session {settings.academicSession}. After submitting, you will
                  return to the login page to track your application status.
                </p>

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
                    className="w-full rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 py-3.5 text-sm font-extrabold text-white shadow-lg hover:opacity-95 transition"
                  >
                    Submit Admission Application
                  </button>
                </form>
              </section>
            )}

            {/* VIEW 2: HIDDEN ADMIN LOGIN FORM */}
            {publicView === 'admin' && (
              <section className={'mx-auto mt-4 max-w-md rounded-3xl p-6 shadow-md ' + cardCls}>
                <div className="mb-4 text-center">
                  <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-600/15 text-pink-600">
                    <Shield className="h-6 w-6" />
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
                    Unlock Admin Dashboard
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => setPublicView('login')}
                  className={
                    'mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold ' + subText
                  }
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Student Login
                </button>
              </section>
            )}

            {/* VIEW 3: MAIN WELCOME / LOGIN / ADMISSION & TRACKER SCREEN */}
            {publicView === 'login' && (
              <div className="mx-auto mt-2 max-w-md space-y-4">
                {/* Push Notification Opt-In Banner for Applicants & Students */}
                {notifPermission === 'default' && (
                  <div
                    className={
                      'flex items-center justify-between gap-3 rounded-2xl border p-3.5 ' +
                      (dark ? 'border-pink-700/50 bg-pink-950/30' : 'border-pink-200 bg-pink-50')
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <BellRing className="h-5 w-5 shrink-0 text-pink-600" />
                      <p className="text-xs font-semibold">
                        Enable push alerts to get notified when your admission is approved or a notice is posted.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={enablePushNotifications}
                      className="shrink-0 rounded-xl bg-pink-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-pink-500"
                    >
                      Enable
                    </button>
                  </div>
                )}

                {/* Student Portal Login Card */}
                <section className={'rounded-3xl p-6 shadow-md ' + cardCls}>
                  <div className="flex items-center gap-3.5 mb-5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-pink-500/15 text-pink-600">
                      <Lock className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold tracking-tight">Student Portal Login</h2>
                      <p className={'text-xs leading-relaxed ' + subText}>
                        Login with your Student ID, Roll No., or Phone to access study notes, fees, and results.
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

                {/* New Admission & Track Application Card */}
                <section className={'rounded-3xl p-5 shadow-sm space-y-3.5 ' + cardCls}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold">New Admission ({settings.academicSession})</h3>
                      <p className={'text-[11px] ' + subText}>
                        Not enrolled yet? Apply online or check your application status.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPublicView('apply')}
                      className="flex items-center justify-center gap-1.5 rounded-2xl bg-blue-600 px-3 py-3 text-xs font-extrabold text-white shadow hover:bg-blue-500 transition"
                    >
                      <BookOpen className="h-4 w-4" /> Apply for Admission
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowTracker((s) => !s)}
                      className={
                        'flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-xs font-extrabold transition ' +
                        (showTracker
                          ? 'border-pink-500 bg-pink-500/15 text-pink-600'
                          : dark
                            ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                            : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200')
                      }
                    >
                      <ClipboardCheck className="h-4 w-4" /> Track Application
                    </button>
                  </div>

                  {/* Expandable Track Application Panel */}
                  {showTracker && (
                    <div
                      className={
                        'mt-3 rounded-2xl border p-4 space-y-3 ' +
                        (dark ? 'border-slate-700 bg-slate-800/60' : 'border-slate-200 bg-slate-50')
                      }
                    >
                      {lastSubmittedAdmId && (
                        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs">
                          <p className="font-extrabold text-emerald-500">Application Submitted Successfully!</p>
                          <p className={'mt-0.5 ' + subText}>
                            Application ID: <span className="font-mono font-bold">{lastSubmittedAdmId}</span>. Once
                            approved by Shamar Sir, your Student ID will appear below.
                          </p>
                        </div>
                      )}

                      <div>
                        <label className="mb-1 block text-xs font-bold">
                          Track by Phone Number, Application ID, or Name
                        </label>
                        <input
                          type="text"
                          placeholder="Enter 10-digit Phone or ADM-..."
                          value={trackQuery}
                          onChange={(e) => {
                            setTrackQuery(e.target.value);
                            if (e.target.value.trim().length >= 6) {
                              rememberTrackedKey(e.target.value);
                            }
                          }}
                          className={inputCls}
                        />
                      </div>

                      {trackQuery.trim() && (
                        <div className="space-y-2.5">
                          {trackedAdmissions.length === 0 ? (
                            <p className={'text-xs ' + subText}>
                              No admission application found matching "{trackQuery}".
                            </p>
                          ) : (
                            trackedAdmissions.map((adm) => (
                              <div
                                key={adm.id}
                                className={
                                  'rounded-xl border p-3 space-y-2 ' +
                                  (dark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white')
                                }
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <h4 className="text-sm font-extrabold">{adm.fullName}</h4>
                                    <p className={'text-[11px] ' + subText}>
                                      {adm.className} • Applied: {adm.appliedDate}
                                    </p>
                                  </div>
                                  <span
                                    className={
                                      'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase ' +
                                      (adm.status === 'approved'
                                        ? 'bg-emerald-500/20 text-emerald-500'
                                        : 'bg-amber-500/20 text-amber-500')
                                    }
                                  >
                                    {adm.status === 'approved' ? (
                                      <>
                                        <CheckCircle className="h-3 w-3" /> Approved
                                      </>
                                    ) : (
                                      <>
                                        <Clock className="h-3 w-3" /> Pending
                                      </>
                                    )}
                                  </span>
                                </div>

                                <p className={'text-[11px] font-mono ' + subText}>App ID: {adm.id}</p>

                                {adm.status === 'approved' && adm.studentId ? (
                                  <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2.5 flex items-center justify-between gap-2">
                                    <div>
                                      <p className="text-[11px] font-bold text-emerald-500">
                                        Student ID: <span className="font-mono">{adm.studentId}</span>
                                      </p>
                                      <p className={'text-[10px] ' + subText}>Ready to log in!</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPortalQuery(adm.studentId);
                                        loginWithQuery(adm.studentId);
                                      }}
                                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500"
                                    >
                                      Login Now
                                    </button>
                                  </div>
                                ) : (
                                  <a
                                    href={
                                      'https://wa.me/' +
                                      waNumber(settings.phone) +
                                      '?text=' +
                                      encodeURIComponent(
                                        'Hello Shamar Sir, please review my admission application for ' +
                                          adm.fullName +
                                          ' (' +
                                          adm.className +
                                          ', App ID: ' +
                                          adm.id +
                                          ').'
                                      )
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-green-600/15 px-3 py-1.5 text-[11px] font-bold text-green-600"
                                  >
                                    <MessageCircle className="h-3.5 w-3.5" /> Notify Sir on WhatsApp
                                  </a>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </section>

                {/* Discreet Footer with Hidden Admin Login Button */}
                <div className="flex items-center justify-between px-2 pt-2">
                  <p className={'text-[11px] opacity-60 ' + subText}>
                    {settings.instituteName} • {settings.academicSession}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPublicView('admin')}
                    aria-label="Admin access"
                    title="Admin Access"
                    className={
                      'rounded-lg p-2 opacity-30 hover:opacity-90 transition ' +
                      (dark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-200')
                    }
                  >
                    <Lock className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Bottom Navigation Bar (Visible ONLY after login: Home, Notes, Portal, Pay Fees) */}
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
