const express = require('express');
const cors = require('cors');
const { db, initDb } = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Database
initDb();

const SECRET = 'claramed_super_secret_key_123';

// ─── AUTHENTICATION API ──────────────────────────────────────────
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  db.get("SELECT * FROM users WHERE email = ?", [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    
    if (bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ id: user.id, role: user.role, clinic_id: user.clinic_id }, SECRET, { expiresIn: '24h' });
      // Remove password before sending user object
      delete user.password;
      res.json({ token, user });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });
});

// Middleware to verify JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);
  
  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// ─── PATIENTS API ────────────────────────────────────────────────
app.get('/api/patients', authenticateToken, (req, res) => {
  const { clinic_id, role, id } = req.user;
  
  // If doctor, only see their own patients. If manager/reception, see all clinic patients.
  let query = "SELECT * FROM patients WHERE clinic_id = ?";
  let params = [clinic_id];
  
  if (role === 'doctor') {
    query += " AND doctor_id = ?";
    params.push(id);
  }
  
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/patients', authenticateToken, (req, res) => {
  const { name, phone, age, blood_type, allergies, doctor_id } = req.body;
  const { clinic_id } = req.user;
  const mrn = 'MRN-' + (1000 + Math.floor(Math.random() * 9000));
  
  db.run(`INSERT INTO patients (clinic_id, mrn, name, phone, age, blood_type, allergies, doctor_id) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [clinic_id, mrn, name, phone, age, blood_type, allergies || 'None', doctor_id || req.user.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get("SELECT * FROM patients WHERE id = ?", [this.lastID], (err, row) => {
        res.json(row);
      });
    }
  );
});

// ─── APPOINTMENTS API ────────────────────────────────────────────
app.get('/api/appointments', authenticateToken, (req, res) => {
  const { clinic_id } = req.user;
  
  db.all("SELECT * FROM appointments WHERE clinic_id = ?", [clinic_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/appointments', authenticateToken, (req, res) => {
  const { patient_id, doctor_id, date, time, type, fee } = req.body;
  const { clinic_id } = req.user;
  
  db.run(`INSERT INTO appointments (clinic_id, patient_id, doctor_id, date, time, type, status, fee) 
          VALUES (?, ?, ?, ?, ?, ?, 'confirmed', ?)`,
    [clinic_id, patient_id, doctor_id, date, time, type, fee || 150],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get("SELECT * FROM appointments WHERE id = ?", [this.lastID], (err, row) => {
        res.json(row);
      });
    }
  );
});

// ─── USERS API ───────────────────────────────────────────────────
app.get('/api/users', authenticateToken, (req, res) => {
  const { clinic_id } = req.user;
  db.all("SELECT id, clinic_id, name, email, role, specialty FROM users WHERE clinic_id = ?", [clinic_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/users', authenticateToken, (req, res) => {
  const { name, email, role, specialty, password } = req.body;
  const { clinic_id } = req.user;
  const hash = bcrypt.hashSync(password || 'password123', 10);
  
  db.run(`INSERT INTO users (clinic_id, name, email, password, role, specialty) 
          VALUES (?, ?, ?, ?, ?, ?)`,
    [clinic_id, name, email, hash, role, specialty],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get("SELECT id, clinic_id, name, email, role, specialty FROM users WHERE id = ?", [this.lastID], (err, row) => {
        res.json(row);
      });
    }
  );
});

app.put('/api/users/:id', authenticateToken, (req, res) => {
  const { name, email, role, specialty, password } = req.body;
  const { clinic_id } = req.user;
  const userId = req.params.id;
  
  let query = `UPDATE users SET name = ?, email = ?, role = ?, specialty = ?`;
  let params = [name, email, role, specialty];
  
  if (password) {
    query += `, password = ?`;
    params.push(bcrypt.hashSync(password, 10));
  }
  
  query += ` WHERE id = ? AND clinic_id = ?`;
  params.push(userId, clinic_id);
  
  db.run(query, params, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get("SELECT id, clinic_id, name, email, role, specialty FROM users WHERE id = ?", [userId], (err, row) => {
      res.json(row);
    });
  });
});

// ─── CLINIC SETTINGS API ─────────────────────────────────────────
app.get('/api/clinic', authenticateToken, (req, res) => {
  const { clinic_id } = req.user;
  db.get("SELECT * FROM clinics WHERE id = ?", [clinic_id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row);
  });
});

app.put('/api/clinic', authenticateToken, (req, res) => {
  const { clinic_id } = req.user;
  const { name, email, phone, address, currency, timezone, consultation_fee, follow_up_fee } = req.body;
  
  db.run(`UPDATE clinics SET name = ?, email = ?, phone = ?, address = ?, currency = ?, timezone = ?, consultation_fee = ?, follow_up_fee = ? WHERE id = ?`,
    [name, email, phone, address, currency, timezone, consultation_fee, follow_up_fee, clinic_id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get("SELECT * FROM clinics WHERE id = ?", [clinic_id], (err, row) => {
        res.json(row);
      });
    }
  );
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ClaraMed API running securely on port ${PORT}`);
});
