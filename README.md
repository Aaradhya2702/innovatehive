# 🐝 InnovateHive — Employee Management System

A production-ready full-stack Employee Management System built for teams of 20–25 employees.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| State | Zustand |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Charts | Recharts |
| HTTP | Axios |

---

## 📁 Project Structure

```
company_portal/
├── client/          ← React frontend (Vite)
│   └── src/
│       ├── components/layout/  ← Sidebar, Topbar, Layout
│       ├── pages/              ← Dashboard, Tasks, Attendance, etc.
│       ├── store/              ← Zustand stores (auth, task, attendance)
│       ├── services/api.js     ← Axios instance
│       └── routes/             ← ProtectedRoute, AdminRoute
│
├── server/          ← Node.js backend
│   ├── models/      ← MongoDB Mongoose models
│   ├── controllers/ ← Business logic
│   ├── routes/      ← Express routes
│   ├── middleware/  ← JWT auth + admin guard
│   ├── data/        ← employees.json seed data
│   ├── scripts/     ← seed.js
│   └── server.js    ← App entry point
│
├── .env             ← Environment variables (DO NOT commit)
└── .gitignore
```

---

## 🚀 Setup

### 1. MongoDB Atlas
1. Create a free cluster at [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a database user and get your connection string
3. Paste it into `.env`:
```
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/innovatehive
JWT_SECRET=your_super_secret_here
PORT=5000
CLIENT_URL=http://localhost:5173
```

### 2. Seed the Database
```bash
cd server
node scripts/seed.js
```
This creates **1 admin** + **20 intern** accounts.

### 3. Start the Backend
```bash
cd server
npm run dev
# Runs on http://localhost:5000
```

### 4. Start the Frontend
```bash
cd client
npm run dev
# Runs on http://localhost:5173
```

---

## 🔐 Default Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@innovatehive.com | Admin@123 |
| Intern | aryan@innovatehive.com | Pass@123 |

All 20 interns use password: `Pass@123`

---

## 👥 User Roles

### Intern
- ✅ Check in / Check out (once per day)
- ✅ View & update task progress via slider
- ✅ Submit daily reports
- ✅ Raise support tickets
- ✅ Apply for leave & view balance
- ✅ View own attendance history

### Admin
- ✅ Everything interns can do
- ✅ Create, edit, delete tasks & assign to any intern
- ✅ View all employees, tasks, tickets, leaves, reports
- ✅ Approve / reject leave applications
- ✅ Resolve tickets
- ✅ Admin dashboard with charts & activity log

---

## 📊 API Endpoints

| Method | URL | Description |
|---|---|---|
| POST | /api/auth/login | Login |
| POST | /api/auth/register | Register user |
| GET | /api/auth/me | Get current user |
| GET | /api/tasks | Get tasks |
| POST | /api/tasks | Create task (admin) |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task (admin) |
| POST | /api/attendance/checkin | Check in |
| POST | /api/attendance/checkout | Check out |
| GET | /api/attendance | Get attendance |
| POST | /api/reports | Submit report |
| GET | /api/reports | Get reports |
| POST | /api/tickets | Create ticket |
| GET | /api/tickets | Get tickets |
| PUT | /api/tickets/:id | Update ticket |
| POST | /api/leaves | Apply leave |
| GET | /api/leaves | Get leaves |
| PUT | /api/leaves/:id | Approve/reject leave (admin) |
| GET | /api/admin/stats | Dashboard stats |
| GET | /api/admin/employees | All employees |
| GET | /api/admin/activity | Activity logs |

---

## 🚀 Deployment

### Frontend → Vercel
```bash
cd client && npm run build
# Deploy dist/ to Vercel
```

### Backend → Render / Railway
- Set environment variables in Render dashboard
- Set build command: `npm install`
- Set start command: `node server.js`

### Database → MongoDB Atlas
Already configured via MONGO_URI in .env

---

## 🔒 Security Notes
- `.env` is git-ignored — **never commit it**
- `server/credentials/` is git-ignored
- JWT tokens expire in 7 days
- Passwords are hashed with bcrypt (10 salt rounds)
- Admin routes are double-guarded (JWT + role check)
