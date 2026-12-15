const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, 'claramed.db');
const db = new sqlite3.Database(dbPath);

function initDb() {
  db.serialize(() => {
    // Clinics Table
    db.run(`CREATE TABLE IF NOT EXISTS clinics (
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
    )`);

    // Users (Doctors/Reception/Managers) Table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      clinic_id INTEGER,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      specialty TEXT,
      FOREIGN KEY(clinic_id) REFERENCES clinics(id)
    )`);

    // Patients Table
    db.run(`CREATE TABLE IF NOT EXISTS patients (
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
    )`);

    // Appointments Table
    db.run(`CREATE TABLE IF NOT EXISTS appointments (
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
    )`);

    // Seed mock data if empty
    db.get("SELECT COUNT(*) AS count FROM clinics", (err, row) => {
      if (row && row.count === 0) {
        const clinicsToSeed = [
          { name: 'ClaraMed Dental Center', plan: 'premium', currency: 'EGP', email: 'dental@claramed.com', phone: '012-111-2222', address: '12 Dental St, Cairo', timezone: 'UTC+2 Cairo', consultation_fee: 250, follow_up_fee: 100 },
          { name: 'ClaraMed Pediatric Clinic', plan: 'premium', currency: 'USD', email: 'peds@claramed.com', phone: '011-333-4444', address: '45 Peds Rd, New York', timezone: 'UTC-5 New York', consultation_fee: 150, follow_up_fee: 50 },
          { name: 'ClaraMed Cardiology Clinic', plan: 'premium', currency: 'SAR', email: 'cardio@claramed.com', phone: '015-555-6666', address: '78 Cardio Ave, Riyadh', timezone: 'UTC+3 Riyadh', consultation_fee: 300, follow_up_fee: 150 }
        ];

        clinicsToSeed.forEach((clinic, idx) => {
          db.run(`INSERT INTO clinics (name, plan, currency, email, phone, address, timezone, consultation_fee, follow_up_fee) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, 
            [clinic.name, clinic.plan, clinic.currency, clinic.email, clinic.phone, clinic.address, clinic.timezone, clinic.consultation_fee, clinic.follow_up_fee], function(err) {
            const clinicId = this.lastID;

            // Seed Users for this clinic
            let usersToSeed = [];
            if (clinicId === 1) {
              usersToSeed = [
                { name: "Dr. Ahmed Dental", email: "dental_doc@clara.com", role: "doctor", specialty: "Dentist", password: "doctor123" },
                { name: "Mariam Dental", email: "dental_rec@clara.com", role: "reception", specialty: "Front Desk", password: "reception123" },
                { name: "Ehab Dental Admin", email: "dental_admin@clara.com", role: "manager", specialty: "Management", password: "admin123" }
              ];
            } else if (clinicId === 2) {
              usersToSeed = [
                { name: "Dr. Yasmin Pediatric", email: "peds_doc@clara.com", role: "doctor", specialty: "Pediatrician", password: "doctor123" },
                { name: "Fatma Pediatric", email: "peds_rec@clara.com", role: "reception", specialty: "Front Desk", password: "reception123" },
                { name: "Sally Peds Admin", email: "peds_admin@clara.com", role: "manager", specialty: "Management", password: "admin123" }
              ];
            } else {
              usersToSeed = [
                { name: "Dr. Kareem Cardiology", email: "cardio_doc@clara.com", role: "doctor", specialty: "Cardiologist", password: "doctor123" },
                { name: "Salma Cardiology", email: "cardio_rec@clara.com", role: "reception", specialty: "Front Desk", password: "reception123" },
                { name: "Ziad Cardio Admin", email: "cardio_admin@clara.com", role: "manager", specialty: "Management", password: "admin123" }
              ];
            }

            // Insert Users and retrieve Doctor ID for patient seeding
            let doctorDbId = null;
            let usersCompleted = 0;
            
            usersToSeed.forEach(u => {
              const hash = bcrypt.hashSync(u.password, 10);
              db.run(`INSERT INTO users (clinic_id, name, email, password, role, specialty) VALUES (?, ?, ?, ?, ?, ?)`,
                [clinicId, u.name, u.email, hash, u.role, u.specialty], function(err) {
                  if (u.role === 'doctor') {
                    doctorDbId = this.lastID;
                  }
                  usersCompleted++;
                  
                  if (usersCompleted === usersToSeed.length) {
                    // Seed Patients for this clinic
                    let patientsToSeed = [];
                    if (clinicId === 1) {
                      patientsToSeed = [
                        { mrn: "MRN-1001", name: "Fady Samir", phone: "012-345-6789", age: 34, blood: "A+", allergies: "Penicillin" },
                        { mrn: "MRN-1002", name: "Alyaa Mahmoud", phone: "011-234-5678", age: 28, blood: "B+", allergies: "None" },
                        { mrn: "MRN-1003", name: "Hassan Aly", phone: "010-987-6543", age: 45, blood: "O+", allergies: "Aspirin" }
                      ];
                    } else if (clinicId === 2) {
                      patientsToSeed = [
                        { mrn: "MRN-2001", name: "Youssef Ahmed", phone: "015-111-2233", age: 8, blood: "O+", allergies: "None" },
                        { mrn: "MRN-2002", name: "Laila Amr", phone: "012-888-9900", age: 5, blood: "A-", allergies: "Sulfa" },
                        { mrn: "MRN-2003", name: "Nour Sherif", phone: "011-777-4400", age: 12, blood: "B-" }
                      ];
                    } else {
                      patientsToSeed = [
                        { mrn: "MRN-3001", name: "Mostafa Kamal", phone: "010-222-3311", age: 62, blood: "AB+", allergies: "Latex" },
                        { mrn: "MRN-3002", name: "Hoda Hassan", phone: "015-555-8800", age: 55, blood: "O+", allergies: "None" },
                        { mrn: "MRN-3003", name: "Farida Mahmoud", phone: "012-444-5566", age: 50, blood: "A+", allergies: "None" }
                      ];
                    }

                    patientsToSeed.forEach(p => {
                      db.run(`INSERT INTO patients (clinic_id, mrn, name, phone, age, blood_type, allergies, doctor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                        [clinicId, p.mrn, p.name, p.phone, p.age, p.blood, p.allergies || 'None', doctorDbId], function(err) {
                          const patientDbId = this.lastID;

                           // Seed Appointments scattered from June to December 2026
                           const statuses = ["done", "confirmed", "waiting"];
                           const types = ["Follow-up", "First Visit", "Checkup"];
                           const startDate = new Date(2026, 5, 1); // June 1st, 2026
                           const endDate = new Date(2026, 11, 31); // December 31st, 2026
                           
                           let currentDate = new Date(startDate);
                           while (currentDate <= endDate) {
                             // Skip Fridays and Saturdays (weekend days)
                             if (currentDate.getDay() !== 5 && currentDate.getDay() !== 6) {
                               // 15% probability of having an appointment on any given weekday for this patient
                               if (Math.random() < 0.15) {
                                 const dateStr = currentDate.toISOString().split("T")[0];
                                 
                                 // Today is assumed to be July 1st, 2026
                                 const todayStr = "2026-07-01";
                                 let st = "confirmed";
                                 if (dateStr < todayStr) {
                                   st = "done";
                                 } else if (dateStr === todayStr) {
                                   st = Math.random() > 0.5 ? "done" : "waiting";
                                 }
                                 
                                 const type = types[Math.floor(Math.random() * types.length)];
                                 const fee = clinicId === 1 ? 250 : clinicId === 2 ? 150 : 300;
                                 const hr = 9 + Math.floor(Math.random() * 6); // 9:00 to 14:00
                                 const min = Math.random() > 0.5 ? "30" : "00";
                                 const timeStr = String(hr).padStart(2, "0") + ":" + min;

                                 db.run(`INSERT INTO appointments (clinic_id, patient_id, doctor_id, date, time, type, status, fee) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                                   [clinicId, patientDbId, doctorDbId, dateStr, timeStr, type, st, fee]);
                               }
                             }
                             currentDate.setDate(currentDate.getDate() + 1);
                           }
                         });
                    });
                  }
              });
            });
          });
        });
      }
    });
  });
}

module.exports = { db, initDb };
