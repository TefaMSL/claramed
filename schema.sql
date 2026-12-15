-- ClaraMed D1 Database Schema (SQLite)

CREATE TABLE IF NOT EXISTS clinics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  plan TEXT DEFAULT 'free',
  currency TEXT DEFAULT 'USD',
  email TEXT,
  phone TEXT,
  address TEXT,
  timezone TEXT DEFAULT 'UTC+2 Cairo',
  consultation_fee INTEGER DEFAULT 150,
  follow_up_fee INTEGER DEFAULT 50
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL,
  specialty TEXT,
  FOREIGN KEY(clinic_id) REFERENCES clinics(id)
);

CREATE TABLE IF NOT EXISTS patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER,
  mrn TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  age INTEGER,
  blood_type TEXT,
  allergies TEXT,
  doctor_id INTEGER,
  FOREIGN KEY(clinic_id) REFERENCES clinics(id),
  FOREIGN KEY(doctor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER,
  patient_id INTEGER,
  doctor_id INTEGER,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  type TEXT,
  status TEXT,
  fee INTEGER,
  FOREIGN KEY(clinic_id) REFERENCES clinics(id),
  FOREIGN KEY(patient_id) REFERENCES patients(id),
  FOREIGN KEY(doctor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER NOT NULL,
  patient_id INTEGER NOT NULL,
  doctor_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  diagnosis TEXT NOT NULL,
  drugs_json TEXT NOT NULL,
  notes TEXT,
  FOREIGN KEY(clinic_id) REFERENCES clinics(id),
  FOREIGN KEY(patient_id) REFERENCES patients(id),
  FOREIGN KEY(doctor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS doctor_schedules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER NOT NULL,
  doctor_id INTEGER NOT NULL UNIQUE,
  work_days TEXT NOT NULL DEFAULT '[0,1,2,3,4,6]',
  start_time TEXT NOT NULL DEFAULT '09:00',
  end_time TEXT NOT NULL DEFAULT '16:00',
  slot_minutes INTEGER NOT NULL DEFAULT 30,
  FOREIGN KEY(clinic_id) REFERENCES clinics(id),
  FOREIGN KEY(doctor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS patient_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER NOT NULL,
  patient_id INTEGER NOT NULL,
  uploaded_by INTEGER,
  category TEXT NOT NULL DEFAULT 'lab',
  title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER DEFAULT 0,
  notes TEXT,
  data_url TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(clinic_id) REFERENCES clinics(id),
  FOREIGN KEY(patient_id) REFERENCES patients(id)
);

CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  amount REAL NOT NULL,
  date TEXT NOT NULL,
  notes TEXT,
  FOREIGN KEY(clinic_id) REFERENCES clinics(id)
);
