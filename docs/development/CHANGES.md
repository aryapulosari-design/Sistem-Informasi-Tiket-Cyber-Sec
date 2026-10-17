# Perubahan

## 17 Oktober 2026 — Fase 00

- Membaca dokumen fase, PRD, struktur repository, schema, sesi, query, storage, route dan komponen terkait.
- Membuat register keputusan, isu, matriks uji dan gap rilis.
- Mempertahankan dokumen pengguna yang belum dilacak Git dan file environment lokal.
- Memverifikasi endpoint settings Supabase development HTTP 200 tanpa mencetak key/token.
- Belum ada fitur baru yang dinyatakan lulus.

## 17 Oktober 2026 — Fase 01

- Next 16.4.2, supabase-js 2.118.0 dan SSR 0.12.7; client cookie per request, browser dan admin terpisah.
- Mode default real; konfigurasi hilang menimbulkan error dan produksi menolak demo/cookie demo.
- Adaptasi async cookies/params/searchParams, proxy refresh, flat ESLint dan font sistem tanpa fetch build.
- Kontrak validasi Zod, error aman, Vitest/Playwright serta preflight Auth/SMTP.
- Lockfile install, lint, typecheck, 7 unit, production build dan smoke Chromium lulus. Belum ada klaim E2E akun/tiket.

## 17 Oktober 2026 — Fase 02

- Migrasi 0001/0002 mempertahankan tabel/riwayat, menambah pesan, lampiran, konfigurasi, audit, idempotensi dan version.
- Operasi create/claim/assign/triase/transisi/pesan mengunci serta memvalidasi caller dan menulis event/notifikasi atomik.
- RLS dan grants menutup direct business writes serta data anonim/lintas pelapor/internal.
- Migrasi 0003 memetakan konflik ke PT409, menghindari waktu tunggu panjang pada respons serialization-error sebelumnya.
- Fresh/legacy rollback tests, pemasangan development dan 10 kelompok integrasi lulus. SMTP belum lulus.
