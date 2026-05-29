# SC POD Roster Management System
### Steady App Tech Team — Monthly Roster Web Application

A full-stack roster management system built with React.js, Node.js, Express.js, and MySQL.

---

## 📋 Features

| Feature | Description |
|---|---|
| 🔐 **Login / JWT Auth** | Secure login with role-based access |
| 📅 **Monthly Roster** | Excel-like grid with month navigation |
| 👥 **Employee Management** | Add, edit, delete, search employees |
| 📞 **Contacts** | Permanent contact directory |
| 📊 **Dashboard** | Stats, shift counts, team overview |
| 🌙 **Dark Mode** | Full dark/light theme support |
| 📱 **Responsive** | Works on mobile and desktop |

---

## 👤 User Roles & Access

| Username | Password | Role | Can Edit? |
|---|---|---|---|
| `bhuvana` | `Admin@123` | Admin | ✅ YES |
| `ganesh` | `Admin@123` | Team Lead | ✅ YES |
| `sijin` | `Admin@123` | Team Lead | ✅ YES |
| `jagdish` | `Pass@123` | Team Lead | ❌ View only |
| `karthik` | `Pass@123` | Employee | ❌ View only |
| `deeksha` | `Pass@123` | Team Lead | ❌ View only |

**Edit Access** = Can add/edit/delete employees, contacts, and roster shifts.

---

## 🚀 STEP-BY-STEP SETUP GUIDE (VS Code)

### STEP 1 — Install Node.js

1. Open your browser and go to: **https://nodejs.org**
2. Click the **LTS** version (e.g. "20.x.x LTS") download button
3. Run the downloaded installer → click Next all the way through
4. After install, open **Command Prompt** (press `Win + R`, type `cmd`, press Enter)
5. Type this and press Enter to verify:
   ```
   node --version
   ```
   You should see something like `v20.10.0`. If yes, Node.js is installed! ✅

---

### STEP 2 — Install MySQL

1. Go to: **https://dev.mysql.com/downloads/installer/**
2. Download **MySQL Installer for Windows**
3. Run it → choose **"Developer Default"** setup type
4. Follow the setup wizard → when it asks for a root password, **set one and remember it!**
   - Example password: `MyPass@123` (write this down!)
5. Complete the installation

To verify MySQL is running:
- Press `Win + R`, type `services.msc`, press Enter
- Look for **MySQL80** — it should say "Running"

---

### STEP 3 — Install VS Code (if not already)

1. Go to: **https://code.visualstudio.com**
2. Download and install VS Code

---

### STEP 4 — Open the Project in VS Code

1. Extract/copy the project folder to a location, e.g.: `C:\projects\roster-app`
2. Open VS Code
3. Click **File → Open Folder**
4. Navigate to `C:\projects\roster-app` and click **Select Folder**

---

### STEP 5 — Set Up the Database

#### 5a. Create the database

1. In VS Code, press **Ctrl + `** (backtick) to open the terminal
2. Type this to open MySQL:
   ```bash
   mysql -u root -p
   ```
3. Enter your MySQL root password when prompted
4. Now run the database schema. Copy and paste this entire command:
   ```sql
   SOURCE database/schema.sql;
   ```
5. You should see: `Query OK` messages. Type `exit` to leave MySQL.

#### 5b. Alternative: Use MySQL Workbench
1. Open **MySQL Workbench** (installed with MySQL)
2. Click your connection (usually `Local instance MySQL80`)
3. Click **File → Open SQL Script** → select `database/schema.sql`
4. Click the ⚡ (lightning bolt) button to run it

---

### STEP 6 — Configure the Backend

1. In VS Code, navigate to the `backend` folder
2. Find the file `backend/.env.example`
3. Right-click it → Rename to `.env`
4. Open `.env` and update:
   ```
   DB_PASSWORD=your_actual_mysql_password_here
   ```
   Example:
   ```
   DB_PASSWORD=MyPass@123
   ```
5. **Don't change anything else** for local development.

---

### STEP 7 — Install Backend Dependencies

1. In VS Code terminal, navigate to backend:
   ```bash
   cd backend
   ```
2. Install all packages:
   ```bash
   npm install
   ```
   Wait for it to finish (you'll see a `node_modules` folder appear).

---

### STEP 8 — Seed the Database (Create Users)

Still inside the `backend` folder, run:
```bash
npm run seed
```

You should see:
```
✅ bhuvana (admin) — password: Admin@123
✅ ganesh (team_lead) — password: Admin@123
✅ sijin (team_lead) — password: Admin@123
✅ jagdish (team_lead) — password: Pass@123
✅ karthik (employee) — password: Pass@123
✅ deeksha (team_lead) — password: Pass@123
✨ Seed complete!
```

---

### STEP 9 — Start the Backend Server

```bash
npm run dev
```

You should see:
```
✅ MySQL connected successfully
🚀 Server running on http://localhost:5000
```

Leave this terminal window open!

---

### STEP 10 — Configure the Frontend

1. Open a **new terminal** in VS Code (click the `+` icon in terminal)
2. Navigate to frontend:
   ```bash
   cd frontend
   ```
3. Find `frontend/.env.example` → duplicate it as `frontend/.env`
4. The default content is already correct:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```

---

### STEP 11 — Install Frontend Dependencies

Still in the `frontend` folder:
```bash
npm install
```

This may take 2–5 minutes. Wait for it to complete.

---

### STEP 12 — Start the Frontend

```bash
npm start
```

After a moment, your browser will automatically open:
**http://localhost:3000**

You'll see the login screen! 🎉

---

### STEP 13 — Test the Application

1. Go to **http://localhost:3000**
2. Login with: username `bhuvana`, password `Admin@123`
3. You should see the Dashboard
4. Try navigating to Monthly Roster, Employees, and Contacts
5. Click a shift cell in the roster → change it → click **Save Changes**

---

## 📁 Project Structure

```
roster-app/
├── backend/
│   ├── config/
│   │   └── db.js               ← MySQL connection
│   ├── controllers/
│   │   ├── authController.js   ← Login logic
│   │   ├── employeeController.js
│   │   ├── rosterController.js
│   │   ├── contactController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   └── auth.js             ← JWT + role checks
│   ├── routes/
│   │   └── index.js            ← All API routes
│   ├── utils/
│   │   └── seed.js             ← Creates default users
│   ├── server.js               ← Express app entry
│   ├── package.json
│   └── .env.example            ← Copy to .env
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/
│   │   │       └── Sidebar.jsx ← Navigation sidebar
│   │   ├── context/
│   │   │   ├── AuthContext.js  ← Login state
│   │   │   └── ThemeContext.js ← Dark mode
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Roster.jsx      ← Main roster grid
│   │   │   ├── Employees.jsx
│   │   │   └── Contacts.jsx
│   │   ├── services/
│   │   │   └── api.js          ← All API calls
│   │   ├── App.js              ← Routes
│   │   └── index.css           ← Tailwind + custom styles
│   ├── package.json
│   └── .env.example
│
└── database/
    └── schema.sql              ← Run this first!
```

---

## 🔌 API Endpoints

| Method | URL | Auth | Edit? | Description |
|---|---|---|---|---|
| POST | `/api/auth/login` | No | — | Login |
| GET | `/api/auth/me` | Yes | — | Current user |
| GET | `/api/dashboard` | Yes | — | Dashboard stats |
| GET | `/api/employees` | Yes | — | List employees |
| POST | `/api/employees` | Yes | ✅ | Add employee |
| PUT | `/api/employees/:id` | Yes | ✅ | Update employee |
| DELETE | `/api/employees/:id` | Yes | ✅ | Delete employee |
| GET | `/api/roster` | Yes | — | Get roster `?year=&month=` |
| POST | `/api/roster/shift` | Yes | ✅ | Save one shift |
| POST | `/api/roster/bulk` | Yes | ✅ | Save multiple shifts |
| GET | `/api/contacts` | Yes | — | List contacts |
| POST | `/api/contacts` | Yes | ✅ | Add contact |
| PUT | `/api/contacts/:id` | Yes | ✅ | Update contact |
| DELETE | `/api/contacts/:id` | Yes | ✅ | Delete contact |

---

## ❓ Troubleshooting

**"Cannot connect to MySQL"**
- Check your `.env` file has the correct `DB_PASSWORD`
- Make sure MySQL service is running (check Services)
- Try: `mysql -u root -p` in terminal to test

**"Port 3000 already in use"**
- Type `Y` when asked if you want to use a different port, OR
- Close the other app using port 3000

**"npm install fails"**
- Make sure you have internet connection
- Try: `npm install --legacy-peer-deps`

**"Login doesn't work"**
- Make sure you ran `npm run seed` in the backend folder
- Check the backend terminal is showing "Server running on :5000"

**Frontend shows blank page**
- Open browser DevTools (F12) → Console tab to see errors
- Make sure backend is running on port 5000

---

## 🔄 Daily Usage

Every time you want to use the app:

1. Open VS Code
2. **Terminal 1** (Backend):
   ```bash
   cd backend
   npm run dev
   ```
3. **Terminal 2** (Frontend):
   ```bash
   cd frontend
   npm start
   ```
4. Open **http://localhost:3000** in browser

---

## 📝 Shift Legend

| Code | Meaning |
|---|---|
| 1 | 1st Shift |
| 2 | 2nd Shift |
| 3 | 3rd Shift |
| G | G Shift (General) |
| W | Week Off |
| C | Comp Off |
| L | Leave |
| H | Holiday |

---

*Built for SC POD Steady App Tech Team*
