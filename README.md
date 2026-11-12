# LearnIt — Platform Tryout & Latihan Soal Persiapan SNBT

Proyek Mata Kuliah Pemrograman Web Dinamis 2026.

## Arsitektur Monorepo
- `backend/`: Node.js + Express.js + Prisma ORM + JWT Authentication (RESTful API)
- `frontend/`: React (Vite) + Tailwind CSS + Axios (Async) + Zustand

## Cara Menjalankan Proyek

### 1. Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev

### 2. Frontend
cd frontend
npm install
npm run dev