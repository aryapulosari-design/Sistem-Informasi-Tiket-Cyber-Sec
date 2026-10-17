# UIN-CSIRT Ticketing System

Sistem Tiket Insiden Keamanan Siber - UIN Maulana Malik Ibrahim.

## Status pengembangan

Hasil terverifikasi dicatat di [STATUS.md](docs/development/STATUS.md), laporan tiap fase, dan [bukti pengujian](docs/evidence/). Fase 00-02 selesai; Fase 03 sebagian karena autentikasi SMTP belum berhasil. Pendaftaran publik sudah dinonaktifkan dan diuji ditolak. Alur tiket pada UI dilanjutkan setelah prasyarat fase akun terpenuhi.

## Menjalankan

Gunakan Node 24 LTS, isi konfigurasi privat dari `.env.local.example`, lalu jalankan dari direktori repository:

```powershell
npm.cmd ci
npm.cmd run dev
```

Buka http://localhost:3000. Panduan lengkap: [SETUP.md](docs/development/SETUP.md). Launcher `start.bat` menjalankan development server setelah dependensi dan konfigurasi siap.

## Mode operasi

- `APP_MODE=real` adalah default. URL dan publishable/anon key wajib tersedia; konfigurasi hilang menimbulkan error.
- `APP_MODE=demo` hanya untuk development dengan data memori sintetis. Tombol demo hanya muncul pada mode eksplisit ini. Build/produksi menolak demo.
- Bukti akun/database nyata menggunakan mode real. Password/token fixture hanya dalam direktori ignored `.test-secrets`, bukan repository.

## Stack dan pemeriksaan

Next.js 16.4.2 App Router, React 18, TypeScript, Tailwind, Supabase PostgreSQL/Auth/private Storage, Nodemailer. Versi dan keterbatasan kompatibilitas tooling dicatat pada laporan Fase 01.

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run check:services
```

Browser: `npx.cmd playwright install chromium`, jalankan aplikasi, lalu `npm.cmd run test:e2e`. Untuk port berbeda, isi TEST_BASE_URL. Uji login/token menonaktifkan trace agar kredensial tidak direkam.

## Database dan akun

Gunakan project development khusus dan konfigurasi privat DATABASE_URL serta kunci administratif. Jalankan migrasi melalui runner transaksi:

```powershell
node scripts/check-database.mjs
node scripts/migrate.mjs
node scripts/fixtures.mjs
node scripts/test-database.mjs
```

Ikuti [DATABASE-OPERATIONS.md](docs/development/DATABASE-OPERATIONS.md). Schema historis `supabase-migrations/schema.sql` merupakan referensi migrasi; instalasi memakai migrasi berurutan di subdirektori `migrations`. Bucket evidence bersifat privat.

Admin awal dibuat melalui CLI terbatas setelah SMTP siap. Isi ADMIN_EMAIL/ADMIN_NAME di environment atau gunakan `--email`. CLI mengirim tautan pengaturan sandi; tidak mencetak token/password:

```powershell
node scripts/bootstrap-admin.mjs --email alamat-admin-anda
```

Nonaktifkan public signup di Supabase Auth, gunakan email yang diundang, dan pastikan APP_URL sesuai origin aplikasi. Nodemailer memakai EMAIL_HOST/PORT/USER/PASS/FROM; Gmail membutuhkan App Password akun pengirim yang benar. SMTP accepted dan email diterima merupakan dua bukti yang berbeda.

## Lingkup tahap berikutnya

Form/antrean/detail tiket lama sedang dipindah ke RPC terotorisasi. Lampiran, triase/penugasan, penanganan, hasil pelapor/notifikasi, UI, uji menyeluruh dan paket demo dikerjakan pada Fase 04-11. Grafik/realtime/ekspor dan kesiapan produksi tetap mengikuti batas [dokumen fase](docs/FASE_PENGEMBANGAN_APLIKASI_TIKET_INSIDEN_SIBER.md) serta PRD.

## 👥 Team

- **Project Manager & Backend**: Arya Kharisudin Irfani (240605110227)
- **System Analyst & Backend**: Rahmat Rafi Indrayni (240605110157)
- **UI/UX Designer**: Najwarizqa Aryandri (24060511060)
- **Frontend & QA Testing**: Aldza Salwatul Aisy (240605110228)


## Rencana waktu

PRD memakai rencana 12 minggu; nomor Fase 00-11 adalah urutan pekerjaan, bukan durasi mingguan. Bukti aktual, keputusan, isu, perubahan dan gap rilis berada di `docs/development/`.
