// ClaraMed — Cloudflare Worker API + Static Assets + D1 Database

const encoder = new TextEncoder();

function toHex(buffer) {
  return [...new Uint8Array(buffer)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function base64UrlEncode(input) {
  const bytes = typeof input === "string" ? encoder.encode(input) : new Uint8Array(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function hashPassword(password, saltHex) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    key,
    256
  );
  return `pbkdf2$${toHex(salt)}$${toHex(bits)}`;
}

async function verifyPassword(password, stored) {
  if (!stored) return false;
  if (stored.startsWith("pbkdf2$")) {
    const [, saltHex, hashHex] = stored.split("$");
    const derived = await hashPassword(password, saltHex);
    const derivedHash = derived.split("$")[2];
    if (derivedHash.length !== hashHex.length) return false;
    let diff = 0;
    for (let i = 0; i < hashHex.length; i++) {
      diff |= derivedHash.charCodeAt(i) ^ hashHex.charCodeAt(i);
    }
    return diff === 0;
  }
  return false;
}

async function signJwt(payload, secret) {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const now = Math.floor(Date.now() / 1000);
  const body = base64UrlEncode(JSON.stringify({ ...payload, iat: now, exp: now + 86400 }));
  const data = `${header}.${body}`;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return `${data}.${base64UrlEncode(sig)}`;
}

async function verifyJwt(token, secret) {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const ok = await crypto.subtle.verify("HMAC", key, base64UrlDecode(sig), encoder.encode(`${header}.${body}`));
  if (!ok) return null;
  const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(body)));
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
  return payload;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

async function authenticate(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return { error: json({ error: "Unauthorized" }, 401) };
  const secret = env.JWT_SECRET || "claramed_super_secret_key_123";
  const user = await verifyJwt(token, secret);
  if (!user) return { error: json({ error: "Forbidden" }, 403) };
  return { user };
}

async function ensureSeeded(db) {
  const existing = await db.prepare("SELECT COUNT(*) AS count FROM clinics").first();
  if (existing && existing.count > 0) return;

  const clinics = [
    ["ClaraMed Dental Center", "premium", "EGP", "dental@claramed.com", "012-111-2222", "12 Dental St, Cairo", "UTC+2 Cairo", 250, 100],
    ["ClaraMed Pediatric Clinic", "premium", "USD", "peds@claramed.com", "011-333-4444", "45 Peds Rd, New York", "UTC-5 New York", 150, 50],
    ["ClaraMed Cardiology Clinic", "premium", "SAR", "cardio@claramed.com", "015-555-6666", "78 Cardio Ave, Riyadh", "UTC+3 Riyadh", 300, 150],
  ];

  const [adminHash, docHash, recHash] = await Promise.all([
    hashPassword("admin123"),
    hashPassword("doctor123"),
    hashPassword("reception123"),
  ]);

  const clinicUsers = [
    [
      ["Dr. Ahmed Dental", "dental_doc@clara.com", docHash, "doctor", "Dentist"],
      ["Mariam Dental", "dental_rec@clara.com", recHash, "reception", "Front Desk"],
      ["Ehab Dental Admin", "dental_admin@clara.com", adminHash, "manager", "Management"],
    ],
    [
      ["Dr. Yasmin Pediatric", "peds_doc@clara.com", docHash, "doctor", "Pediatrician"],
      ["Fatma Pediatric", "peds_rec@clara.com", recHash, "reception", "Front Desk"],
      ["Sally Peds Admin", "peds_admin@clara.com", adminHash, "manager", "Management"],
    ],
    [
      ["Dr. Kareem Cardiology", "cardio_doc@clara.com", docHash, "doctor", "Cardiologist"],
      ["Salma Cardiology", "cardio_rec@clara.com", recHash, "reception", "Front Desk"],
      ["Ziad Cardio Admin", "cardio_admin@clara.com", adminHash, "manager", "Management"],
    ],
  ];

  const clinicPatients = [
    [
      ["MRN-1001", "Fady Samir", "012-345-6789", 34, "A+", "Penicillin"],
      ["MRN-1002", "Alyaa Mahmoud", "011-234-5678", 28, "B+", "None"],
      ["MRN-1003", "Hassan Aly", "010-987-6543", 45, "O+", "Aspirin"],
    ],
    [
      ["MRN-2001", "Youssef Ahmed", "015-111-2233", 8, "O+", "None"],
      ["MRN-2002", "Laila Amr", "012-888-9900", 5, "A-", "Sulfa"],
      ["MRN-2003", "Nour Sherif", "011-777-4400", 12, "B-", "None"],
    ],
    [
      ["MRN-3001", "Mostafa Kamal", "010-222-3311", 62, "AB+", "Latex"],
      ["MRN-3002", "Hoda Hassan", "015-555-8800", 55, "O+", "None"],
      ["MRN-3003", "Farida Mahmoud", "012-444-5566", 50, "A+", "None"],
    ],
  ];

  const sampleDates = [
    ["2026-12-10", "09:30", "First Visit", "done"],
    ["2026-12-12", "11:00", "Follow-up", "done"],
    ["2026-12-14", "10:00", "Checkup", "done"],
    ["2026-12-15", "09:00", "Follow-up", "waiting"],
    ["2026-12-15", "11:30", "Checkup", "confirmed"],
    ["2026-12-16", "13:00", "First Visit", "confirmed"],
    ["2026-12-18", "10:30", "Follow-up", "confirmed"],
  ];

  for (let i = 0; i < clinics.length; i++) {
    const cRes = await db
      .prepare(
        "INSERT INTO clinics (name, plan, currency, email, phone, address, timezone, consultation_fee, follow_up_fee) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
      )
      .bind(...clinics[i])
      .run();
    const clinicId = cRes.meta.last_row_id;

    let doctorId = null;
    for (const u of clinicUsers[i]) {
      const uRes = await db
        .prepare("INSERT INTO users (clinic_id, name, email, password, role, specialty) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(clinicId, ...u)
        .run();
      if (u[3] === "doctor") doctorId = uRes.meta.last_row_id;
    }

    const fee = i === 0 ? 250 : i === 1 ? 150 : 300;
    const apptStatements = [];
    for (let pIdx = 0; pIdx < clinicPatients[i].length; pIdx++) {
      const p = clinicPatients[i][pIdx];
      const pRes = await db
        .prepare(
          "INSERT INTO patients (clinic_id, mrn, name, phone, age, blood_type, allergies, doctor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        )
        .bind(clinicId, ...p, doctorId)
        .run();
      const patientId = pRes.meta.last_row_id;

      for (let dIdx = pIdx; dIdx < sampleDates.length; dIdx += 2) {
        const [date, time, type, status] = sampleDates[dIdx];
        apptStatements.push(
          db
            .prepare(
              "INSERT INTO appointments (clinic_id, patient_id, doctor_id, date, time, type, status, fee) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
            )
            .bind(clinicId, patientId, doctorId, date, time, type, status, fee)
        );
      }
    }
    if (apptStatements.length > 0) {
      await db.batch(apptStatements);
    }
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method.toUpperCase();

    if (pathname.startsWith("/api/")) {
      if (method === "OPTIONS") {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }

      try {
        await ensureSeeded(env.DB);

        // Health check
        if (pathname === "/api/health" && method === "GET") {
          const row = await env.DB.prepare("SELECT COUNT(*) AS clinics FROM clinics").first();
          return json({ ok: true, database: "cloudflare-d1", clinics: row?.clinics || 0 });
        }

        // Login
        if (pathname === "/api/login" && method === "POST") {
          const { email, password } = await request.json();
          const user = await env.DB.prepare("SELECT * FROM users WHERE lower(email) = lower(?)")
            .bind((email || "").trim())
            .first();
          if (!user || !(await verifyPassword(password || "", user.password))) {
            return json({ error: "Invalid credentials" }, 401);
          }
          const secret = env.JWT_SECRET || "claramed_super_secret_key_123";
          const token = await signJwt({ id: user.id, role: user.role, clinic_id: user.clinic_id }, secret);
          const { password: _pw, ...safeUser } = user;
          return json({ token, user: safeUser });
        }

        // Register New Clinic (Self-Serve SaaS Sign Up)
        if (pathname === "/api/register" && method === "POST") {
          const { clinicName, name, email, password, currency } = await request.json();
          const cleanEmail = (email || "").trim().toLowerCase();
          if (!clinicName || !name || !cleanEmail || !password || password.length < 6) {
            return json({ error: "Clinic name, full name, email, and password (min 6 chars) are required." }, 400);
          }
          const exists = await env.DB.prepare("SELECT id FROM users WHERE lower(email) = lower(?)").bind(cleanEmail).first();
          if (exists) {
            return json({ error: "An account with this email already exists." }, 409);
          }
          const cRes = await env.DB.prepare(
            "INSERT INTO clinics (name, plan, currency, email, phone, address, timezone, consultation_fee, follow_up_fee) VALUES (?, 'pro', ?, ?, '', '', 'UTC+2 Cairo', 150, 75)"
          )
            .bind(clinicName.trim(), currency || "USD", cleanEmail)
            .run();
          const clinicId = cRes.meta.last_row_id;
          const hash = await hashPassword(password);
          const uRes = await env.DB.prepare(
            "INSERT INTO users (clinic_id, name, email, password, role, specialty) VALUES (?, ?, ?, ?, 'manager', 'Clinic Owner')"
          )
            .bind(clinicId, name.trim(), cleanEmail, hash)
            .run();
          const newUser = await env.DB.prepare("SELECT id, clinic_id, name, email, role, specialty FROM users WHERE id = ?")
            .bind(uRes.meta.last_row_id)
            .first();
          const newClinic = await env.DB.prepare("SELECT * FROM clinics WHERE id = ?").bind(clinicId).first();
          const secret = env.JWT_SECRET || "claramed_super_secret_key_123";
          const token = await signJwt({ id: newUser.id, role: newUser.role, clinic_id: newUser.clinic_id }, secret);
          return json({ token, user: newUser, clinic: newClinic }, 201);
        }

        // All other API routes require JWT authentication
        const authResult = await authenticate(request, env);
        if (authResult.error) return authResult.error;
        const { user } = authResult;

        // Patients
        if (pathname === "/api/patients" && method === "GET") {
          const stmt =
            user.role === "doctor"
              ? env.DB.prepare("SELECT * FROM patients WHERE clinic_id = ? AND doctor_id = ?").bind(user.clinic_id, user.id)
              : env.DB.prepare("SELECT * FROM patients WHERE clinic_id = ?").bind(user.clinic_id);
          const { results } = await stmt.all();
          return json(results);
        }

        if (pathname === "/api/patients" && method === "POST") {
          const { name, phone, age, blood_type, allergies, doctor_id } = await request.json();
          const mrn = "MRN-" + (1000 + Math.floor(Math.random() * 9000));
          const res = await env.DB.prepare(
            "INSERT INTO patients (clinic_id, mrn, name, phone, age, blood_type, allergies, doctor_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
          )
            .bind(user.clinic_id, mrn, name, phone || "", age || null, blood_type || "", allergies || "None", doctor_id || user.id)
            .run();
          const created = await env.DB.prepare("SELECT * FROM patients WHERE id = ?").bind(res.meta.last_row_id).first();
          return json(created);
        }

        // Appointments
        if (pathname === "/api/appointments" && method === "GET") {
          const { results } = await env.DB.prepare("SELECT * FROM appointments WHERE clinic_id = ?")
            .bind(user.clinic_id)
            .all();
          return json(results);
        }

        if (pathname === "/api/appointments" && method === "POST") {
          const { patient_id, doctor_id, date, time, type, fee } = await request.json();
          const res = await env.DB.prepare(
            "INSERT INTO appointments (clinic_id, patient_id, doctor_id, date, time, type, status, fee) VALUES (?, ?, ?, ?, ?, ?, 'confirmed', ?)"
          )
            .bind(user.clinic_id, patient_id, doctor_id, date, time, type || "Checkup", fee || 150)
            .run();
          const created = await env.DB.prepare("SELECT * FROM appointments WHERE id = ?").bind(res.meta.last_row_id).first();
          return json(created);
        }

        const aptMatch = pathname.match(/^\/api\/appointments\/(\d+)$/);
        if (aptMatch && method === "PATCH") {
          const aptId = Number(aptMatch[1]);
          const body = await request.json();
          const fields = [];
          const vals = [];
          if (body.status !== undefined) {
            const allowed = ["confirmed", "waiting", "done", "noshow"];
            if (!allowed.includes(body.status)) return json({ error: "Invalid status" }, 400);
            fields.push("status = ?");
            vals.push(body.status);
          }
          if (body.date !== undefined) { fields.push("date = ?"); vals.push(body.date); }
          if (body.time !== undefined) { fields.push("time = ?"); vals.push(body.time); }
          if (body.doctor_id !== undefined) { fields.push("doctor_id = ?"); vals.push(Number(body.doctor_id)); }
          if (fields.length === 0) return json({ error: "Nothing to update" }, 400);
          vals.push(aptId, user.clinic_id);
          await env.DB.prepare(`UPDATE appointments SET ${fields.join(", ")} WHERE id = ? AND clinic_id = ?`)
            .bind(...vals)
            .run();
          const updated = await env.DB.prepare("SELECT * FROM appointments WHERE id = ? AND clinic_id = ?")
            .bind(aptId, user.clinic_id)
            .first();
          return json(updated);
        }

        // Doctor Schedules (Shifts & Time-Slot Durations)
        if (pathname === "/api/schedules" && method === "GET") {
          const { results } = await env.DB.prepare("SELECT * FROM doctor_schedules WHERE clinic_id = ?")
            .bind(user.clinic_id)
            .all();
          return json(results.map((r) => ({ ...r, work_days: JSON.parse(r.work_days || "[0,1,2,3,4,6]") })));
        }

        const schedMatch = pathname.match(/^\/api\/schedules\/(\d+)$/);
        if (schedMatch && method === "PUT") {
          const docId = Number(schedMatch[1]);
          const { work_days, start_time, end_time, slot_minutes } = await request.json();
          const daysJson = JSON.stringify(Array.isArray(work_days) ? work_days : [0, 1, 2, 3, 4, 6]);
          const slotMin = Math.max(10, Math.min(120, Number(slot_minutes) || 30));
          await env.DB.prepare(
            `INSERT INTO doctor_schedules (clinic_id, doctor_id, work_days, start_time, end_time, slot_minutes)
             VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT(doctor_id) DO UPDATE SET
               work_days = excluded.work_days,
               start_time = excluded.start_time,
               end_time = excluded.end_time,
               slot_minutes = excluded.slot_minutes`
          )
            .bind(user.clinic_id, docId, daysJson, start_time || "09:00", end_time || "16:00", slotMin)
            .run();
          const saved = await env.DB.prepare("SELECT * FROM doctor_schedules WHERE doctor_id = ? AND clinic_id = ?")
            .bind(docId, user.clinic_id)
            .first();
          return json({ ...saved, work_days: JSON.parse(saved.work_days || "[]") });
        }

        if (aptMatch && method === "DELETE") {
          const aptId = Number(aptMatch[1]);
          await env.DB.prepare("DELETE FROM appointments WHERE id = ? AND clinic_id = ?")
            .bind(aptId, user.clinic_id)
            .run();
          return json({ deleted: true, id: aptId });
        }

        // Prescriptions
        if (pathname === "/api/prescriptions" && method === "GET") {
          const patId = url.searchParams.get("patient_id");
          const stmt = patId
            ? env.DB.prepare("SELECT * FROM prescriptions WHERE clinic_id = ? AND patient_id = ? ORDER BY date DESC, id DESC").bind(user.clinic_id, Number(patId))
            : env.DB.prepare("SELECT * FROM prescriptions WHERE clinic_id = ? ORDER BY date DESC, id DESC").bind(user.clinic_id);
          const { results } = await stmt.all();
          return json(results.map((r) => ({ ...r, drugs: JSON.parse(r.drugs_json || "[]") })));
        }

        if (pathname === "/api/prescriptions" && method === "POST") {
          const { patient_id, doctor_id, date, diagnosis, drugs, notes } = await request.json();
          const res = await env.DB.prepare(
            "INSERT INTO prescriptions (clinic_id, patient_id, doctor_id, date, diagnosis, drugs_json, notes) VALUES (?, ?, ?, ?, ?, ?, ?)"
          )
            .bind(
              user.clinic_id,
              Number(patient_id),
              Number(doctor_id || user.id),
              date || new Date().toISOString().slice(0, 10),
              diagnosis || "General Consultation",
              JSON.stringify(Array.isArray(drugs) ? drugs : []),
              notes || ""
            )
            .run();
          const created = await env.DB.prepare("SELECT * FROM prescriptions WHERE id = ?").bind(res.meta.last_row_id).first();
          return json({ ...created, drugs: JSON.parse(created.drugs_json || "[]") });
        }

        // Patient Medical Files (X-Rays, Lab Tests, Prescriptions, Reports)
        if (pathname === "/api/files" && method === "GET") {
          const patId = url.searchParams.get("patient_id");
          const stmt = patId
            ? env.DB.prepare("SELECT * FROM patient_files WHERE clinic_id = ? AND patient_id = ? ORDER BY created_at DESC, id DESC").bind(user.clinic_id, Number(patId))
            : env.DB.prepare("SELECT id, clinic_id, patient_id, uploaded_by, category, title, file_name, mime_type, size_bytes, notes, created_at FROM patient_files WHERE clinic_id = ? ORDER BY created_at DESC, id DESC").bind(user.clinic_id);
          const { results } = await stmt.all();
          return json(results);
        }

        if (pathname === "/api/files" && method === "POST") {
          const { patient_id, category, title, file_name, mime_type, size_bytes, notes, data_url } = await request.json();
          if (!patient_id || !title || !data_url) {
            return json({ error: "Patient, title, and file data are required." }, 400);
          }
          if (String(data_url).length > 2200000) {
            return json({ error: "File is too large (max ~1.5 MB per file)." }, 413);
          }
          const createdAt = new Date().toISOString().slice(0, 10);
          const res = await env.DB.prepare(
            "INSERT INTO patient_files (clinic_id, patient_id, uploaded_by, category, title, file_name, mime_type, size_bytes, notes, data_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
          )
            .bind(
              user.clinic_id,
              Number(patient_id),
              user.id,
              category || "lab",
              title.trim(),
              file_name || "document",
              mime_type || "application/octet-stream",
              Number(size_bytes) || 0,
              notes || "",
              data_url,
              createdAt
            )
            .run();
          const created = await env.DB.prepare("SELECT * FROM patient_files WHERE id = ?").bind(res.meta.last_row_id).first();
          return json(created, 201);
        }

        const fileMatch = pathname.match(/^\/api\/files\/(\d+)$/);
        if (fileMatch && method === "DELETE") {
          const fileId = Number(fileMatch[1]);
          await env.DB.prepare("DELETE FROM patient_files WHERE id = ? AND clinic_id = ?")
            .bind(fileId, user.clinic_id)
            .run();
          return json({ deleted: true, id: fileId });
        }

        // Clinic Expenses (Salaries, Rent, Supplies, Marketing, Operations)
        if (pathname === "/api/expenses" && method === "GET") {
          const { results } = await env.DB.prepare("SELECT * FROM expenses WHERE clinic_id = ? ORDER BY date DESC, id DESC")
            .bind(user.clinic_id)
            .all();
          return json(results);
        }

        if (pathname === "/api/expenses" && method === "POST") {
          const { category, title, amount, date, notes } = await request.json();
          if (!title || !amount) return json({ error: "Title and amount are required." }, 400);
          const res = await env.DB.prepare(
            "INSERT INTO expenses (clinic_id, category, title, amount, date, notes) VALUES (?, ?, ?, ?, ?, ?)"
          )
            .bind(user.clinic_id, category || "operations", title.trim(), Number(amount), date || new Date().toISOString().slice(0, 10), notes || "")
            .run();
          const created = await env.DB.prepare("SELECT * FROM expenses WHERE id = ?").bind(res.meta.last_row_id).first();
          return json(created, 201);
        }

        const expMatch = pathname.match(/^\/api\/expenses\/(\d+)$/);
        if (expMatch && method === "DELETE") {
          const expId = Number(expMatch[1]);
          await env.DB.prepare("DELETE FROM expenses WHERE id = ? AND clinic_id = ?")
            .bind(expId, user.clinic_id)
            .run();
          return json({ deleted: true, id: expId });
        }

        // Users
        if (pathname === "/api/users" && method === "GET") {
          const { results } = await env.DB.prepare(
            "SELECT id, clinic_id, name, email, role, specialty FROM users WHERE clinic_id = ?"
          )
            .bind(user.clinic_id)
            .all();
          return json(results);
        }

        if (pathname === "/api/users" && method === "POST") {
          const { name, email, role, specialty, password } = await request.json();
          const hash = await hashPassword(password || "password123");
          const res = await env.DB.prepare(
            "INSERT INTO users (clinic_id, name, email, password, role, specialty) VALUES (?, ?, ?, ?, ?, ?)"
          )
            .bind(user.clinic_id, name, email, hash, role, specialty || "")
            .run();
          const created = await env.DB.prepare(
            "SELECT id, clinic_id, name, email, role, specialty FROM users WHERE id = ?"
          )
            .bind(res.meta.last_row_id)
            .first();
          return json(created);
        }

        const userMatch = pathname.match(/^\/api\/users\/(\d+)$/);
        if (userMatch && method === "PUT") {
          const targetId = Number(userMatch[1]);
          const { name, email, role, specialty, password } = await request.json();
          if (password) {
            const hash = await hashPassword(password);
            await env.DB.prepare(
              "UPDATE users SET name = ?, email = ?, role = ?, specialty = ?, password = ? WHERE id = ? AND clinic_id = ?"
            )
              .bind(name, email, role, specialty || "", hash, targetId, user.clinic_id)
              .run();
          } else {
            await env.DB.prepare(
              "UPDATE users SET name = ?, email = ?, role = ?, specialty = ? WHERE id = ? AND clinic_id = ?"
            )
              .bind(name, email, role, specialty || "", targetId, user.clinic_id)
              .run();
          }
          const updated = await env.DB.prepare(
            "SELECT id, clinic_id, name, email, role, specialty FROM users WHERE id = ? AND clinic_id = ?"
          )
            .bind(targetId, user.clinic_id)
            .first();
          return json(updated);
        }

        // Clinic settings
        if (pathname === "/api/clinic" && method === "GET") {
          const clinic = await env.DB.prepare("SELECT * FROM clinics WHERE id = ?").bind(user.clinic_id).first();
          return json(clinic);
        }

        if (pathname === "/api/clinic" && method === "PUT") {
          const { name, email, phone, address, currency, timezone, consultation_fee, follow_up_fee } = await request.json();
          await env.DB.prepare(
            "UPDATE clinics SET name = ?, email = ?, phone = ?, address = ?, currency = ?, timezone = ?, consultation_fee = ?, follow_up_fee = ? WHERE id = ?"
          )
            .bind(name, email, phone, address, currency, timezone, consultation_fee, follow_up_fee, user.clinic_id)
            .run();
          const updated = await env.DB.prepare("SELECT * FROM clinics WHERE id = ?").bind(user.clinic_id).first();
          return json(updated);
        }

        return json({ error: "Not found" }, 404);
      } catch (err) {
        console.error(JSON.stringify({ level: "error", pathname, message: err.message }));
        return json({ error: err.message || "Internal server error" }, 500);
      }
    }

    // Serve static frontend assets
    return env.ASSETS.fetch(request);
  },
};
