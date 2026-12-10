# Sistem Informasi Pemetaan Daerah Rawan Banjir Kota Pangkalpinang

Aplikasi pemetaan geospasial dengan frontend React/Vite dan backend Express/MySQL yang berjalan sebagai dua proses terpisah.

## Struktur

- `backend/` — REST API Express, autentikasi JWT, upload foto, koneksi MySQL.
- `frontend/` — React, Vite, Tailwind CSS, Leaflet, dan Recharts.
- `database/banjir_di_pangkal_pinang.sql` — skema dan data awal dari lampiran proyek.

## Persiapan database

1. Jalankan MySQL 8 melalui Laragon.
2. Impor `database/banjir_di_pangkal_pinang.sql` lewat phpMyAdmin. Dump membuat atau memilih basis data `banjir_di_pangkal_pinang`.
3. Siapkan backend:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

4. Sesuaikan `.env` dengan kredensial MySQL. Atur `JWT_SECRET` dengan nilai acak yang panjang dan `ADMIN_PASSWORD` dengan kata sandi admin baru (minimal 8 karakter).
5. Buat/perbarui hash bcrypt admin:

   ```powershell
   npm install
   npm run seed:admin
   ```

   Akun admin adalah `bagussu134@gmail.com`. Seed tidak menggunakan placeholder hash dari dump; kata sandinya hanya diambil dari `ADMIN_PASSWORD`.

## Menjalankan aplikasi

Jalankan dua terminal terpisah dari direktori proyek:

**Backend — port 5000**

```powershell
cd backend
npm install
npm run dev
```

**Frontend — port 5173**

```powershell
cd frontend
npm install
npm run dev
```

Frontend memakai API `http://localhost:5000/api` secara default. Untuk mengubahnya, salin `frontend/.env.example` menjadi `frontend/.env`, lalu sesuaikan `VITE_API_URL`.

## API

Seluruh endpoint berada di prefix `/api`; respons JSON memakai bentuk `{ "success": true, "data": ... }` atau `{ "success": false, "message": ... }`.

- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /areas`, `GET /areas/geojson`, `GET /areas/:id`; admin dapat membuat, mengubah, menghapus data dan `PUT /areas/:id/boundary` untuk GeoJSON.
- `GET /incidents`, `GET /incidents/geojson`; admin dapat membuat, mengubah, menghapus.
- `GET /evacuation-points`, `GET /evacuation-points/geojson`; admin dapat membuat, mengubah, menghapus.
- `GET /reports` (milik sendiri untuk masyarakat, semua laporan untuk admin), `POST /reports` (multipart: `area_id`, `description`, opsional `photo`, `latitude`, `longitude`), `PUT /reports/:id/status` (admin).
- `GET /stats` dan `GET /users` (admin).

Perubahan data geometri mempertahankan urutan X/Y: longitude lalu latitude. Titik disimpan dengan `ST_GeomFromText('POINT(lng lat)', 0)` melalui parameter SQL. Kolom `latitude` dan `longitude` yang dihasilkan MySQL tidak pernah ditulis langsung.

## Data belum lengkap

- Seluruh `flood_areas.boundary` pada dump masih `NULL`. Peta menampilkan lingkaran penanda perkiraan per kecamatan; lingkaran ini **bukan batas administrasi resmi**. Admin dapat mengunggah berkas `.geojson` melalui tab Kecamatan. GeoJSON harus berisi `Polygon` atau `Feature` bergeometri `Polygon`, koordinat `[longitude, latitude]`, serta ring tertutup. Geometri MultiPolygon perlu dikonversi menjadi Polygon sebelum diunggah.
- `flood_incidents.location` pada data awal masih `NULL`. Kejadian tanpa koordinat tetap muncul dalam daftar riwayat, namun sengaja tidak ditampilkan sebagai marker. Admin dapat mengisi koordinat ketika menambah atau mengubah kejadian dengan memilih titik di peta.
- Koordinat posko yang ada pada dump ditampilkan dari geometri MySQL. Jika data posko lain belum memiliki lokasi, admin dapat memilih titik peta saat mengubah posko.
- Area dan riwayat kejadian berasal dari KLHS RPJMD Kota Pangkalpinang 2025–2029 dan laporan BPBD tanggal 19 Juni 2023. Konfirmasi kembali sumber resmi sebelum memakai data sebagai rujukan tanggap darurat.

Foto laporan dibatasi ke JPEG, PNG, atau WebP dengan ukuran maksimum 5 MB dan disimpan lokal di `backend/uploads/`. Folder upload tidak dimaksudkan sebagai penyimpanan produksi; gunakan penyimpanan terkelola sebelum deployment publik.
