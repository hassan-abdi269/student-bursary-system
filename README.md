# Student Bursary Management System (SBMS)

A full-stack web application designed to streamline the bursary application process for students and provide administrators with a powerful portal to manage programs, review applications, and track student progress.

## 🚀 Live Deployment

*   **Frontend (Web App):** [https://sbms-frontend-sioc.onrender.com](https://sbms-frontend-sioc.onrender.com)
*   **Backend API (Health Check):** [https://sbms-backend-di6a.onrender.com/api/health](https://sbms-backend-di6a.onrender.com/api/health)

> **Note:** Both the frontend and backend are hosted on Render's Free Tier. If the app hasn't been used in a while, the first login request may take up to **50 seconds** as the backend server and PostgreSQL database "wake up." Please be patient on the first load!

## ✨ Key Features

**For Students:**
*   Secure registration and login.
*   Step-by-step profile wizard (Biodata, Education, Qualifications, Skills).
*   Document uploads (KCSE, fee structures, etc.).
*   Browse and apply for open bursaries.
*   Track application statuses and receive real-time notifications.

**For Administrators:**
*   Comprehensive dashboard with analytics and charts (Applications by Status, Registration Trends).
*   Manage student records and profiles.
*   Create, edit, and publish bursary programs.
*   Review applications, approve/reject, and leave feedback.
*   Broadcast announcements to all students.

## 🛠️ Tech Stack

**Frontend:**
*   React (Vite)
*   Tailwind CSS
*   React Router
*   Recharts (for dashboard analytics)
*   Lucide React (icons)

**Backend:**
*   Python / Flask
*   PostgreSQL (Production) / SQLite (Local)
*   SQLAlchemy & Flask-Migrate
*   Flask-CORS & Session-based Auth
*   Gunicorn

## 💻 Local Development Setup

If you want to run this project locally:

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py