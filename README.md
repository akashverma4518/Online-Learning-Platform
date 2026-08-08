# 🎓 Online Learning Platform

A comprehensive, full-stack Online Learning Platform designed to provide a seamless educational experience for students, instructors, and administrators.

## ✨ Features

*   **Role-Based Access Control:** Dedicated dashboards for Students, Teachers, and Admins.
*   **Secure Authentication:** User login and registration handled securely.
*   **Course Management:** Browse available courses via the catalog and view specific course details.
*   **Interactive Learning:** 
    *   Embedded video lessons.
    *   Interactive assessments and assignments.
*   **Achievements:** View and download course completion certificates.

## 🛠️ Tech Stack

*   **Frontend:** React with TypeScript
*   **Build Tool:** Vite
*   **Backend:** Node.js with TypeScript
*   **Database:** Local JSON database (`db.json`)
*   **Package Manager:** Bun / NPM

## 📂 Project Structure

```text
Online-Learning-Platform/
├── data/
│   └── db.json                 # Local database storage
├── server/
│   └── db.ts                   # Backend database configuration
├── src/
│   ├── components/             # Reusable UI components (Navbar, VideoPlayer, Modals)
│   ├── context/                # Global state management (AuthContext)
│   ├── pages/                  # Main application views and dashboards
│   ├── services/               # API service integrations
│   ├── App.tsx                 # Main application component
│   └── main.tsx                # React DOM entry point
├── .env.example                # Environment variable templates
├── server.ts                   # Backend server entry point
└── vite.config.ts              # Vite configuration