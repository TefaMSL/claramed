<p align="center">
  <img src="./logo.svg" width="72" height="72" alt="ClaraMed Logo" />
</p>

<h1 align="center">ClaraMed — Clinical Practice Management OS</h1>

<p align="center">
  Multi-tenant medical practice management SaaS running live on <strong>Cloudflare Workers</strong> + <strong>Cloudflare D1 (SQLite)</strong>.
</p>

<p align="center">
  <a href="https://claramed.msayid47.workers.dev"><strong>Live Demo → claramed.msayid47.workers.dev</strong></a>
</p>

---

## Features

- **Multi-Clinic Isolation & Self-Serve Sign Up:** Create a new isolated clinic workspace (`POST /api/register`) or explore 3 pre-seeded demo clinics (Dental, Pediatric, Cardiology) with Manager, Doctor, and Reception roles.
- **4-Month Live Scheduling & Forecast Analytics:** Interactive SVG revenue & pipeline chart (Dec 2026 – Apr 2027), live KPIs, clinician utilization, and month-filtered appointment management.
- **Full Appointment Operations:** Book appointments, update status inline (`Confirmed → Waiting → Completed / No-show`), delete entries, send **WhatsApp appointment reminders**, and **Print Payment Receipts**.
- **Clinical Patient Files & Printable Prescriptions (Rx):** Live D1-backed prescriptions (`GET/POST /api/prescriptions`) with one-click branded printable Rx sheets.
- **Modern Clinical UI:** Dark Mode default with instant Light/Dark toggle, Arabic/English (`RTL/LTR`) switching, multi-currency display (`USD` default, `EGP`, `SAR`, `AED`, `EUR`), global patient quick-search, and responsive mobile drawer.
- **Financial Reports & CSV Export:** Monthly revenue breakdown with one-click CSV export.

## Tech Stack

- **Frontend:** React 18, custom inline SVG icon system, CSS Custom Properties (Dark/Light themes)
- **Backend API:** Cloudflare Workers (`src/worker.js`) with Web Crypto (`PBKDF2-SHA256` password hashing & `HMAC-SHA256` JWT auth)
- **Database:** Cloudflare D1 (`schema.sql` — `clinics`, `users`, `patients`, `appointments`, `prescriptions`)

## Demo Accounts

| Clinic | Role | Email | Password |
| --- | --- | --- | --- |
| Dental Center | Manager | `dental_admin@clara.com` | `admin123` |
| Dental Center | Doctor | `dental_doc@clara.com` | `doctor123` |
| Pediatric Clinic | Manager | `peds_admin@clara.com` | `admin123` |
| Cardiology Clinic | Manager | `cardio_admin@clara.com` | `admin123` |

## Project Structure

```text
├── index.html          # App shell & theme variables
├── logo.svg            # Vector brand mark & favicon
├── js/                 # Frontend React modules
├── public/             # Static assets bundle served by Cloudflare Workers
├── src/worker.js       # Cloudflare Worker API + D1 integration
├── schema.sql          # Cloudflare D1 SQLite schema
├── wrangler.jsonc      # Cloudflare Workers & D1 configuration
└── server/             # Optional local Node.js / Express + SQLite backend
```
