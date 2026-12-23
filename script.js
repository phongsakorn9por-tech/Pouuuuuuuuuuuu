/* ==========================================================================
   ตารางเรียนอัจฉริยะ — ระบบหลัก (Vanilla JavaScript)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'smart_timetable_th_data_v2';
  const CHECKS_KEY = 'smart_timetable_th_checks_v1';

  const THAI_DAYS = [
    'อาทิตย์',
    'จันทร์',
    'อังคาร',
    'พุธ',
    'พฤหัสบดี',
    'ศุกร์',
    'เสาร์'
  ];

  const THAI_DAY_SHORT = {
    1: 'จันทร์',
    2: 'อังคาร',
    3: 'พุธ',
    4: 'พฤหัสฯ',
    5: 'ศุกร์'
  };

  const THAI_MONTHS = [
    'มกราคม',
    'กุมภาพันธ์',
    'มีนาคม',
    'เมษายน',
    'พฤษภาคม',
    'มิถุนายน',
    'กรกฎาคม',
    'สิงหาคม',
    'กันยายน',
    'ตุลาคม',
    'พฤศจิกายน',
    'ธันวาคม'
  ];

  const COLOR_PALETTE = [
    '#2563EB', // น้ำเงิน
    '#0284C7', // ฟ้า
    '#0D9488', // เขียวน้ำทะเล
    '#059669', // เขียว
    '#16A34A', // เขียวสด
    '#65A30D', // เขียวอ่อน
    '#D97706', // เหลืองอำพัน
    '#EA580C', // ส้ม
    '#DC2626', // แดง
    '#E11D48', // ชมพูเข้ม
    '#DB2777', // ชมพู
    '#9333EA', // ม่วง
    '#4F46E5', // คราม
    '#475569'  // เทาเข้ม
  ];

  const SLOT_TYPE_LABELS = {
    class: 'คาบเรียน',
    break: 'เวลาพัก',
    activity: 'กิจกรรม'
  };

  // ========================================================================
  // ข้อมูลเริ่มต้น (ตารางเวลาและตารางเรียนทั้ง 5 วัน)
  // ========================================================================

  function createDefaultData() {
    const timeSlots = [
      { id: 'slot-p1', type: 'class', period: 1, label: 'คาบ 1', start: '08:20', end: '09:10' },
      { id: 'slot-b1', type: 'break', period: null, label: 'พักระหว่างชั่วโมง', start: '09:10', end: '09:25' },
      { id: 'slot-p2', type: 'class', period: 2, label: 'คาบ 2', start: '09:25', end: '10:15' },
      { id: 'slot-p3', type: 'class', period: 3, label: 'คาบ 3', start: '10:15', end: '11:05' },
      { id: 'slot-p4', type: 'class', period: 4, label: 'คาบ 4', start: '11:05', end: '11:55' },
      { id: 'slot-lunch', type: 'break', period: null, label: 'พักรับประทานอาหารกลางวัน', start: '11:55', end: '12:45' },
      { id: 'slot-act', type: 'activity', period: null, label: 'กิจกรรมนั่งสมาธิ อบรมจริยธรรม รักการอ่าน', start: '12:45', end: '13:00' },
      { id: 'slot-p5', type: 'class', period: 5, label: 'คาบ 5', start: '13:00', end: '13:50' },
      { id: 'slot-p6', type: 'class', period: 6, label: 'คาบ 6', start: '13:50', end: '14:40' },
      { id: 'slot-p7', type: 'class', period: 7, label: 'คาบ 7', start: '14:40', end: '15:30' }
    ];

    const subjects = [
      {
        id: 'sub-history',
        name: 'ประวัติฯ/หน้าที่ฯ',
        color: '#D97706',
        books: [
          { id: 'bk-hist-1', title: 'หนังสือประวัติศาสตร์/หน้าที่พลเมือง' },
          { id: 'bk-hist-2', title: 'สมุดจดประวัติศาสตร์' }
        ]
      },
      {
        id: 'sub-thai',
        name: 'ภาษาไทย',
        color: '#E11D48',
        books: [
          { id: 'bk-thai-1', title: 'หนังสือเรียนภาษาไทย' },
          { id: 'bk-thai-2', title: 'สมุดภาษาไทย' }
        ]
      },
      {
        id: 'sub-chinese',
        name: 'ภาษาจีน',
        color: '#DC2626',
        books: [
          { id: 'bk-chi-1', title: 'หนังสือเรียนภาษาจีน' },
          { id: 'bk-chi-2', title: 'สมุดคัดภาษาจีน' }
        ]
      },
      {
        id: 'sub-english',
        name: 'ภาษาอังกฤษ',
        color: '#4F46E5',
        books: [
          { id: 'bk-eng-1', title: 'หนังสือเรียนภาษาอังกฤษ' },
          { id: 'bk-eng-2', title: 'สมุดภาษาอังกฤษ' }
        ]
      },
      {
        id: 'sub-eng-comm',
        name: 'อังกฤษเพื่อการสื่อสาร',
        color: '#0284C7',
        books: [
          { id: 'bk-engc-1', title: 'หนังสืออังกฤษเพื่อการสื่อสาร' },
          { id: 'bk-engc-2', title: 'สมุดบันทึกคำศัพท์' }
        ]
      },
      {
        id: 'sub-math',
        name: 'คณิตศาสตร์',
        color: '#2563EB',
        books: [
          { id: 'bk-math-1', title: 'หนังสือเรียนคณิตศาสตร์' },
          { id: 'bk-math-2', title: 'สมุดแบบฝึกหัดคณิตศาสตร์' }
        ]
      },
      {
        id: 'sub-math-adv',
        name: 'คณิตฯ เพิ่มเติม',
        color: '#1D4ED8',
        books: [
          { id: 'bk-matha-1', title: 'หนังสือคณิตศาสตร์เพิ่มเติม' },
          { id: 'bk-matha-2', title: 'สมุดคณิตศาสตร์เพิ่มเติม' }
        ]
      },
      {
        id: 'sub-science',
        name: 'วิทยาศาสตร์',
        color: '#059669',
        books: [
          { id: 'bk-sci-1', title: 'หนังสือเรียนวิทยาศาสตร์' },
          { id: 'bk-sci-2', title: 'สมุดวิทยาศาสตร์' }
        ]
      },
      {
        id: 'sub-chemistry',
        name: 'เคมี',
        color: '#0D9488',
        books: [
          { id: 'bk-chem-1', title: 'หนังสือเรียนเคมี' },
          { id: 'bk-chem-2', title: 'สมุดบันทึกการทดลองเคมี' }
        ]
      },
      {
        id: 'sub-physics',
        name: 'ฟิสิกส์',
        color: '#7C3AED',
        books: [
          { id: 'bk-phy-1', title: 'หนังสือเรียนฟิสิกส์' },
          { id: 'bk-phy-2', title: 'สมุดโจทย์ฟิสิกส์' }
        ]
      },
      {
        id: 'sub-biology',
        name: 'ชีววิทยา',
        color: '#16A34A',
        books: [
          { id: 'bk-bio-1', title: 'หนังสือเรียนชีววิทยา' },
          { id: 'bk-bio-2', title: 'สมุดชีววิทยา' }
        ]
      },
      {
        id: 'sub-career',
        name: 'การงานอาชีพ',
        color: '#EA580C',
        books: [
          { id: 'bk-car-1', title: 'หนังสือการงานอาชีพ' },
          { id: 'bk-car-2', title: 'สมุดบันทึกงาน' }
        ]
      },
      {
        id: 'sub-graphic',
        name: 'โปรแกรมกราฟิก',
        color: '#9333EA',
        books: [
          { id: 'bk-gra-1', title: 'สมุดบันทึกโปรแกรมกราฟิก' },
          { id: 'bk-gra-2', title: 'แฟ้มใบงาน' }
        ]
      },
      {
        id: 'sub-computing',
        name: 'วิทยาการคำนวณ',
        color: '#0891B2',
        books: [
          { id: 'bk-comp-1', title: 'หนังสือวิทยาการคำนวณ' },
          { id: 'bk-comp-2', title: 'สมุดวิทยาการคำนวณ' }
        ]
      },
      {
        id: 'sub-social',
        name: 'สังคมศึกษา',
        color: '#B45309',
        books: [
          { id: 'bk-soc-1', title: 'หนังสือเรียนสังคมศึกษา' },
          { id: 'bk-soc-2', title: 'สมุดสังคมศึกษา' }
        ]
      },
      {
        id: 'sub-pe',
        name: 'พลศึกษา',
        color: '#10B981',
        books: [
          { id: 'bk-pe-1', title: 'ชุดพลศึกษา' }
        ]
      },
      {
        id: 'sub-health',
        name: 'สุขศึกษา',
        color: '#EC4899',
        books: [
          { id: 'bk-hea-1', title: 'หนังสือเรียนสุขศึกษา' },
          { id: 'bk-hea-2', title: 'สมุดสุขศึกษา' }
        ]
      },
      {
        id: 'sub-art',
        name: 'ศิลปะ',
        color: '#DB2777',
        books: [
          { id: 'bk-art-1', title: 'สมุดวาดเขียนและอุปกรณ์ศิลปะ' }
        ]
      },
      {
        id: 'sub-is2',
        name: 'IS 2',
        color: '#475569',
        books: [
          { id: 'bk-is2-1', title: 'สมุดบันทึกโครงงาน IS 2' }
        ]
      },
      {
        id: 'sub-guidance',
        name: 'แนะแนว/ต้านทุจริตฯ',
        color: '#64748B',
        books: [
          { id: 'bk-gui-1', title: 'สมุดแนะแนว/ต้านทุจริต' }
        ]
      },
      {
        id: 'sub-club',
        name: 'กิจกรรมชุมนุม',
        color: '#65A30D',
        books: [
          { id: 'bk-club-1', title: 'สมุดบันทึกกิจกรรมชุมนุม' }
        ]
      }
    ];

    const timetable = {
      // วันจันทร์
      1: {
        'slot-p1': 'sub-history',
        'slot-p2': 'sub-thai',
        'slot-p3': 'sub-chinese',
        'slot-p4': 'sub-english',
        'slot-p5': 'sub-math',
        'slot-p6': 'sub-science',
        'slot-p7': 'sub-eng-comm'
      },
      // วันอังคาร
      2: {
        'slot-p1': 'sub-chemistry',
        'slot-p2': 'sub-physics',
        'slot-p3': 'sub-physics',
        'slot-p4': 'sub-career',
        'slot-p5': 'sub-math',
        'slot-p6': 'sub-graphic',
        'slot-p7': 'sub-graphic'
      },
      // วันพุธ
      3: {
        'slot-p1': 'sub-math-adv',
        'slot-p2': 'sub-social',
        'slot-p3': 'sub-eng-comm',
        'slot-p4': 'sub-thai',
        'slot-p5': 'sub-english',
        'slot-p6': 'sub-pe',
        'slot-p7': 'sub-is2'
      },
      // วันพฤหัสบดี
      4: {
        'slot-p1': 'sub-computing',
        'slot-p2': 'sub-math-adv',
        'slot-p3': 'sub-chemistry',
        'slot-p4': 'sub-chemistry',
        'slot-p5': 'sub-physics',
        'slot-p6': 'sub-biology',
        'slot-p7': 'sub-guidance'
      },
      // วันศุกร์
      5: {
        'slot-p1': 'sub-social',
        'slot-p2': 'sub-art',
        'slot-p3': 'sub-biology',
        'slot-p4': 'sub-biology',
        'slot-p5': 'sub-science',
        'slot-p6': 'sub-health',
        'slot-p7': 'sub-club'
      }
    };

    return { timeSlots, subjects, timetable };
  }

  // ========================================================================
  // การจัดการข้อมูลและ LocalStorage
  // ========================================================================

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultData();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.timeSlots) || !Array.isArray(parsed.subjects) || !parsed.timetable) {
        return createDefaultData();
      }
      return parsed;
    } catch {
      return createDefaultData();
    }
  }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    } catch {
      showToast('ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบพื้นที่จัดเก็บ');
    }
  }

  function loadChecks() {
    try {
      const raw = localStorage.getItem(CHECKS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveChecks() {
    try {
      localStorage.setItem(CHECKS_KEY, JSON.stringify(state.checks));
    } catch {
      showToast('ไม่สามารถบันทึกสถานะการเช็กหนังสือได้');
    }
  }

  // ========================================================================
  // สถานะแอป (Application State)
  // ========================================================================

  const initialNow = new Date();
  const initialDow = initialNow.getDay();
  const defaultWeekday = initialDow >= 1 && initialDow <= 5 ? initialDow : 1;

  const state = {
    data: loadData(),
    checks: loadChecks(),
    currentPage: 'dashboard',
    selectedTimetableDay: defaultWeekday,
    selectedBooksDay: initialDow >= 1 && initialDow <= 5 ? initialDow : 0, // 0 = วันหยุดปัจจุบัน
    selectedSettingsDay: defaultWeekday,
    dataVersion: 1,
    lastDashboardKey: '',
    lastTimetableHighlightKey: '',
    lastDateKey: ''
  };

  // ========================================================================
  // ฟังก์ชันช่วยเหลือด้านเวลาและข้อความ
  // ========================================================================

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(num) {
    return String(Math.floor(Math.max(0, num))).padStart(2, '0');
  }

  function timeToSec(hhmm) {
    const [h, m] = String(hhmm || '00:00').split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 3600 + (Number.isFinite(m) ? m : 0) * 60;
  }

  function formatDateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function formatThaiDate(date) {
    const dayName = THAI_DAYS[date.getDay()];
    const dayNum = date.getDate();
    const monthName = THAI_MONTHS[date.getMonth()];
    const beYear = date.getFullYear() + 543;
    return `วัน${dayName}ที่ ${dayNum} ${monthName} ${beYear}`;
  }

  function formatClock(date) {
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
  }

  function formatCountdown(seconds) {
    const total = Math.max(0, Math.ceil(seconds));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) {
      return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
    }
    return `${pad2(m)}:${pad2(s)}`;
  }

  function formatRemainingThai(seconds) {
    const total = Math.max(0, Math.ceil(seconds));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0 && m > 0) return `เหลืออีก ${h} ชั่วโมง ${m} นาที`;
    if (h > 0) return `เหลืออีก ${h} ชั่วโมง`;
    if (m > 0 && s > 0) return `เหลืออีก ${m} นาที ${s} วินาที`;
    if (m > 0) return `เหลืออีก ${m} นาที`;
    return `เหลืออีก ${s} วินาที`;
  }

  function formatDurationMinutes(startSec, endSec) {
    return Math.round((endSec - startSec) / 60);
  }

  function getDateForWeekday(targetDay, now = new Date()) {
    const todayDow = now.getDay();
    const result = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (targetDay === 0) return result;
    if (todayDow === targetDay) return result;
    let diff = targetDay - todayDow;
    if (diff < 0) diff += 7;
    result.setDate(result.getDate() + diff);
    return result;
  }

  function getNextSchoolDay(now = new Date()) {
    const dow = now.getDay();
    if (dow === 5) return 1; // ศุกร์ -> จันทร์
    if (dow === 6) return 1; // เสาร์ -> จันทร์
    if (dow === 0) return 1; // อาทิตย์ -> จันทร์
    return dow + 1;
  }

  function genId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function getSortedSlots() {
    return state.data.timeSlots
      .map((slot, index) => ({ ...slot, _index: index, _startSec: timeToSec(slot.start), _endSec: timeToSec(slot.end) }))
      .sort((a, b) => a._startSec - b._startSec || a._endSec - b._endSec || a._index - b._index);
  }

  function getSubjectById(id) {
    if (!id) return null;
    return state.data.subjects.find((s) => s.id === id) || null;
  }

  function formatPeriodRange(slots) {
    if (!slots.length) return '';
    const allNumeric = slots.every((s) => Number.isInteger(s.period) && s.period > 0);
    if (allNumeric) {
      if (slots.length === 1) return `คาบ ${slots[0].period}`;
      const isSequential = slots.every((s, idx) => idx === 0 || s.period === slots[idx - 1].period + 1);
      if (isSequential) return `คาบ ${slots[0].period}–${slots[slots.length - 1].period}`;
      return `คาบ ${slots.map((s) => s.period).join(', ')}`;
    }
    if (slots.length === 1) return slots[0].label;
    return `${slots[0].label}–${slots[slots.length - 1].label}`;
  }

  // ========================================================================
  // ระบบรวมคาบเรียนอัตโนมัติ (เฉพาะวิชาชื่อเดียวกันที่อยู่ติดกันและไม่มีพักคั่น)
  // ========================================================================

  function getMergedDayTimeline(day) {
    const sorted = getSortedSlots();
    const dayMap = (state.data.timetable && state.data.timetable[day]) || {};
    const merged = [];

    for (let i = 0; i < sorted.length; i++) {
      const slot = sorted[i];
      if (slot.type === 'class') {
        const subjectId = dayMap[slot.id] || null;
        const subject = getSubjectById(subjectId);
        const subjectName = subject ? subject.name.trim() : '';

        const prev = merged.length > 0 ? merged[merged.length - 1] : null;
        const canMerge =
          prev &&
          prev.type === 'class' &&
          prev.subject &&
          subject &&
          prev.subject.name.trim() === subjectName &&
          subjectName !== '' &&
          prev.endSec === slot._startSec;

        if (canMerge) {
          prev.end = slot.end;
          prev.endSec = slot._endSec;
          prev.slots.push(slot);
          prev.durationMin = formatDurationMinutes(prev.startSec, prev.endSec);
          prev.periodLabel = formatPeriodRange(prev.slots);
          prev.id = `${prev.slots[0].id}__${slot.id}`;
          continue;
        }

        merged.push({
          id: slot.id,
          type: 'class',
          start: slot.start,
          end: slot.end,
          startSec: slot._startSec,
          endSec: slot._endSec,
          durationMin: formatDurationMinutes(slot._startSec, slot._endSec),
          subject,
          slots: [slot],
          periodLabel: formatPeriodRange([slot]),
          label: subject ? subject.name : 'คาบว่าง'
        });
      } else {
        merged.push({
          id: slot.id,
          type: slot.type === 'activity' ? 'activity' : 'break',
          start: slot.start,
          end: slot.end,
          startSec: slot._startSec,
          endSec: slot._endSec,
          durationMin: formatDurationMinutes(slot._startSec, slot._endSec),
          subject: null,
          slots: [slot],
          periodLabel: slot.label,
          label: slot.label
        });
      }
    }

    return merged;
  }

  function analyzeDayStatus(day, now) {
    const isWeekend = day === 0 || day === 6;
    if (isWeekend) {
      return { status: 'weekend', timeline: [], current: null, prevClass: null, nextClass: null, remaining: [] };
    }

    const timeline = getMergedDayTimeline(day);
    const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    const classItems = timeline.filter((item) => item.type === 'class' && item.subject);

    if (timeline.length === 0) {
      return { status: 'empty', timeline, current: null, prevClass: null, nextClass: null, remaining: [] };
    }

    const firstStart = timeline[0].startSec;
    const lastEnd = timeline[timeline.length - 1].endSec;

    let currentIndex = -1;
    for (let i = 0; i < timeline.length; i++) {
      if (nowSec >= timeline[i].startSec && nowSec < timeline[i].endSec) {
        currentIndex = i;
        break;
      }
    }

    if (currentIndex !== -1) {
      const current = timeline[currentIndex];
      const prevClass = [...classItems].reverse().find((c) => c.endSec <= current.startSec) || null;
      const nextClass = classItems.find((c) => c.startSec >= current.endSec) || null;
      const remaining = timeline.slice(currentIndex + 1);
      const status = current.type === 'class' ? 'class' : current.type === 'activity' ? 'activity' : 'break';
      return { status, timeline, current, prevClass, nextClass, remaining, nowSec };
    }

    if (nowSec < firstStart) {
      const nextClass = classItems[0] || null;
      return { status: 'before', timeline, current: null, prevClass: null, nextClass, remaining: timeline, nowSec };
    }

    if (nowSec >= lastEnd) {
      const prevClass = classItems.length > 0 ? classItems[classItems.length - 1] : null;
      return { status: 'after', timeline, current: null, prevClass, nextClass: null, remaining: [], nowSec };
    }

    // กรณีมีช่องว่างระหว่างช่วงเวลาที่ผู้ใช้ปรับเอง
    const prevClass = [...classItems].reverse().find((c) => c.endSec <= nowSec) || null;
    const nextClass = classItems.find((c) => c.startSec > nowSec) || null;
    const remaining = timeline.filter((item) => item.startSec > nowSec);
    return { status: 'gap', timeline, current: null, prevClass, nextClass, remaining, nowSec };
  }

  // ========================================================================
  // รายการหนังสือประจำวันและการคำนวณความคืบหน้า
  // ========================================================================

  function getDayUniqueSubjects(day) {
    if (day < 1 || day > 5) return [];
    const timeline = getMergedDayTimeline(day);
    const map = new Map();

    timeline.forEach((item) => {
      if (item.type !== 'class' || !item.subject) return;
      const id = item.subject.id;
      if (!map.has(id)) {
        map.set(id, {
          subject: item.subject,
          periodLabels: [item.periodLabel],
          start: item.start
        });
      } else {
        map.get(id).periodLabels.push(item.periodLabel);
      }
    });

    return Array.from(map.values());
  }

  function getBookCheckStats(day, dateKey) {
    const daySubjects = getDayUniqueSubjects(day);
    const checkedMap = state.checks[dateKey] || {};
    let total = 0;
    let checked = 0;

    daySubjects.forEach(({ subject }) => {
      const books = subject.books || [];
      books.forEach((book) => {
        total += 1;
        if (checkedMap[`${subject.id}::${book.id}`]) {
          checked += 1;
        }
      });
    });

    const percent = total > 0 ? Math.round((checked / total) * 100) : 0;
    return { total, checked, percent, daySubjects };
  }

  function toggleBookCheck(dateKey, subjectId, bookId) {
    if (!state.checks[dateKey]) state.checks[dateKey] = {};
    const key = `${subjectId}::${bookId}`;
    if (state.checks[dateKey][key]) {
      delete state.checks[dateKey][key];
    } else {
      state.checks[dateKey][key] = true;
    }
    saveChecks();
  }

  // ========================================================================
  // ไอคอน SVG
  // ========================================================================

  const ICONS = {
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"></path></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"></rect><path d="M8 2v4M16 2v4M3 10h18"></path></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"></path></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path></svg>`,
    chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"></path></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"></path></svg>`
  };

  // ========================================================================
  // แสดงผลแถวคาบเรียนและเวลาพัก (ใช้ร่วมกันทั้งหน้าหลักและหน้าตารางเรียน)
  // ========================================================================

  function renderTimelineEntry(item, options = {}) {
    const { status = 'upcoming', clickable = true, day = 1 } = options;

    if (item.type === 'break' || item.type === 'activity') {
      const classes = ['break-row'];
      if (item.type === 'activity') classes.push('is-activity');
      if (status === 'current') classes.push('is-current');
      if (status === 'past') classes.push('is-past');

      const badge = status === 'current'
        ? (item.type === 'activity' ? 'กำลังดำเนิน' : 'กำลังพัก')
        : `${item.durationMin} นาที`;

      return `
        <div class="${classes.join(' ')}">
          <div class="break-time">
            <div>${escapeHtml(item.start)}</div>
            <div style="opacity:.7">${escapeHtml(item.end)}</div>
          </div>
          <span class="break-divider-dot" aria-hidden="true"></span>
          <div class="break-info">
            <span class="break-label">${escapeHtml(item.label)}</span>
            <span class="break-duration">${escapeHtml(badge)}</span>
          </div>
        </div>
      `;
    }

    const color = item.subject ? item.subject.color : '#94A3B8';
    const isMerged = item.slots.length > 1;
    const classes = ['slot-card'];
    if (status === 'current') classes.push('is-current');
    if (status === 'next') classes.push('is-next');
    if (status === 'past') classes.push('is-past');

    let badgeHtml = '';
    if (status === 'current') badgeHtml = `<span class="status-badge is-current">${item.subject ? 'กำลังเรียน' : 'คาบว่าง'}</span>`;
    else if (status === 'next') badgeHtml = `<span class="status-badge is-next">ถัดไป</span>`;
    else if (status === 'past') badgeHtml = `<span class="status-badge is-past">${item.subject ? 'เรียนแล้ว' : 'ผ่านแล้ว'}</span>`;

    const subjectName = item.subject ? item.subject.name : 'คาบว่าง';
    const mergedTag = isMerged ? `<span class="merged-chip">รวม ${item.slots.length} คาบ</span>` : '';
    const dataAttrs = clickable && item.subject
      ? `data-action="open-slot-detail" data-day="${day}" data-slot-id="${escapeHtml(item.id)}"`
      : '';
    const tag = clickable && item.subject ? 'button' : 'div';
    const typeAttr = tag === 'button' ? 'type="button"' : '';

    return `
      <${tag} ${typeAttr} class="${classes.join(' ')}" style="--slot-color:${escapeHtml(color)}" ${dataAttrs}>
        <div class="slot-time-col">
          <span class="slot-time-start">${escapeHtml(item.start)}</span>
          <span class="slot-time-end">${escapeHtml(item.end)}</span>
        </div>
        <div class="slot-stripe" aria-hidden="true"></div>
        <div class="slot-body">
          <div class="slot-top-row">
            <span class="slot-subject">${escapeHtml(subjectName)}</span>
            ${badgeHtml}
          </div>
          <div class="slot-sub-row">
            <span class="period-chip">${escapeHtml(item.periodLabel)}</span>
            ${mergedTag}
            <span>${item.durationMin} นาที</span>
          </div>
        </div>
      </${tag}>
    `;
  }

  // ========================================================================
  // หน้า 1: หน้าหลัก (Dashboard)
  // ========================================================================

  function renderDashboard(now, force = false) {
    const dow = now.getDay();
    const dateKey = formatDateKey(now);
    const info = analyzeDayStatus(dow, now);
    const renderKey = [
      state.dataVersion,
      dateKey,
      info.status,
      info.current ? info.current.id : 'none',
      info.nextClass ? info.nextClass.id : 'none',
      info.remaining.length
    ].join('|');

    if (force || renderKey !== state.lastDashboardKey) {
      state.lastDashboardKey = renderKey;
      renderDashboardStructure(now, info, dateKey);
    }

    updateDashboardLiveNumbers(now, info);
  }

  function renderDashboardStructure(now, info, dateKey) {
    const heroEl = document.getElementById('dashboard-hero');
    const neighborsEl = document.getElementById('dashboard-neighbors');
    const bookShortcutEl = document.getElementById('dashboard-book-shortcut');
    const listTitleEl = document.getElementById('dashboard-list-title');
    const listCountEl = document.getElementById('dashboard-list-count');
    const remainingEl = document.getElementById('dashboard-remaining');

    const dow = now.getDay();

    // 1. การ์ดสถานะปัจจุบัน
    if (info.status === 'weekend') {
      const nextMonFirst = getMergedDayTimeline(1).find((x) => x.type === 'class' && x.subject);
      heroEl.innerHTML = `
        <div class="hero-card is-calm">
          <div class="calm-icon" aria-hidden="true">${ICONS.sun}</div>
          <h2 class="calm-title">วันนี้ไม่มีตารางเรียน</h2>
          <p class="calm-desc">พักผ่อนให้เต็มที่ วันนี้เป็นวัน${THAI_DAYS[dow]}</p>
          ${nextMonFirst ? `<div class="calm-next-pill">วันจันทร์คาบแรก: <strong>${escapeHtml(nextMonFirst.subject.name)}</strong> (${escapeHtml(nextMonFirst.start)})</div>` : ''}
          <div class="calm-actions">
            <button type="button" class="btn btn-primary btn-sm" data-action="go-timetable-day" data-day="1">ดูตารางวันจันทร์</button>
            <button type="button" class="btn btn-soft btn-sm" data-action="go-books-day" data-day="1">เตรียมหนังสือวันจันทร์</button>
          </div>
        </div>
      `;
    } else if (info.status === 'empty') {
      heroEl.innerHTML = `
        <div class="hero-card is-calm">
          <div class="calm-icon" aria-hidden="true">${ICONS.calendar}</div>
          <h2 class="calm-title">ยังไม่มีข้อมูลช่วงเวลาเรียน</h2>
          <p class="calm-desc">เพิ่มช่วงเวลาเรียนได้ที่หน้าตั้งค่า</p>
          <div class="calm-actions">
            <button type="button" class="btn btn-primary btn-sm" data-action="go-page" data-page="settings">ไปที่ตั้งค่า</button>
          </div>
        </div>
      `;
    } else if (info.status === 'class') {
      const c = info.current;
      const isMerged = c.slots.length > 1;
      const isFree = !c.subject;
      const subjectName = isFree ? 'คาบว่าง' : c.subject.name;
      const badgeText = isFree ? 'คาบว่าง' : 'กำลังเรียน';
      const remainLabel = isFree ? 'เวลาที่เหลือก่อนเริ่มคาบถัดไป' : 'เวลาที่เหลือก่อนหมดคาบ';
      const customBg = !isFree
        ? `style="background: linear-gradient(135deg, ${escapeHtml(c.subject.color)} 0%, color-mix(in srgb, ${escapeHtml(c.subject.color)} 78%, #0F172A) 100%); box-shadow: 0 14px 30px -12px color-mix(in srgb, ${escapeHtml(c.subject.color)} 55%, transparent);"`
        : '';

      heroEl.innerHTML = `
        <div class="hero-card ${isFree ? 'is-activity' : ''}" ${customBg}>
          <div class="hero-top">
            <span class="hero-badge"><span class="hero-live-dot" aria-hidden="true"></span>${badgeText}</span>
            <span class="hero-period-pill">${escapeHtml(c.periodLabel)}${isMerged ? ' · รวมคาบ' : ''}</span>
          </div>
          <h2 class="hero-subject">${escapeHtml(subjectName)}</h2>
          <div class="hero-meta-row">
            <span class="hero-meta-item">${ICONS.clock} เริ่ม ${escapeHtml(c.start)} – หมดคาบ ${escapeHtml(c.end)}</span>
            <span class="hero-meta-item">${c.durationMin} นาที</span>
          </div>
          <div class="hero-countdown-box">
            <div>
              <span class="hero-countdown-label">${remainLabel}</span>
              <span class="hero-countdown-sub" id="hero-remaining-thai">—</span>
            </div>
            <div class="hero-countdown-value" id="hero-countdown">--:--</div>
          </div>
          <div class="hero-progress">
            <div class="hero-progress-track">
              <div class="hero-progress-fill" id="hero-progress-fill" style="width:0%"></div>
            </div>
            <div class="hero-progress-meta">
              <span>${escapeHtml(c.start)}</span>
              <span id="hero-progress-pct">0%</span>
              <span>${escapeHtml(c.end)}</span>
            </div>
          </div>
        </div>
      `;
    } else if (info.status === 'break' || info.status === 'activity') {
      const c = info.current;
      const isAct = info.status === 'activity';
      const nextText = info.nextClass
        ? `คาบถัดไป ${escapeHtml(info.nextClass.subject.name)} เริ่ม ${escapeHtml(info.nextClass.start)}`
        : 'ไม่มีคาบเรียนถัดไปวันนี้';
      const badgeLabel = isAct ? 'กิจกรรม' : 'เวลาพัก';
      const titleText = isAct ? c.label : 'เวลาพัก';
      const subLabel = !isAct && c.label !== 'พัก' ? `${c.label} · ` : '';

      heroEl.innerHTML = `
        <div class="hero-card ${isAct ? 'is-activity' : 'is-break'}">
          <div class="hero-top">
            <span class="hero-badge"><span class="hero-live-dot" aria-hidden="true"></span>${escapeHtml(badgeLabel)}</span>
            <span class="hero-period-pill">${escapeHtml(c.start)} – ${escapeHtml(c.end)}</span>
          </div>
          <h2 class="hero-subject">${escapeHtml(titleText)}</h2>
          <div class="hero-meta-row">
            <span class="hero-meta-item">${ICONS.clock} ${subLabel}${nextText}</span>
          </div>
          <div class="hero-countdown-box">
            <div>
              <span class="hero-countdown-label">${isAct ? 'เวลาที่เหลือก่อนเริ่มคาบถัดไป' : 'เวลาที่เหลือก่อนหมดพัก'}</span>
              <span class="hero-countdown-sub" id="hero-remaining-thai">—</span>
            </div>
            <div class="hero-countdown-value" id="hero-countdown">--:--</div>
          </div>
          <div class="hero-progress">
            <div class="hero-progress-track">
              <div class="hero-progress-fill" id="hero-progress-fill" style="width:0%"></div>
            </div>
            <div class="hero-progress-meta">
              <span>${escapeHtml(c.start)}</span>
              <span id="hero-progress-pct">0%</span>
              <span>${escapeHtml(c.end)}</span>
            </div>
          </div>
        </div>
      `;
    } else if (info.status === 'before') {
      const firstSlot = info.timeline[0];
      const firstClass = info.nextClass;
      heroEl.innerHTML = `
        <div class="hero-card is-before">
          <div class="hero-top">
            <span class="hero-badge">ยังไม่ถึงเวลาเรียน</span>
            <span class="hero-period-pill">เริ่ม ${escapeHtml(firstSlot.start)}</span>
          </div>
          <h2 class="hero-subject">${firstClass ? escapeHtml(firstClass.subject.name) : escapeHtml(firstSlot.label)}</h2>
          <div class="hero-meta-row">
            <span class="hero-meta-item">${ICONS.clock} ${firstClass ? `${escapeHtml(firstClass.periodLabel)} · ${escapeHtml(firstClass.start)}–${escapeHtml(firstClass.end)}` : `${escapeHtml(firstSlot.start)}–${escapeHtml(firstSlot.end)}`}</span>
          </div>
          <div class="hero-countdown-box">
            <div>
              <span class="hero-countdown-label">นับถอยหลังก่อนเริ่มคาบแรก</span>
              <span class="hero-countdown-sub" id="hero-remaining-thai">—</span>
            </div>
            <div class="hero-countdown-value" id="hero-countdown">--:--</div>
          </div>
        </div>
      `;
    } else if (info.status === 'gap') {
      const next = info.nextClass;
      heroEl.innerHTML = `
        <div class="hero-card is-break">
          <div class="hero-top">
            <span class="hero-badge">เวลาพัก</span>
            <span class="hero-period-pill">เวลาว่างระหว่างคาบ</span>
          </div>
          <h2 class="hero-subject">เวลาพัก</h2>
          <div class="hero-meta-row">
            <span class="hero-meta-item">${ICONS.clock} ${next ? `คาบถัดไป ${escapeHtml(next.subject.name)} เริ่ม ${escapeHtml(next.start)}` : 'ไม่มีคาบถัดไป'}</span>
          </div>
          ${next ? `
          <div class="hero-countdown-box">
            <div>
              <span class="hero-countdown-label">เวลาที่เหลือก่อนเริ่มคาบถัดไป</span>
              <span class="hero-countdown-sub" id="hero-remaining-thai">—</span>
            </div>
            <div class="hero-countdown-value" id="hero-countdown">--:--</div>
          </div>` : ''}
        </div>
      `;
    } else {
      // หมดเวลาเรียนแล้ว
      const nextDay = getNextSchoolDay(now);
      const nextFirst = getMergedDayTimeline(nextDay).find((x) => x.type === 'class' && x.subject);
      const totalClasses = info.timeline.filter((x) => x.type === 'class' && x.subject).length;
      heroEl.innerHTML = `
        <div class="hero-card is-calm">
          <div class="calm-icon" aria-hidden="true">${ICONS.moon}</div>
          <h2 class="calm-title">วันนี้หมดเวลาเรียนแล้ว</h2>
          <p class="calm-desc">เรียนครบทั้งหมด ${totalClasses} รายการแล้ว เก่งมาก!</p>
          ${nextFirst ? `<div class="calm-next-pill">วัน${THAI_DAYS[nextDay]}คาบแรก: <strong>${escapeHtml(nextFirst.subject.name)}</strong> (${escapeHtml(nextFirst.start)})</div>` : ''}
          <div class="calm-actions">
            <button type="button" class="btn btn-primary btn-sm" data-action="go-books-day" data-day="${nextDay}">เตรียมหนังสือวัน${THAI_DAYS[nextDay]}</button>
            <button type="button" class="btn btn-soft btn-sm" data-action="go-timetable-day" data-day="${nextDay}">ดูตารางวัน${THAI_DAYS[nextDay]}</button>
          </div>
        </div>
      `;
    }

    // 2. การ์ดวิชาก่อนหน้า / วิชาถัดไป
    if (info.status === 'weekend') {
      neighborsEl.innerHTML = '';
    } else {
      const prev = info.prevClass;
      const next = info.nextClass;
      neighborsEl.innerHTML = `
        <div class="neighbor-card">
          <div class="neighbor-label">
            <span class="neighbor-dot" ${prev ? `style="background:${escapeHtml(prev.subject.color)}"` : ''}></span>
            วิชาก่อนหน้า
          </div>
          <div class="neighbor-subject ${prev ? '' : 'is-empty'}">
            ${prev ? escapeHtml(prev.subject.name) : 'ไม่มี'}
          </div>
          <div class="neighbor-time">
            ${prev ? `${escapeHtml(prev.periodLabel)} · ${escapeHtml(prev.start)}–${escapeHtml(prev.end)}` : '—'}
          </div>
        </div>
        <div class="neighbor-card">
          <div class="neighbor-label">
            <span class="neighbor-dot" ${next ? `style="background:${escapeHtml(next.subject.color)}"` : ''}></span>
            วิชาถัดไป
          </div>
          <div class="neighbor-subject ${next ? '' : 'is-empty'}">
            ${next ? escapeHtml(next.subject.name) : 'หมดคาบแล้ว'}
          </div>
          <div class="neighbor-time">
            ${next ? `${escapeHtml(next.periodLabel)} · ${escapeHtml(next.start)}–${escapeHtml(next.end)}` : '—'}
          </div>
        </div>
      `;
    }

    // 3. แถบลัดแสดงความคืบหน้าการเตรียมหนังสือ
    if (dow >= 1 && dow <= 5) {
      const stats = getBookCheckStats(dow, dateKey);
      const doneClass = stats.total > 0 && stats.checked === stats.total ? 'is-done' : '';
      bookShortcutEl.innerHTML = `
        <button type="button" class="book-shortcut" data-action="go-books-day" data-day="${dow}">
          <div class="book-shortcut-icon ${doneClass}" aria-hidden="true">
            ${doneClass ? ICONS.check : ICONS.book}
          </div>
          <div class="book-shortcut-body">
            <div class="book-shortcut-title">เตรียมหนังสือวันนี้</div>
            <div class="book-shortcut-sub">เตรียมแล้ว ${stats.checked} จาก ${stats.total} รายการ</div>
            <div class="mini-progress">
              <div class="mini-progress-fill ${doneClass}" style="width:${stats.percent}%"></div>
            </div>
          </div>
          <div class="book-shortcut-pct ${doneClass}">${stats.percent}%</div>
        </button>
      `;
    } else {
      const monDateKey = formatDateKey(getDateForWeekday(1, now));
      const stats = getBookCheckStats(1, monDateKey);
      const doneClass = stats.total > 0 && stats.checked === stats.total ? 'is-done' : '';
      bookShortcutEl.innerHTML = `
        <button type="button" class="book-shortcut" data-action="go-books-day" data-day="1">
          <div class="book-shortcut-icon ${doneClass}" aria-hidden="true">
            ${doneClass ? ICONS.check : ICONS.book}
          </div>
          <div class="book-shortcut-body">
            <div class="book-shortcut-title">เตรียมหนังสือวันจันทร์</div>
            <div class="book-shortcut-sub">เตรียมแล้ว ${stats.checked} จาก ${stats.total} รายการ</div>
            <div class="mini-progress">
              <div class="mini-progress-fill ${doneClass}" style="width:${stats.percent}%"></div>
            </div>
          </div>
          <div class="book-shortcut-pct ${doneClass}">${stats.percent}%</div>
        </button>
      `;
    }

    // 4. ตารางเรียนที่เหลือของวันนี้
    if (info.status === 'weekend') {
      listTitleEl.textContent = 'ตัวอย่างตารางเรียนวันจันทร์';
      const monList = getMergedDayTimeline(1);
      const monClasses = monList.filter((x) => x.type === 'class' && x.subject).length;
      listCountEl.textContent = `${monClasses} รายการ`;
      remainingEl.innerHTML = monList.map((item) => renderTimelineEntry(item, { status: 'upcoming', day: 1 })).join('');
    } else if (info.status === 'before') {
      listTitleEl.textContent = 'ตารางเรียนวันนี้';
      const clsCount = info.remaining.filter((x) => x.type === 'class' && x.subject).length;
      listCountEl.textContent = `${clsCount} รายการ`;
      remainingEl.innerHTML = info.remaining.map((item, idx) =>
        renderTimelineEntry(item, { status: info.nextClass && item.id === info.nextClass.id ? 'next' : 'upcoming', day: dow })
      ).join('');
    } else if (info.status === 'after') {
      listTitleEl.textContent = 'ตารางเรียนที่เหลือของวันนี้';
      listCountEl.textContent = '0 รายการ';
      remainingEl.innerHTML = `
        <div class="empty-card">
          <div class="empty-card-icon" aria-hidden="true">${ICONS.check}</div>
          <div class="empty-card-title">เรียนครบทุกคาบของวันนี้แล้ว</div>
          <div class="empty-card-desc">กดดูตารางเรียนทั้งสัปดาห์หรือเช็กหนังสือสำหรับวันถัดไปได้เลย</div>
          <button type="button" class="btn btn-soft btn-sm" data-action="go-timetable-day" data-day="${dow}">ดูตารางวันนี้ย้อนหลัง</button>
        </div>
      `;
    } else if (info.remaining.length === 0) {
      listTitleEl.textContent = 'ตารางเรียนที่เหลือของวันนี้';
      listCountEl.textContent = 'คาบสุดท้าย';
      remainingEl.innerHTML = `
        <div class="empty-card">
          <div class="empty-card-icon" aria-hidden="true">${ICONS.clock}</div>
          <div class="empty-card-title">นี่คือช่วงสุดท้ายของวันนี้แล้ว</div>
          <div class="empty-card-desc">หลังหมดเวลานี้จะสิ้นสุดตารางเรียนของวันนี้</div>
        </div>
      `;
    } else {
      listTitleEl.textContent = 'ตารางเรียนที่เหลือของวันนี้';
      const clsCount = info.remaining.filter((x) => x.type === 'class' && x.subject).length;
      listCountEl.textContent = clsCount > 0 ? `เหลือ ${clsCount} วิชา` : '';
      remainingEl.innerHTML = info.remaining.map((item) =>
        renderTimelineEntry(item, {
          status: info.nextClass && item.id === info.nextClass.id ? 'next' : 'upcoming',
          day: dow
        })
      ).join('');
    }
  }

  function updateDashboardLiveNumbers(now, info) {
    const countdownEl = document.getElementById('hero-countdown');
    const remainThaiEl = document.getElementById('hero-remaining-thai');
    const progressFillEl = document.getElementById('hero-progress-fill');
    const progressPctEl = document.getElementById('hero-progress-pct');

    const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

    if (info.current && (info.status === 'class' || info.status === 'break' || info.status === 'activity')) {
      const totalDur = Math.max(1, info.current.endSec - info.current.startSec);
      const elapsed = Math.min(totalDur, Math.max(0, nowSec - info.current.startSec));
      const remaining = Math.max(0, info.current.endSec - nowSec);
      const pct = Math.min(100, Math.max(0, (elapsed / totalDur) * 100));

      if (countdownEl) countdownEl.textContent = formatCountdown(remaining);
      if (remainThaiEl) remainThaiEl.textContent = formatRemainingThai(remaining);
      if (progressFillEl) progressFillEl.style.width = `${pct.toFixed(1)}%`;
      if (progressPctEl) progressPctEl.textContent = `${Math.floor(pct)}%`;
    } else if (info.status === 'before' && info.timeline.length > 0) {
      const remaining = Math.max(0, info.timeline[0].startSec - nowSec);
      if (countdownEl) countdownEl.textContent = formatCountdown(remaining);
      if (remainThaiEl) remainThaiEl.textContent = formatRemainingThai(remaining);
    } else if (info.status === 'gap' && info.nextClass) {
      const remaining = Math.max(0, info.nextClass.startSec - nowSec);
      if (countdownEl) countdownEl.textContent = formatCountdown(remaining);
      if (remainThaiEl) remainThaiEl.textContent = formatRemainingThai(remaining);
    }
  }

  // ========================================================================
  // หน้า 2: ตารางเรียน (5 วัน)
  // ========================================================================

  function renderDayTabs(containerId, selectedDay, actionName, now = new Date()) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const todayDow = now.getDay();

    container.innerHTML = [1, 2, 3, 4, 5].map((day) => {
      const isActive = selectedDay === day;
      const isToday = todayDow === day;
      return `
        <button type="button" class="day-tab ${isActive ? 'active' : ''}" role="tab" aria-selected="${isActive}" data-action="${actionName}" data-day="${day}">
          <span>${THAI_DAY_SHORT[day]}</span>
          ${isToday ? '<span class="day-tab-dot" aria-label="วันนี้"></span>' : ''}
        </button>
      `;
    }).join('');
  }

  function renderTimetable(now = new Date(), force = false) {
    renderDayTabs('timetable-day-tabs', state.selectedTimetableDay, 'select-timetable-day', now);

    const day = state.selectedTimetableDay;
    const todayDow = now.getDay();
    const isToday = day === todayDow;
    const info = isToday ? analyzeDayStatus(day, now) : null;
    const timeline = info ? info.timeline : getMergedDayTimeline(day);

    const highlightKey = [
      state.dataVersion,
      day,
      isToday ? 1 : 0,
      info && info.current ? info.current.id : '',
      info && info.nextClass ? info.nextClass.id : '',
      info ? info.status : ''
    ].join('|');

    if (!force && highlightKey === state.lastTimetableHighlightKey) return;
    state.lastTimetableHighlightKey = highlightKey;

    const classEntries = timeline.filter((x) => x.type === 'class' && x.subject);
    const mergedCount = classEntries.filter((x) => x.slots.length > 1).length;
    const summaryEl = document.getElementById('timetable-summary');
    summaryEl.innerHTML = `
      <span>วัน<strong>${THAI_DAYS[day]}</strong>${isToday ? ' (วันนี้)' : ''}</span>
      <span>${classEntries.length} รายการ${mergedCount > 0 ? ` · รวม ${mergedCount} คาบคู่` : ''}</span>
    `;

    const listEl = document.getElementById('timetable-list');
    if (timeline.length === 0) {
      listEl.innerHTML = `
        <div class="empty-card">
          <div class="empty-card-icon" aria-hidden="true">${ICONS.calendar}</div>
          <div class="empty-card-title">ยังไม่มีช่วงเวลาเรียน</div>
          <div class="empty-card-desc">เพิ่มช่วงเวลาเรียนและรายวิชาได้ที่หน้าตั้งค่า</div>
        </div>
      `;
      return;
    }

    const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    listEl.innerHTML = timeline.map((item) => {
      let status = 'upcoming';
      if (isToday && info) {
        if (info.current && info.current.id === item.id) status = 'current';
        else if (info.nextClass && info.nextClass.id === item.id) status = 'next';
        else if (item.endSec <= nowSec) status = 'past';
      }
      return renderTimelineEntry(item, { status, day, clickable: true });
    }).join('');
  }

  // ========================================================================
  // หน้า 3: เตรียมหนังสือ
  // ========================================================================

  function renderBooksPage(now = new Date()) {
    const todayDow = now.getDay();
    const isWeekendToday = todayDow === 0 || todayDow === 6;
    const activeDay = state.selectedBooksDay;

    renderDayTabs('books-day-tabs', activeDay, 'select-books-day', now);

    const progressEl = document.getElementById('books-progress-card');
    const listEl = document.getElementById('books-list');

    if (activeDay === 0 && isWeekendToday) {
      progressEl.innerHTML = '';
      listEl.innerHTML = `
        <div class="empty-card">
          <div class="empty-card-icon" aria-hidden="true">${ICONS.sun}</div>
          <div class="empty-card-title">วันนี้ไม่มีตารางเรียน</div>
          <div class="empty-card-desc">วันนี้เป็นวัน${THAI_DAYS[todayDow]} คุณสามารถเลือกดูและเช็กหนังสือล่วงหน้าสำหรับวันจันทร์–ศุกร์ได้</div>
          <button type="button" class="btn btn-primary btn-sm" data-action="select-books-day" data-day="1">เตรียมหนังสือวันจันทร์</button>
        </div>
      `;
      return;
    }

    const effectiveDay = activeDay >= 1 && activeDay <= 5 ? activeDay : 1;
    const targetDate = getDateForWeekday(effectiveDay, now);
    const dateKey = formatDateKey(targetDate);
    const { total, checked, percent, daySubjects } = getBookCheckStats(effectiveDay, dateKey);
    const isAllDone = total > 0 && checked === total;
    const isToday = effectiveDay === todayDow;
    const checkedMap = state.checks[dateKey] || {};

    progressEl.innerHTML = `
      <div class="progress-summary-card">
        <div class="progress-summary-top">
          <div>
            <div class="progress-summary-title">${isToday ? 'ความคืบหน้าวันนี้' : `เตรียมหนังสือวัน${THAI_DAYS[effectiveDay]}`}</div>
            <div class="progress-summary-count">เตรียมแล้ว ${checked} / ${total} รายการ</div>
          </div>
          <div class="progress-summary-pct ${isAllDone ? 'is-done' : ''}">${percent}%</div>
        </div>
        <div class="progress-track">
          <div class="progress-fill ${isAllDone ? 'is-done' : ''}" style="width:${percent}%"></div>
        </div>
        <div class="progress-summary-footer">
          <span>${isAllDone ? 'เตรียมหนังสือครบเรียบร้อยแล้ว' : escapeHtml(formatThaiDate(targetDate))}</span>
          ${checked > 0 ? `<button type="button" class="text-link-btn" data-action="clear-day-checks" data-date-key="${escapeHtml(dateKey)}">ล้างการเช็ก</button>` : ''}
        </div>
      </div>
    `;

    if (daySubjects.length === 0) {
      listEl.innerHTML = `
        <div class="empty-card">
          <div class="empty-card-icon" aria-hidden="true">${ICONS.book}</div>
          <div class="empty-card-title">ยังไม่มีรายวิชาในวันนี้</div>
          <div class="empty-card-desc">เพิ่มวิชาในตารางเรียนได้ที่หน้าตั้งค่า</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = daySubjects.map(({ subject, periodLabels }) => {
      const books = subject.books || [];
      const doneInSub = books.filter((b) => checkedMap[`${subject.id}::${b.id}`]).length;
      const allSubDone = books.length > 0 && doneInSub === books.length;

      const booksHtml = books.length > 0
        ? books.map((book) => {
            const isChecked = Boolean(checkedMap[`${subject.id}::${book.id}`]);
            return `
              <div class="book-item ${isChecked ? 'is-checked' : ''}" role="checkbox" tabindex="0" aria-checked="${isChecked}"
                   data-action="toggle-book" data-date-key="${escapeHtml(dateKey)}" data-subject-id="${escapeHtml(subject.id)}" data-book-id="${escapeHtml(book.id)}">
                <span class="book-checkbox" aria-hidden="true">${ICONS.check}</span>
                <span class="book-item-title">${escapeHtml(book.title)}</span>
              </div>
            `;
          }).join('')
        : `<div class="book-empty-note">ยังไม่ได้เพิ่มชื่อหนังสือสำหรับวิชานี้</div>`;

      return `
        <article class="book-subject-card ${allSubDone ? 'is-all-checked' : ''}">
          <div class="book-subject-head">
            <div class="book-subject-title-wrap">
              <span class="subject-color-dot" style="background:${escapeHtml(subject.color)}"></span>
              <div>
                <h3 class="book-subject-name">${escapeHtml(subject.name)}</h3>
                <div class="book-subject-meta">${escapeHtml(periodLabels.join(', '))} · ${doneInSub}/${books.length} รายการ</div>
              </div>
            </div>
            <button type="button" class="icon-btn" aria-label="แก้ไขหนังสือวิชา${escapeHtml(subject.name)}" data-action="edit-subject-books" data-subject-id="${escapeHtml(subject.id)}">
              ${ICONS.edit}
            </button>
          </div>
          <div class="book-items">${booksHtml}</div>
          <div class="book-subject-footer">
            <button type="button" class="book-inline-action" data-action="quick-add-book" data-subject-id="${escapeHtml(subject.id)}">
              ＋ เพิ่มหนังสือ
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  // ========================================================================
  // หน้า 4: ตั้งค่า
  // ========================================================================

  function renderSettingsPage(now = new Date()) {
    // 1. รายการวิชา
    const subjectsListEl = document.getElementById('settings-subjects-list');
    if (state.data.subjects.length === 0) {
      subjectsListEl.innerHTML = `<div class="settings-list-row"><span class="settings-row-sub">ยังไม่มีรายวิชา กรุณากดปุ่มเพิ่มวิชา</span></div>`;
    } else {
      subjectsListEl.innerHTML = state.data.subjects.map((sub) => `
        <div class="settings-list-row">
          <span class="subject-color-dot" style="background:${escapeHtml(sub.color)}"></span>
          <div class="settings-row-main">
            <div class="settings-row-title">${escapeHtml(sub.name)}</div>
            <div class="settings-row-sub">หนังสือ ${(sub.books || []).length} รายการ</div>
          </div>
          <div class="settings-row-actions">
            <button type="button" class="icon-btn" aria-label="แก้ไขวิชา${escapeHtml(sub.name)}" data-action="edit-subject" data-subject-id="${escapeHtml(sub.id)}">${ICONS.edit}</button>
            <button type="button" class="icon-btn is-danger" aria-label="ลบวิชา${escapeHtml(sub.name)}" data-action="delete-subject" data-subject-id="${escapeHtml(sub.id)}">${ICONS.trash}</button>
          </div>
        </div>
      `).join('');
    }

    // 2. จัดตารางเรียนรายวัน
    renderDayTabs('settings-day-tabs', state.selectedSettingsDay, 'select-settings-day', now);
    const editorEl = document.getElementById('settings-timetable-editor');
    const classSlots = getSortedSlots().filter((s) => s.type === 'class');
    const dayMap = state.data.timetable[state.selectedSettingsDay] || {};

    if (classSlots.length === 0) {
      editorEl.innerHTML = `<div class="settings-list-row"><span class="settings-row-sub">ยังไม่มีคาบเรียน กรุณาเพิ่มช่วงเวลาประเภทคาบเรียน</span></div>`;
    } else {
      const optionsBase = state.data.subjects.map((sub) => ({ id: sub.id, name: sub.name }));
      editorEl.innerHTML = classSlots.map((slot) => {
        const currentSubId = dayMap[slot.id] || '';
        const optionsHtml = [
          `<option value="">— คาบว่าง —</option>`,
          ...optionsBase.map((opt) =>
            `<option value="${escapeHtml(opt.id)}" ${opt.id === currentSubId ? 'selected' : ''}>${escapeHtml(opt.name)}</option>`
          )
        ].join('');

        return `
          <div class="period-select-row">
            <div class="period-select-label">
              <div class="period-select-name">${escapeHtml(slot.label)}</div>
              <div class="period-select-time">${escapeHtml(slot.start)}–${escapeHtml(slot.end)}</div>
            </div>
            <select class="period-select-input" aria-label="เลือกวิชาสำหรับ${escapeHtml(slot.label)}"
                    data-action="change-timetable-slot" data-day="${state.selectedSettingsDay}" data-slot-id="${escapeHtml(slot.id)}">
              ${optionsHtml}
            </select>
          </div>
        `;
      }).join('');
    }

    // 3. ช่วงเวลาเรียนและเวลาพัก
    const slotsEl = document.getElementById('settings-slots-list');
    const sortedSlots = getSortedSlots();
    if (sortedSlots.length === 0) {
      slotsEl.innerHTML = `<div class="settings-list-row"><span class="settings-row-sub">ยังไม่มีช่วงเวลา</span></div>`;
    } else {
      slotsEl.innerHTML = sortedSlots.map((slot) => {
        const dur = formatDurationMinutes(slot._startSec, slot._endSec);
        return `
          <div class="settings-list-row">
            <div class="settings-row-main">
              <div class="settings-row-title">
                ${escapeHtml(slot.label)}
                <span class="slot-type-pill is-${escapeHtml(slot.type)}">${escapeHtml(SLOT_TYPE_LABELS[slot.type] || 'คาบเรียน')}</span>
              </div>
              <div class="settings-row-sub">${escapeHtml(slot.start)} – ${escapeHtml(slot.end)} (${dur} นาที)</div>
            </div>
            <div class="settings-row-actions">
              <button type="button" class="icon-btn" aria-label="แก้ไขช่วงเวลา${escapeHtml(slot.label)}" data-action="edit-slot" data-slot-id="${escapeHtml(slot.id)}">${ICONS.edit}</button>
              <button type="button" class="icon-btn is-danger" aria-label="ลบช่วงเวลา${escapeHtml(slot.label)}" data-action="delete-slot" data-slot-id="${escapeHtml(slot.id)}">${ICONS.trash}</button>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // ========================================================================
  // Modal / Bottom Sheet Helper
  // ========================================================================

  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitleEl = document.getElementById('modal-title');
  const modalBodyEl = document.getElementById('modal-body');
  const modalFooterEl = document.getElementById('modal-footer');

  function openModal({ title, bodyHtml, footerHtml = '', onOpen }) {
    modalTitleEl.textContent = title;
    modalBodyEl.innerHTML = bodyHtml;
    modalFooterEl.innerHTML = footerHtml;
    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    if (typeof onOpen === 'function') onOpen(modalBodyEl, modalFooterEl);
  }

  function closeModal() {
    modalBackdrop.hidden = true;
    modalBodyEl.innerHTML = '';
    modalFooterEl.innerHTML = '';
    document.body.style.overflow = '';
  }

  // Toast
  function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 2600);
  }

  // ========================================================================
  // หน้าต่างรายละเอียดคาบเรียน (เมื่อแตะการ์ดในหน้าหลักหรือหน้าตารางเรียน)
  // ========================================================================

  function openSlotDetailModal(day, mergedId) {
    const timeline = getMergedDayTimeline(day);
    const item = timeline.find((x) => x.id === mergedId);
    if (!item || !item.subject) return;

    const subject = item.subject;
    const targetDate = getDateForWeekday(day, new Date());
    const dateKey = formatDateKey(targetDate);
    const checkedMap = state.checks[dateKey] || {};
    const books = subject.books || [];

    const booksHtml = books.length > 0
      ? books.map((book) => {
          const isChecked = Boolean(checkedMap[`${subject.id}::${book.id}`]);
          return `
            <div class="book-item ${isChecked ? 'is-checked' : ''}" role="checkbox" tabindex="0" aria-checked="${isChecked}"
                 data-action="toggle-book-modal" data-date-key="${escapeHtml(dateKey)}" data-subject-id="${escapeHtml(subject.id)}" data-book-id="${escapeHtml(book.id)}">
              <span class="book-checkbox" aria-hidden="true">${ICONS.check}</span>
              <span class="book-item-title">${escapeHtml(book.title)}</span>
            </div>
          `;
        }).join('')
      : `<div class="book-empty-note">ยังไม่ได้เพิ่มชื่อหนังสือสำหรับวิชานี้</div>`;

    openModal({
      title: `รายละเอียดวัน${THAI_DAYS[day]}`,
      bodyHtml: `
        <div class="detail-hero" style="--slot-color:${escapeHtml(subject.color)}">
          <span class="detail-color-bar"></span>
          <div>
            <div class="detail-subject-name">${escapeHtml(subject.name)}</div>
            <div class="detail-meta">${escapeHtml(item.periodLabel)} · ${escapeHtml(item.start)}–${escapeHtml(item.end)} (${item.durationMin} นาที)</div>
          </div>
        </div>
        <div class="form-group">
          <div class="form-label">หนังสือที่ต้องเตรียม (${escapeHtml(formatThaiDate(targetDate))})</div>
          <div class="book-items">${booksHtml}</div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="detail-edit-btn">แก้ไขวิชาและหนังสือ</button>
        <button type="button" class="btn btn-primary" id="detail-close-btn">เสร็จสิ้น</button>
      `,
      onOpen: (body, footer) => {
        body.querySelectorAll('[data-action="toggle-book-modal"]').forEach((el) => {
          el.addEventListener('click', () => {
            toggleBookCheck(el.dataset.dateKey, el.dataset.subjectId, el.dataset.bookId);
            const checked = Boolean((state.checks[el.dataset.dateKey] || {})[`${el.dataset.subjectId}::${el.dataset.bookId}`]);
            el.classList.toggle('is-checked', checked);
            el.setAttribute('aria-checked', String(checked));
            refreshAllViews(false);
          });
        });
        footer.querySelector('#detail-edit-btn').addEventListener('click', () => {
          openSubjectEditorModal(subject.id);
        });
        footer.querySelector('#detail-close-btn').addEventListener('click', closeModal);
      }
    });
  }

  // ========================================================================
  // หน้าต่างเพิ่ม / แก้ไขรายวิชาและหนังสือ
  // ========================================================================

  function openSubjectEditorModal(subjectId = null, focusBooks = false) {
    const existing = subjectId ? getSubjectById(subjectId) : null;
    const isNew = !existing;
    let selectedColor = existing ? existing.color : COLOR_PALETTE[0];
    let draftBooks = existing ? (existing.books || []).map((b) => ({ ...b })) : [{ id: genId('bk'), title: '' }];

    function renderBookEditorRows(container) {
      if (draftBooks.length === 0) {
        container.innerHTML = `<div class="book-empty-note">ยังไม่มีรายการหนังสือ กดปุ่มด้านล่างเพื่อเพิ่ม</div>`;
        return;
      }
      container.innerHTML = draftBooks.map((book, idx) => `
        <div class="book-editor-row">
          <input type="text" class="form-input" value="${escapeHtml(book.title)}" placeholder="ชื่อหนังสือหรืออุปกรณ์" data-book-idx="${idx}">
          <button type="button" class="icon-btn is-danger" aria-label="ลบหนังสือรายการนี้" data-remove-book-idx="${idx}">${ICONS.trash}</button>
        </div>
      `).join('');

      container.querySelectorAll('[data-book-idx]').forEach((input) => {
        input.addEventListener('input', () => {
          draftBooks[Number(input.dataset.bookIdx)].title = input.value;
        });
      });

      container.querySelectorAll('[data-remove-book-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          draftBooks.splice(Number(btn.dataset.removeBookIdx), 1);
          renderBookEditorRows(container);
        });
      });
    }

    openModal({
      title: isNew ? 'เพิ่มวิชาใหม่' : focusBooks ? `แก้ไขหนังสือ: ${existing.name}` : 'แก้ไขรายวิชา',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label" for="sub-name-input">ชื่อวิชา</label>
          <input type="text" id="sub-name-input" class="form-input" value="${escapeHtml(existing ? existing.name : '')}" placeholder="เช่น คณิตศาสตร์">
        </div>
        <div class="form-group">
          <label class="form-label">สีประจำวิชา</label>
          <div class="color-grid" id="sub-color-grid">
            ${COLOR_PALETTE.map((c) => `
              <button type="button" class="color-swatch ${c.toLowerCase() === selectedColor.toLowerCase() ? 'is-selected' : ''}"
                      style="background:${c}" data-color="${c}" aria-label="เลือกสี ${c}"></button>
            `).join('')}
            <input type="color" id="sub-color-custom" class="color-custom-input" value="${escapeHtml(selectedColor)}" aria-label="เลือกสีเอง">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">หนังสือที่ต้องเตรียม</label>
          <div class="book-editor-list" id="sub-books-editor"></div>
          <button type="button" class="btn btn-soft btn-sm" id="sub-add-book-btn" style="align-self:flex-start;margin-top:4px;">＋ เพิ่มรายการหนังสือ</button>
        </div>
        <div class="form-error" id="sub-form-error" hidden></div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="sub-cancel-btn">ยกเลิก</button>
        <button type="button" class="btn btn-primary" id="sub-save-btn">${isNew ? 'เพิ่มวิชา' : 'บันทึก'}</button>
      `,
      onOpen: (body, footer) => {
        const nameInput = body.querySelector('#sub-name-input');
        const colorGrid = body.querySelector('#sub-color-grid');
        const customColor = body.querySelector('#sub-color-custom');
        const booksEditor = body.querySelector('#sub-books-editor');
        const addBookBtn = body.querySelector('#sub-add-book-btn');
        const errorBox = body.querySelector('#sub-form-error');

        renderBookEditorRows(booksEditor);

        if (focusBooks) {
          const firstBook = booksEditor.querySelector('input');
          if (firstBook) setTimeout(() => firstBook.focus(), 100);
        } else {
          setTimeout(() => nameInput.focus(), 100);
        }

        function updateSwatches(color) {
          selectedColor = color;
          customColor.value = color;
          colorGrid.querySelectorAll('.color-swatch').forEach((sw) => {
            sw.classList.toggle('is-selected', sw.dataset.color.toLowerCase() === color.toLowerCase());
          });
        }

        colorGrid.querySelectorAll('.color-swatch').forEach((sw) => {
          sw.addEventListener('click', () => updateSwatches(sw.dataset.color));
        });

        customColor.addEventListener('input', () => updateSwatches(customColor.value));

        addBookBtn.addEventListener('click', () => {
          draftBooks.push({ id: genId('bk'), title: '' });
          renderBookEditorRows(booksEditor);
          const inputs = booksEditor.querySelectorAll('input');
          if (inputs.length > 0) inputs[inputs.length - 1].focus();
        });

        footer.querySelector('#sub-cancel-btn').addEventListener('click', closeModal);
        footer.querySelector('#sub-save-btn').addEventListener('click', () => {
          const cleanName = nameInput.value.trim();
          if (!cleanName) {
            errorBox.textContent = 'กรุณากรอกชื่อวิชา';
            errorBox.hidden = false;
            nameInput.focus();
            return;
          }

          const cleanBooks = draftBooks
            .map((b) => ({ id: b.id || genId('bk'), title: b.title.trim() }))
            .filter((b) => b.title.length > 0);

          if (isNew) {
            state.data.subjects.push({
              id: genId('sub'),
              name: cleanName,
              color: selectedColor,
              books: cleanBooks
            });
            showToast(`เพิ่มวิชา "${cleanName}" แล้ว`);
          } else {
            existing.name = cleanName;
            existing.color = selectedColor;
            existing.books = cleanBooks;
            showToast(`บันทึกการแก้ไข "${cleanName}" แล้ว`);
          }

          markDataChanged();
          closeModal();
        });
      }
    });
  }

  function openQuickAddBookModal(subjectId) {
    const subject = getSubjectById(subjectId);
    if (!subject) return;

    openModal({
      title: `เพิ่มหนังสือวิชา${subject.name}`,
      bodyHtml: `
        <div class="form-group">
          <label class="form-label" for="quick-book-input">ชื่อหนังสือหรืออุปกรณ์</label>
          <input type="text" id="quick-book-input" class="form-input" placeholder="เช่น แบบฝึกหัดเล่ม 2">
        </div>
        <div class="form-error" id="quick-book-error" hidden></div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="qb-cancel">ยกเลิก</button>
        <button type="button" class="btn btn-primary" id="qb-save">เพิ่มรายการ</button>
      `,
      onOpen: (body, footer) => {
        const input = body.querySelector('#quick-book-input');
        const err = body.querySelector('#quick-book-error');
        setTimeout(() => input.focus(), 100);

        const submit = () => {
          const title = input.value.trim();
          if (!title) {
            err.textContent = 'กรุณากรอกชื่อหนังสือ';
            err.hidden = false;
            return;
          }
          if (!subject.books) subject.books = [];
          subject.books.push({ id: genId('bk'), title });
          markDataChanged();
          closeModal();
          showToast('เพิ่มรายการหนังสือแล้ว');
        };

        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        });

        footer.querySelector('#qb-cancel').addEventListener('click', closeModal);
        footer.querySelector('#qb-save').addEventListener('click', submit);
      }
    });
  }

  function openConfirmModal({ title, message, confirmLabel = 'ยืนยัน', danger = true, onConfirm }) {
    openModal({
      title,
      bodyHtml: `<p class="form-hint" style="font-size:14px;line-height:1.6;">${escapeHtml(message)}</p>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="cf-cancel">ยกเลิก</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="cf-ok">${escapeHtml(confirmLabel)}</button>
      `,
      onOpen: (_, footer) => {
        footer.querySelector('#cf-cancel').addEventListener('click', closeModal);
        footer.querySelector('#cf-ok').addEventListener('click', () => {
          closeModal();
          onConfirm();
        });
      }
    });
  }

  // ========================================================================
  // หน้าต่างเพิ่ม / แก้ไขช่วงเวลาเรียนและเวลาพัก
  // ========================================================================

  function openSlotEditorModal(slotId = null) {
    const existing = slotId ? state.data.timeSlots.find((s) => s.id === slotId) : null;
    const isNew = !existing;
    const defaultType = existing ? existing.type : 'break';
    const nextPeriodNum = state.data.timeSlots
      .filter((s) => s.type === 'class' && Number.isInteger(s.period))
      .reduce((max, s) => Math.max(max, s.period), 0) + 1;

    openModal({
      title: isNew ? 'เพิ่มช่วงเวลาใหม่' : 'แก้ไขช่วงเวลา',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label" for="slot-type-input">ประเภทช่วงเวลา</label>
          <select id="slot-type-input" class="form-select">
            <option value="class" ${defaultType === 'class' ? 'selected' : ''}>คาบเรียน</option>
            <option value="break" ${defaultType === 'break' ? 'selected' : ''}>เวลาพัก</option>
            <option value="activity" ${defaultType === 'activity' ? 'selected' : ''}>กิจกรรม</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="slot-label-input">ชื่อช่วงเวลา</label>
          <input type="text" id="slot-label-input" class="form-input" value="${escapeHtml(existing ? existing.label : '')}" placeholder="เช่น คาบ ${nextPeriodNum} หรือ พักเบรก">
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="slot-start-input">เวลาเริ่ม</label>
            <input type="time" id="slot-start-input" class="form-input" value="${escapeHtml(existing ? existing.start : '15:30')}">
          </div>
          <div class="form-group">
            <label class="form-label" for="slot-end-input">เวลาสิ้นสุด</label>
            <input type="time" id="slot-end-input" class="form-input" value="${escapeHtml(existing ? existing.end : '15:45')}">
          </div>
        </div>
        <div class="form-group" id="slot-period-group" ${defaultType === 'class' ? '' : 'hidden'}>
          <label class="form-label" for="slot-period-input">หมายเลขคาบ (สำหรับแสดงและรวมคาบ)</label>
          <input type="number" min="1" max="20" id="slot-period-input" class="form-input" value="${existing && Number.isInteger(existing.period) ? existing.period : nextPeriodNum}">
        </div>
        <div class="form-error" id="slot-form-error" hidden></div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" id="slot-cancel-btn">ยกเลิก</button>
        <button type="button" class="btn btn-primary" id="slot-save-btn">${isNew ? 'เพิ่มช่วงเวลา' : 'บันทึก'}</button>
      `,
      onOpen: (body, footer) => {
        const typeEl = body.querySelector('#slot-type-input');
        const labelEl = body.querySelector('#slot-label-input');
        const startEl = body.querySelector('#slot-start-input');
        const endEl = body.querySelector('#slot-end-input');
        const periodGroup = body.querySelector('#slot-period-group');
        const periodEl = body.querySelector('#slot-period-input');
        const errorBox = body.querySelector('#slot-form-error');

        typeEl.addEventListener('change', () => {
          periodGroup.hidden = typeEl.value !== 'class';
        });

        footer.querySelector('#slot-cancel-btn').addEventListener('click', closeModal);
        footer.querySelector('#slot-save-btn').addEventListener('click', () => {
          const type = typeEl.value;
          const label = labelEl.value.trim();
          const start = startEl.value;
          const end = endEl.value;
          const periodNum = type === 'class' ? parseInt(periodEl.value, 10) : null;

          if (!label) {
            errorBox.textContent = 'กรุณากรอกชื่อช่วงเวลา';
            errorBox.hidden = false;
            return;
          }
          if (!start || !end) {
            errorBox.textContent = 'กรุณาระบุเวลาเริ่มและเวลาสิ้นสุด';
            errorBox.hidden = false;
            return;
          }
          if (timeToSec(end) <= timeToSec(start)) {
            errorBox.textContent = 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่ม';
            errorBox.hidden = false;
            return;
          }

          const finalPeriod = type === 'class' && Number.isInteger(periodNum) && periodNum > 0 ? periodNum : null;

          if (isNew) {
            state.data.timeSlots.push({
              id: genId('slot'),
              type,
              period: finalPeriod,
              label,
              start,
              end
            });
            showToast(`เพิ่มช่วงเวลา "${label}" แล้ว`);
          } else {
            existing.type = type;
            existing.label = label;
            existing.start = start;
            existing.end = end;
            existing.period = finalPeriod;
            showToast(`บันทึกช่วงเวลา "${label}" แล้ว`);
          }

          markDataChanged();
          closeModal();
        });
      }
    });
  }

  // ========================================================================
  // การเปลี่ยนหน้าและอัปเดตหน้าจอ
  // ========================================================================

  function markDataChanged() {
    state.dataVersion += 1;
    saveData();
    refreshAllViews(true);
  }

  function refreshAllViews(force = false) {
    const now = new Date();
    updateHeader(now);
    if (state.currentPage === 'dashboard' || force) {
      renderDashboard(now, force);
    }
    if (state.currentPage === 'timetable' || force) {
      renderTimetable(now, force);
    }
    if (state.currentPage === 'books' || force) {
      renderBooksPage(now);
    }
    if (state.currentPage === 'settings' || force) {
      renderSettingsPage(now);
    }
  }

  function updateHeader(now) {
    const dateKey = formatDateKey(now);
    if (dateKey !== state.lastDateKey) {
      state.lastDateKey = dateKey;
      document.getElementById('header-date').textContent = formatThaiDate(now);
    }
    document.getElementById('header-clock').textContent = formatClock(now);
  }

  function switchPage(pageName) {
    state.currentPage = pageName;
    document.querySelectorAll('.page').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `page-${pageName}`);
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      const isActive = btn.dataset.page === pageName;
      btn.classList.toggle('active', isActive);
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    const now = new Date();
    if (pageName === 'dashboard') renderDashboard(now, true);
    if (pageName === 'timetable') renderTimetable(now, true);
    if (pageName === 'books') renderBooksPage(now);
    if (pageName === 'settings') renderSettingsPage(now);

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ========================================================================
  // จัดการ Event ทั้งหมดแบบ Delegation
  // ========================================================================

  function bindEvents() {
    // เมนูนำทางด้านล่าง
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchPage(btn.dataset.page));
    });

    // ปุ่มเพิ่มวิชา / เพิ่มช่วงเวลา / คืนค่าเริ่มต้น
    document.getElementById('btn-add-subject').addEventListener('click', () => openSubjectEditorModal(null));
    document.getElementById('btn-add-slot').addEventListener('click', () => openSlotEditorModal(null));
    document.getElementById('btn-reset-default').addEventListener('click', () => {
      openConfirmModal({
        title: 'คืนค่าตารางเรียนเริ่มต้น',
        message: 'ข้อมูลรายวิชา ตารางเรียนทั้ง 5 วัน ช่วงเวลา และรายการหนังสือจะถูกรีเซ็ตกลับเป็นค่าเริ่มต้น คุณต้องการดำเนินการต่อหรือไม่?',
        confirmLabel: 'คืนค่าเริ่มต้น',
        danger: true,
        onConfirm: () => {
          state.data = createDefaultData();
          state.dataVersion += 1;
          saveData();
          refreshAllViews(true);
          showToast('คืนค่าตารางเรียนเริ่มต้นเรียบร้อยแล้ว');
        }
      });
    });

    // ปิด Modal
    document.getElementById('modal-close').addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modalBackdrop.hidden) closeModal();
    });

    // Click delegation ภายในแอป
    document.getElementById('app-main').addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'go-page') {
        switchPage(target.dataset.page);
      } else if (action === 'go-timetable-day') {
        state.selectedTimetableDay = Number(target.dataset.day);
        switchPage('timetable');
      } else if (action === 'go-books-day') {
        state.selectedBooksDay = Number(target.dataset.day);
        switchPage('books');
      } else if (action === 'select-timetable-day') {
        state.selectedTimetableDay = Number(target.dataset.day);
        renderTimetable(new Date(), true);
      } else if (action === 'select-books-day') {
        state.selectedBooksDay = Number(target.dataset.day);
        renderBooksPage(new Date());
      } else if (action === 'select-settings-day') {
        state.selectedSettingsDay = Number(target.dataset.day);
        renderSettingsPage(new Date());
      } else if (action === 'open-slot-detail') {
        openSlotDetailModal(Number(target.dataset.day), target.dataset.slotId);
      } else if (action === 'toggle-book') {
        toggleBookCheck(target.dataset.dateKey, target.dataset.subjectId, target.dataset.bookId);
        renderBooksPage(new Date());
        state.lastDashboardKey = '';
      } else if (action === 'clear-day-checks') {
        const key = target.dataset.dateKey;
        openConfirmModal({
          title: 'ล้างการเช็กหนังสือ',
          message: 'ต้องการยกเลิกการเช็กหนังสือทั้งหมดของวันนี้ใช่หรือไม่?',
          confirmLabel: 'ล้างทั้งหมด',
          danger: true,
          onConfirm: () => {
            delete state.checks[key];
            saveChecks();
            renderBooksPage(new Date());
            state.lastDashboardKey = '';
            showToast('ล้างสถานะการเช็กเรียบร้อยแล้ว');
          }
        });
      } else if (action === 'quick-add-book') {
        openQuickAddBookModal(target.dataset.subjectId);
      } else if (action === 'edit-subject-books') {
        openSubjectEditorModal(target.dataset.subjectId, true);
      } else if (action === 'edit-subject') {
        openSubjectEditorModal(target.dataset.subjectId, false);
      } else if (action === 'delete-subject') {
        const sub = getSubjectById(target.dataset.subjectId);
        if (!sub) return;
        openConfirmModal({
          title: 'ลบรายวิชา',
          message: `ต้องการลบวิชา "${sub.name}" ออกจากระบบและทุกคาบที่ใช้วิชานี้อยู่ใช่หรือไม่?`,
          confirmLabel: 'ลบวิชา',
          danger: true,
          onConfirm: () => {
            state.data.subjects = state.data.subjects.filter((s) => s.id !== sub.id);
            [1, 2, 3, 4, 5].forEach((d) => {
              const map = state.data.timetable[d];
              if (!map) return;
              Object.keys(map).forEach((slotId) => {
                if (map[slotId] === sub.id) delete map[slotId];
              });
            });
            markDataChanged();
            showToast(`ลบวิชา "${sub.name}" แล้ว`);
          }
        });
      } else if (action === 'edit-slot') {
        openSlotEditorModal(target.dataset.slotId);
      } else if (action === 'delete-slot') {
        const slot = state.data.timeSlots.find((s) => s.id === target.dataset.slotId);
        if (!slot) return;
        openConfirmModal({
          title: 'ลบช่วงเวลา',
          message: `ต้องการลบช่วงเวลา "${slot.label}" (${slot.start}–${slot.end}) ใช่หรือไม่?`,
          confirmLabel: 'ลบช่วงเวลา',
          danger: true,
          onConfirm: () => {
            state.data.timeSlots = state.data.timeSlots.filter((s) => s.id !== slot.id);
            [1, 2, 3, 4, 5].forEach((d) => {
              if (state.data.timetable[d]) delete state.data.timetable[d][slot.id];
            });
            markDataChanged();
            showToast(`ลบช่วงเวลา "${slot.label}" แล้ว`);
          }
        });
      }
    });

    // รองรับกด Enter / Space บนรายการเช็กหนังสือ
    document.getElementById('app-main').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const target = e.target.closest('[data-action="toggle-book"]');
      if (!target) return;
      e.preventDefault();
      toggleBookCheck(target.dataset.dateKey, target.dataset.subjectId, target.dataset.bookId);
      renderBooksPage(new Date());
      state.lastDashboardKey = '';
    });

    // เปลี่ยนวิชาในหน้าตั้งค่าตารางเรียน
    document.getElementById('app-main').addEventListener('change', (e) => {
      const target = e.target;
      if (target.dataset.action !== 'change-timetable-slot') return;
      const day = Number(target.dataset.day);
      const slotId = target.dataset.slotId;
      if (!state.data.timetable[day]) state.data.timetable[day] = {};
      if (target.value) {
        state.data.timetable[day][slotId] = target.value;
      } else {
        delete state.data.timetable[day][slotId];
      }
      state.dataVersion += 1;
      saveData();
      state.lastDashboardKey = '';
      state.lastTimetableHighlightKey = '';
      showToast('บันทึกตารางเรียนแล้ว');
    });

    // สถานะออนไลน์/ออฟไลน์
    const updateOnlineStatus = () => {
      const el = document.getElementById('offline-status');
      if (!el) return;
      if (navigator.onLine) {
        el.textContent = 'ออนไลน์ · พร้อมใช้งานออฟไลน์';
      } else {
        el.textContent = 'กำลังใช้งานแบบออฟไลน์';
      }
    };
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();
  }

  // ========================================================================
  // นาฬิกาอัปเดตทุก 1 วินาที และการลงทะเบียน Service Worker
  // ========================================================================

  function startClock() {
    const tick = () => {
      const now = new Date();
      const prevDateKey = state.lastDateKey;
      updateHeader(now);
      const dateChanged = prevDateKey !== '' && prevDateKey !== state.lastDateKey;

      if (dateChanged) {
        const dow = now.getDay();
        if (dow >= 1 && dow <= 5) {
          state.selectedTimetableDay = dow;
          state.selectedBooksDay = dow;
        } else {
          state.selectedBooksDay = 0;
        }
        refreshAllViews(true);
        return;
      }

      if (state.currentPage === 'dashboard') {
        renderDashboard(now, false);
      } else if (state.currentPage === 'timetable') {
        renderTimetable(now, false);
      }
    };

    tick();
    setInterval(tick, 1000);
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    }
  }

  function init() {
    bindEvents();
    refreshAllViews(true);
    startClock();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
