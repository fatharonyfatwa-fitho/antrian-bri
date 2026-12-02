# Sistem Antrian BRI Unit

Struktur:
- `server/` : Node.js + Express + Socket.io + Prisma (MySQL)
- `web/`    : React + Vite + Tailwind (halaman /kiosk, /petugas, /tv)
- `desktop/`: Tauri (tahap 3, menyusul)

## Menjalankan (development)

1. Buat database MySQL kosong bernama `antrian_bri` (XAMPP / Laragon / MySQL biasa).
2. Backend:
   ```
   cd server
   copy .env.example .env      (lalu edit DATABASE_URL & UNIT_NAME)
   npm install
   npx prisma db push
   npm run db:seed
   npm run dev
   ```
3. Frontend (terminal baru):
   ```
   cd web
   npm install
   npm run dev
   ```
4. Buka di browser:
   - http://localhost:5173/kiosk    -> ambil nomor
   - http://localhost:5173/petugas  -> pilih counter, panggil
   - http://localhost:5173/tv       -> klik "Aktifkan suara" sekali

Perangkat lain di jaringan yang sama cukup membuka `http://IP-KOMPUTER-SERVER:5173/...`.
