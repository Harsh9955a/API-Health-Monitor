# API Health Monitor

Real-time MERN stack dashboard — tracks request counts, latency, error rates, and fires live alerts.

---

## ✅ Only requirement: Node.js

No MongoDB installation needed. The app runs its own embedded database automatically.

Download Node.js (LTS) → https://nodejs.org

---

## ▶️ How to run

### Windows
```
Double-click  START-HERE.bat
```

That's it. It will:
1. Install all packages
2. Start the backend (port 5000)
3. Start the frontend (port 5173)
4. Seed demo data
5. Open your browser automatically

### Mac / Linux
```bash
chmod +x START-HERE.sh
./START-HERE.sh
```

---

## 🌐 Open in browser

```
http://localhost:5173
```

**Demo login (pre-created by seed):**
- Email: `demo@apimonitor.dev`
- Password: `demo1234`

---

## 🔁 Live traffic simulator (optional)

Open a new terminal in the project folder and run:

```bash
node traffic-simulator.js
```

This fires fake API requests every 1–3 seconds so the charts animate live and alerts get triggered.

---

## 🗂️ Project structure

```
api-health-monitor/
├── START-HERE.bat          ← Windows: double-click to run
├── START-HERE.sh           ← Mac/Linux: run in terminal
├── traffic-simulator.js    ← Optional: generates live traffic
│
├── backend/
│   ├── server.js
│   ├── seed.js             ← Inserts demo data on startup
│   ├── config/db.js        ← Auto in-memory MongoDB (no install)
│   ├── models/             ← User, Metric, Alert
│   ├── routes/             ← /api/auth and /api/metrics
│   ├── socket/             ← Socket.IO real-time engine
│   └── utils/alertEngine.js
│
└── frontend/
    └── src/
        ├── pages/          ← Login, Signup, Dashboard
        └── components/     ← Charts, MetricCard, AlertPanel
```

---

## ☁️ Want to persist data? (Optional)

By default data resets when the backend restarts (in-memory DB).

To save data permanently, create a free MongoDB Atlas cluster at https://mongodb.com/atlas, then edit `backend/.env`:

```
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/api-monitor
```

---

## 🛠️ Tech stack

React · Vite · Tailwind CSS · Recharts · Socket.IO · Express · MongoDB · JWT
