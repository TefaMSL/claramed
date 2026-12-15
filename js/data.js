// ═══════════════════════════════════════════════════════════════════
//  ClaraMed — Data Layer
//  Contains: Design Tokens, Seed Data, Config, Helpers, React globals
// ═══════════════════════════════════════════════════════════════════

// ─── DESIGN TOKENS (Theme-Aware CSS Variables) ────────────────────
var C = {
  teal:        "var(--teal)",
  tealMid:     "#0d9488",
  tealLight:   "var(--teal-soft)",
  tealFaint:   "var(--teal-soft)",
  navy:        "#0f172a",
  navyMid:     "#334155",
  accent:      "#d97706",
  accentLight: "rgba(217, 119, 6, 0.12)",
  red:         "#e11d48",
  redLight:    "rgba(225, 29, 72, 0.12)",
  blue:        "#2563eb",
  blueLight:   "rgba(37, 99, 235, 0.12)",
  purple:      "#7c3aed",
  purpleLight: "rgba(124, 58, 237, 0.12)",
  bg:          "var(--bg)",
  card:        "var(--surface)",
  surfaceAlt:  "var(--surface-alt)",
  border:      "var(--border)",
  borderDark:  "var(--border-dark)",
  divider:     "var(--divider)",
  text:        "var(--text)",
  textMid:     "var(--text-mid)",
  textLight:   "var(--text-light)",
  sidebar:     "var(--surface)",
  sidebarHov:  "var(--surface-hover)",
};

// ─── USERS (with passwords) ───────────────────────────────────────
var USERS = [
  { id: 1, name: "Dr. Sara Mahmoud",  email: "sara@claramedclinic.com",   role: "doctor",    avatar: "S", specialty: "Internal Medicine", color: C.teal,   password: "sara123"   },
  { id: 2, name: "Dr. Khaled Farouk", email: "khaled@claramedclinic.com", role: "doctor",    avatar: "K", specialty: "Cardiology",        color: C.blue,   password: "khaled123" },
  { id: 3, name: "Mona Adel",         email: "mona@claramedclinic.com",   role: "reception", avatar: "M", specialty: "Front Desk",         color: C.accent, password: "mona123"   },
  { id: 4, name: "Admin Manager",     email: "admin@claramedclinic.com",  role: "manager",   avatar: "A", specialty: "Management",         color: C.purple, password: "admin123"  },
];

// ─── PATIENTS ────────────────────────────────────────────────────
var PATIENTS = [
  { id: 1, mrn: "MRN-1001", name: "Ahmed Mohamed",   phone: "012-345-6789", age: 34, blood: "A+",  allergies: "Penicillin", doctorId: 1 },
  { id: 2, mrn: "MRN-1002", name: "Sara Hassan",     phone: "011-234-5678", age: 28, blood: "B+",  allergies: "None",       doctorId: 2 },
  { id: 3, mrn: "MRN-1003", name: "Mona Ali",        phone: "010-987-6543", age: 45, blood: "O+",  allergies: "Aspirin",    doctorId: 1 },
  { id: 4, mrn: "MRN-1004", name: "Khaled Farid",    phone: "015-111-2233", age: 52, blood: "AB-", allergies: "None",       doctorId: 2 },
  { id: 5, mrn: "MRN-1005", name: "Nadia Samir",     phone: "012-888-9900", age: 38, blood: "A-",  allergies: "Sulfa",      doctorId: 1 },
  { id: 6, mrn: "MRN-1006", name: "Tarek Ibrahim",   phone: "011-777-4400", age: 60, blood: "O-",  allergies: "None",       doctorId: 2 },
  { id: 7, mrn: "MRN-1007", name: "Hana Youssef",    phone: "010-222-3311", age: 29, blood: "B-",  allergies: "Latex",      doctorId: 1 },
  { id: 8, mrn: "MRN-1008", name: "Omar Sherif",     phone: "015-555-8800", age: 41, blood: "A+",  allergies: "None",       doctorId: 2 },
];

// ─── APPOINTMENTS (auto-generated, 3 months) ──────────────────────
var _now = new Date();

function _genApts() {
  var apts     = [];
  var id       = 1;
  var statuses = ["done","done","done","done","confirmed","waiting","noshow"];
  var types    = ["Follow-up","First Visit","Checkup","Lab Review","Consultation"];
  for (var d = -90; d <= 7; d++) {
    var date = new Date(_now);
    date.setDate(date.getDate() + d);
    if (date.getDay() === 5 || date.getDay() === 6) continue; // skip Fri/Sat
    var count = Math.floor(Math.random() * 4) + 3;
    for (var i = 0; i < count; i++) {
      var hr  = 9 + Math.floor(i * 1.2);
      var min = Math.random() > 0.5 ? "30" : "00";
      var st  = d < 0 ? "done" : d === 0 ? statuses[Math.floor(Math.random()*statuses.length)] : "confirmed";
      apts.push({
        id:        id++,
        date:      date.toISOString().split("T")[0],
        time:      (String(hr).padStart(2,"0")) + ":" + min,
        patientId: PATIENTS[Math.floor(Math.random()*PATIENTS.length)].id,
        doctorId:  [1,2][Math.floor(Math.random()*2)],
        type:      types[Math.floor(Math.random()*types.length)],
        status:    st,
        fee:       [100,150,200,250][Math.floor(Math.random()*4)],
      });
    }
  }
  return apts;
}

var ALL_APTS      = _genApts();
var ALL_EXPENSES  = [];
var TODAY_STR     = _now.toISOString().split("T")[0];
var todayApts     = ALL_APTS.filter(function(a){ return a.date === TODAY_STR; });
var thisMonthPrefix = _now.toISOString().split("T")[0].substring(0, 7);
var thisMonthApts = ALL_APTS.filter(function(a){ return a.date.startsWith(thisMonthPrefix); });

// ─── PRESCRIPTIONS ───────────────────────────────────────────────
var PRESCRIPTIONS = [
  { id: 1, patientId: 1, doctorId: 1, date: "2026-06-29", diagnosis: "Hypertension",
    drugs: [{ name:"Amlodipine", dose:"5mg",      freq:"Once daily",  duration:"30 days" },
            { name:"Enalapril",  dose:"10mg",     freq:"Twice daily", duration:"30 days" }],
    notes: "Reduce salt intake. Follow up in 2 weeks." },
  { id: 2, patientId: 3, doctorId: 1, date: "2026-06-20", diagnosis: "Type 2 Diabetes",
    drugs: [{ name:"Metformin",  dose:"500mg",    freq:"Twice daily", duration:"60 days" }],
    notes: "Monitor blood sugar daily." },
  { id: 3, patientId: 5, doctorId: 1, date: "2026-06-15", diagnosis: "Vitamin D Deficiency",
    drugs: [{ name:"Vitamin D3", dose:"50,000 IU", freq:"Weekly",     duration:"12 weeks" }],
    notes: "Sunlight exposure recommended." },
];

// ─── EXAMINATIONS ────────────────────────────────────────────────
var EXAMINATIONS = [
  { id: 1, patientId: 1, doctorId: 1, date: "2026-06-25", type: "Blood Test", result: "Normal", notes: "Cholesterol slightly elevated." },
  { id: 2, patientId: 3, doctorId: 1, date: "2026-06-18", type: "X-Ray", result: "Clear", notes: "No signs of fracture." },
];

// ─── DOCUMENTS ───────────────────────────────────────────────────
var DOCUMENTS = [
  { id: 1, patientId: 1, date: "2026-06-25", name: "Blood_Test_Results.pdf", size: "2.4 MB" },
  { id: 2, patientId: 3, date: "2026-06-18", name: "Chest_XRay.png", size: "5.1 MB" },
];

// ─── STATUS CONFIG ────────────────────────────────────────────────
var STATUS = {
  done:      { label:"Done",      color:C.teal,      bg:C.tealLight,   icon:"✓" },
  confirmed: { label:"Confirmed", color:C.blue,      bg:C.blueLight,   icon:"◉" },
  waiting:   { label:"Waiting",   color:C.accent,    bg:C.accentLight, icon:"◔" },
  noshow:    { label:"No-show",   color:C.red,       bg:C.redLight,    icon:"✗" },
  available: { label:"Available", color:C.textLight, bg:C.bg,          icon:""  },
};

// ─── NAVIGATION CONFIG ────────────────────────────────────────────
var ROLE_NAV = {
  manager:   ["dashboard","appointments","schedules","patients","expenses","reports","users","subscription","settings"],
  reception: ["appointments","schedules","patients","settings"],
  doctor:    ["my-patients","prescriptions","settings"],
};

var NAV_META = {
  "dashboard":     { icon:"dashboard",   label: function() { return t("dashboard"); }     },
  "appointments":  { icon:"calendar",    label: function() { return t("appointments"); }  },
  "schedules":     { icon:"clock",       label: function() { return t("schedules"); }     },
  "patients":      { icon:"users",       label: function() { return t("patients"); }       },
  "expenses":      { icon:"dollar",      label: function() { return t("expenses"); }      },
  "reports":       { icon:"chart",       label: function() { return t("reports"); }        },
  "users":         { icon:"shield",      label: function() { return t("users"); } },
  "subscription":  { icon:"creditCard",  label: function() { return t("subscription"); }   },
  "my-patients":   { icon:"stethoscope", label: function() { return t("myPatients"); }    },
  "prescriptions": { icon:"pill",        label: function() { return t("prescriptions"); }  },
  "settings":      { icon:"settings",    label: function() { return t("settings"); }       },
};

// ─── HELPERS ─────────────────────────────────────────────────────
function fmt(d)          { return new Date(d).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}); }
function patientById(id) { return PATIENTS.find(function(p){ return p.id === id; }); }
function userById(id)    { return USERS.find(function(u){ return u.id === id; }); }

function getCurrency() {
  var saved = localStorage.getItem('claramed_currency');
  if (saved) return saved;
  return "USD";
}

function setCurrency(curr) {
  localStorage.setItem('claramed_currency', curr);
  window.dispatchEvent(new Event('claramed:prefs'));
}

function getTheme() {
  return localStorage.getItem('claramed_theme') || 'dark';
}

function toggleTheme() {
  var next = getTheme() === 'dark' ? 'light' : 'dark';
  localStorage.setItem('claramed_theme', next);
  document.documentElement.setAttribute('data-theme', next);
  window.dispatchEvent(new Event('claramed:prefs'));
  return next;
}

function formatMoney(amount) {
  // If amount is passed as string (e.g. from toLocaleString), parse it back to number for conversion
  var val = typeof amount === "string" ? parseFloat(amount.replace(/,/g, '')) : amount;
  if (isNaN(val)) val = 0;

  var c = getCurrency();
  var rate = 1;
  if (c === "EUR") rate = 0.92;
  else if (c === "EGP") rate = 48.5; // Example exchange rate for Egyptian Pound
  else if (c === "SAR") rate = 3.75;
  else if (c === "AED") rate = 3.67;

  var converted = Math.round(val * rate);
  var formatted = converted.toLocaleString();

  if (c === "USD") return "$" + formatted;
  if (c === "EUR") return "€" + formatted;
  if (c === "EGP") return formatted + " EGP";
  if (c === "SAR") return formatted + " SAR";
  if (c === "AED") return formatted + " AED";
  return formatted + " " + c;
}

// ─── REACT GLOBALS ───────────────────────────────────────────────
// Shorthand helpers available to all subsequent script files
var h        = React.createElement;
var useState  = React.useState;
var useEffect = React.useEffect;
var useMemo   = React.useMemo;
var Fragment  = React.Fragment;

// ─── API CONNECTIVITY ─────────────────────────────────────────────
var API_BASE = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && window.location.port === '8080'
  ? 'http://localhost:3000/api'
  : '/api';

// Mock database to fallback to if backend server is offline
var MOCK_USERS = [
  { id: 1, name: "Dr. Sara Mahmoud",  email: "sara@claramedclinic.com",   role: "doctor",    avatar: "S", specialty: "Internal Medicine", color: C.teal,   password: "sara123"   },
  { id: 2, name: "Dr. Khaled Farouk", email: "khaled@claramedclinic.com", role: "doctor",    avatar: "K", specialty: "Cardiology",        color: C.blue,   password: "khaled123" },
  { id: 3, name: "Mona Adel",         email: "mona@claramedclinic.com",   role: "reception", avatar: "M", specialty: "Front Desk",         color: C.accent, password: "mona123"   },
  { id: 4, name: "Admin Manager",     email: "admin@claramedclinic.com",  role: "manager",   avatar: "A", specialty: "Management",         color: C.purple, password: "admin123"  },
  // Clinic 1 (Dental)
  { id: 101, name: "Ehab Dental Admin", email: "dental_admin@clara.com", password: "admin123", role: "manager", avatar: "E", specialty: "Management", color: C.purple },
  { id: 102, name: "Dr. Ahmed Dental", email: "dental_doc@clara.com", password: "doctor123", role: "doctor", avatar: "A", specialty: "Dentist", color: C.teal },
  { id: 103, name: "Mariam Dental", email: "dental_rec@clara.com", password: "reception123", role: "reception", avatar: "M", specialty: "Front Desk", color: C.accent },
  // Clinic 2 (Pediatrics)
  { id: 201, name: "Sally Peds Admin", email: "peds_admin@clara.com", password: "admin123", role: "manager", avatar: "S", specialty: "Management", color: C.purple },
  { id: 202, name: "Dr. Yasmin Pediatric", email: "peds_doc@clara.com", password: "doctor123", role: "doctor", avatar: "Y", specialty: "Pediatrician", color: C.teal },
  { id: 203, name: "Fatma Pediatric", email: "peds_rec@clara.com", password: "reception123", role: "reception", avatar: "F", specialty: "Front Desk", color: C.accent },
  // Clinic 3 (Cardiology)
  { id: 301, name: "Ziad Cardio Admin", email: "cardio_admin@clara.com", password: "admin123", role: "manager", avatar: "Z", specialty: "Management", color: C.purple },
  { id: 302, name: "Dr. Kareem Cardiology", email: "cardio_doc@clara.com", password: "doctor123", role: "doctor", avatar: "K", specialty: "Cardiologist", color: C.teal },
  { id: 303, name: "Salma Cardiology", email: "cardio_rec@clara.com", password: "reception123", role: "reception", avatar: "S", specialty: "Front Desk", color: C.accent }
];

function mockApiFetch(endpoint, options) {
  return new Promise(function(resolve, reject) {
    setTimeout(function() {
      var method = (options.method || 'GET').toUpperCase();
      var body = options.body ? JSON.parse(options.body) : null;

      if (endpoint === '/login' && method === 'POST') {
        var email = body.email.toLowerCase().trim();
        var password = body.password;
        var found = MOCK_USERS.find(function(u) { return u.email.toLowerCase().trim() === email && u.password === password; });
        if (found) {
          var userCopy = Object.assign({}, found);
          delete userCopy.password;
          resolve({ token: "mock_token_for_" + found.id, user: userCopy });
        } else {
          reject({ error: "Invalid email or password" });
        }
      } else if (endpoint === '/patients') {
        resolve(PATIENTS.map(function(p) {
          return {
            id: p.id,
            name: p.name,
            mrn: p.mrn,
            phone: p.phone,
            age: p.age,
            blood_type: p.blood,
            allergies: p.allergies,
            doctor_id: p.doctorId
          };
        }));
      } else if (endpoint === '/appointments') {
        resolve(ALL_APTS.map(function(a) {
          return {
            id: a.id,
            date: a.date,
            time: a.time,
            patient_id: a.patientId,
            doctor_id: a.doctorId,
            type: a.type,
            status: a.status,
            fee: a.fee
          };
        }));
      } else if (endpoint === '/users') {
        resolve(MOCK_USERS.map(function(u) {
          return {
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            specialty: u.specialty
          };
        }));
      } else {
        resolve(body || {});
      }
    }, 200);
  });
}

function apiFetch(endpoint, options) {
  options = options || {};
  options.headers = options.headers || {};
  options.headers['Content-Type'] = 'application/json';
  
  var token = localStorage.getItem('claramed_token');
  if (token) {
    options.headers['Authorization'] = 'Bearer ' + token;
  }
  
  return fetch(API_BASE + endpoint, options).then(function(res) {
    if (res.status === 401 || res.status === 403) {
      // Clear session on authentication failure
      localStorage.removeItem('claramed_token');
      localStorage.removeItem('claramed_user');
      window.location.reload();
      throw new Error("Unauthorized");
    }
    if (!res.ok) {
      return res.json().then(function(err) { throw err; });
    }
    return res.json();
  }).catch(function(err) {
    console.warn("Backend server unreachable. Using local mock fallback.", err);
    return mockApiFetch(endpoint, options);
  });
}

// ─── TRANSLATION SYSTEM ──────────────────────────────────────────
var LANG = localStorage.getItem('claramed_lang') || 'en';

var TXT = {
  en: {
    dashboard: "Dashboard",
    appointments: "Appointments",
    schedules: "Doctor Schedules",
    patients: "Patients",
    expenses: "Expenses",
    reports: "Reports",
    users: "Users & Access",
    subscription: "Subscription",
    myPatients: "My Patients",
    prescriptions: "Prescriptions",
    settings: "Settings",
    signOut: "Sign Out",
    welcome: "Welcome back",
    search: "Search",
    mrn: "MRN",
    newPatient: "+ New Patient",
    newAppt: "+ New Appointment",
    save: "Save",
    cancel: "Cancel",
    time: "Time",
    date: "Date",
    status: "Status",
    doctor: "Doctor",
    patient: "Patient",
    type: "Type",
    fee: "Fee",
    name: "Name",
    email: "Email Address",
    phone: "Phone",
    age: "Age",
    blood: "Blood Type",
    allergies: "Allergies",
    specialty: "Specialty",
    role: "Role",
    actions: "Actions",
    noPatients: "No patients found.",
    noAppts: "No appointments today.",
    loading: "Loading data...",
    changeLang: "العربية",
    clinic: "Clinic",
    currency: "Currency",
    saveChanges: "Save Changes",
    manager: "Manager",
    reception: "Receptionist",
    doctorRole: "Doctor",
    totalPatients: "Total Patients",
    apptsToday: "Appointments Today",
    totalRev: "Total Revenue",
    nextPatient: "Next Patient",
    details: "Details",
    edit: "Edit",
    add: "Add",
    password: "Password",
    enterPassword: "Enter your password",
    practiceManagement: "PRACTICE MANAGEMENT",
    demoAccounts: "Demo Accounts (Click to Auto-fill):",
    allPatients: "All Patients",
    patientsCount: "patients",
    searchPlaceholder: "Search name or phone...",
    bookSuccess: "✓ Appointment booked successfully!",
    bookFailed: "Failed to book appointment",
    userAdded: "✓ New user added.",
    userUpdated: "✓ User updated successfully.",
    userFailed: "Failed to save user.",
    rolePermissions: "Role Permissions",
    activeSub: "Active Subscription",
    monthlyLimit: "Monthly limit",
    viewAll: "View All",
    clinicSettings: "Clinic Settings",
    saveSuccess: "✓ Settings saved successfully!",
    saveFailed: "Failed to save settings",
    clinicName: "Clinic Name",
    currencySymbol: "Currency Symbol",
    paymentDetails: "Payment Details",
    doctorPerformance: "Doctor Performance",
    patientSatisfaction: "Patient Satisfaction",
    reviewsCount: "Based on 143 reviews",
    acquisitionSources: "Acquisition Sources",
    revenueJune: "Revenue",
    week: "Week"
  },
  ar: {
    dashboard: "لوحة التحكم",
    appointments: "المواعيد",
    schedules: "جدولة الأطباء",
    patients: "المرضى",
    expenses: "المصروفات",
    reports: "التقارير",
    users: "المستخدمين والصلاحيات",
    subscription: "الاشتراك والفوترة",
    myPatients: "مرضاي",
    prescriptions: "الروشتات",
    settings: "الإعدادات",
    signOut: "تسجيل الخروج",
    welcome: "مرحباً بك مجدداً",
    search: "بحث",
    mrn: "رقم الملف",
    newPatient: "+ مريض جديد",
    newAppt: "+ موعد جديد",
    save: "حفظ",
    cancel: "إلغاء",
    time: "الوقت",
    date: "التاريخ",
    status: "الحالة",
    doctor: "الطبيب",
    patient: "المريض",
    type: "النوع",
    fee: "القيمة",
    name: "الاسم",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    age: "العمر",
    blood: "فصيلة الدم",
    allergies: "الحساسية",
    specialty: "التخصص",
    role: "الدور",
    actions: "الإجراءات",
    noPatients: "لم يتم العثور على مرضى.",
    noAppts: "لا توجد مواعيد اليوم.",
    loading: "جاري تحميل البيانات...",
    changeLang: "English",
    clinic: "العيادة",
    currency: "العملة",
    saveChanges: "حفظ التغييرات",
    manager: "مدير العيادة",
    reception: "موظف استقبال",
    doctorRole: "طبيب",
    totalPatients: "إجمالي المرضى",
    apptsToday: "مواعيد اليوم",
    totalRev: "إجمالي الإيرادات",
    nextPatient: "المريض التالي",
    details: "التفاصيل",
    edit: "تعديل",
    add: "إضافة",
    password: "كلمة المرور",
    enterPassword: "أدخل كلمة المرور",
    practiceManagement: "إدارة العيادة",
    demoAccounts: "حسابات تجريبية (اضغط للتعبئة التلقائية):",
    allPatients: "جميع المرضى",
    patientsCount: "مرضى",
    searchPlaceholder: "ابحث بالاسم أو الهاتف...",
    bookSuccess: "✓ تم حجز الموعد بنجاح!",
    bookFailed: "فشل حجز الموعد",
    userAdded: "✓ تم إضافة المستخدم الجديد بنجاح.",
    userUpdated: "✓ تم تحديث بيانات المستخدم بنجاح.",
    userFailed: "فشل حفظ بيانات المستخدم.",
    rolePermissions: "صلاحيات الأدوار",
    activeSub: "الاشتراك النشط",
    monthlyLimit: "الحد الشهري",
    viewAll: "عرض الكل",
    clinicSettings: "إعدادات العيادة",
    saveSuccess: "✓ تم حفظ الإعدادات بنجاح!",
    saveFailed: "فشل حفظ الإعدادات",
    clinicName: "اسم العيادة",
    currencySymbol: "رمز العملة",
    paymentDetails: "تفاصيل الدفع",
    doctorPerformance: "أداء الأطباء",
    patientSatisfaction: "رضا المرضى",
    reviewsCount: "بناءً على 143 تقييم",
    acquisitionSources: "مصادر جذب المرضى",
    revenueJune: "الإيرادات",
    week: "الأسبوع"
  }
};

function t(key) {
  var lang = localStorage.getItem('claramed_lang') || 'en';
  return (TXT[lang] && TXT[lang][key]) || TXT['en'][key] || key;
}

function setLanguage(lang) {
  localStorage.setItem('claramed_lang', lang);
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  window.location.reload();
}

