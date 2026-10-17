# TODO / Changelog

> Catatan historis implementasi/demo awal. Status backend nyata saat ini mengikuti [docs/development/STATUS.md](docs/development/STATUS.md); panduan mode dan setup telah diperbarui di README. Centang historis di bawah tidak menggantikan bukti pengujian per fase.

Dokumen ini mencatat seluruh perubahan dan pekerjaan pada proyek
UIN-CSIRT Ticketing System.

## ✅ Selesai (2026-10-17)

### Setup & Infrastruktur
- [x] Inisialisasi proyek Next.js 14 (App Router, TypeScript) di `C:\Users\Arya\uin-csirt-ticketing`
- [x] Konfigurasi Tailwind CSS dengan design system UIN Cyber Emerald
- [x] Setup Supabase client, storage helper, dan skema database (`supabase-migrations/schema.sql`)
- [x] Membuat `start.bat` untuk menjalankan dev server dengan mudah

### Demo Mode (agar aplikasi bisa langsung berjalan tanpa backend)
- [x] Membuat penyimpanan data contoh di memori: `src/lib/demo/store.ts`
      (4 profil pengguna, 5 tiket contoh dengan riwayat & notifikasi)
- [x] `src/lib/supabase/client.ts` — deteksi otomatis: Demo Mode tanpa `.env.local`,
      Supabase Mode begitu kredensial diisi
- [x] `src/lib/db/queries.ts` — semua query mendukung dua mode (demo & Supabase)
- [x] `src/lib/supabase/storage.ts` — upload lampiran: data URL saat demo,
      Supabase Storage saat mode asli
- [x] Login demo berbasis cookie `csirt_demo_role` (7 hari)
- [x] Logout menghapus cookie demo dan kembali ke halaman login

### Perbaikan Bug (dari proses debugging)
- [x] `createClient('')` yang menyebabkan error 500 di semua halaman dashboard
- [x] Tipe data `urgency`/`status` pada `createTicket`
- [x] Query `getDashboardStats` yang salah membaca `count`
- [x] Tipe `ColorConfig` untuk badge urgensi "Kritis" (pulse)
- [x] `asChild` pada komponen Button
- [x] Server Action wajib bertipe `Promise<void>` (bukan `Promise<{error}>`)
- [x] `usePathname` dipindahkan ke Client Component (`sidebar.tsx` dengan `'use client'`)
- [x] Logout Navbar diubah menjadi `<form action={serverAction}>`
- [x] Menghapus `import` yang tertinggal di bagian bawah file halaman
- [x] Membersihkan `.next` cache usang dan konfigurasi Jest yang tidak terpakai

### UI/UX
- [x] Halaman login 2-kolom + tombol demo per peran
- [x] Dashboard pelapor: kartu ringkasan + progress stepper per tiket + empty state
- [x] Form buat laporan dengan area upload yang jelas dan validasi ukuran/format file
- [x] Detail tiket pelapor: stepper besar, timeline riwayat, form keterangan tambahan
- [x] Dashboard Tim IT: kartu metrik, tabel dengan filter & pencarian
- [x] Halaman triage Tim IT: set urgensi, assign petugas, update status + catatan
- [x] Dashboard Admin: statistik, tiket belum ditangani, audit log

### Verifikasi (semua lolos)
- [x] `npx tsc --noEmit` tanpa error
- [x] Dev server berjalan detached (tetap hidup di latar belakang)
- [x] Semua rute mengembalikan HTTP 200 (login, 3 dashboard, buat laporan,
      detail tiket pelapor & Tim IT, statistik, audit log)
- [x] Rute terproteksi mengembalikan 307 → /login saat belum login
- [x] Alur demo login end-to-end: POST server action → 303 + Set-Cookie → redirect dashboard

## 🔜 Rencana Selanjutnya

- [ ] Setup project Supabase asli dan isi `.env.local`
- [ ] Uji coba mode Supabase (auth email, insert tiket, upload storage)
- [ ] Realtime notifikasi (Supabase Realtime) untuk perubahan status tiket
- [ ] Grafik statistik interaktif dengan Recharts (ganti placeholder)
- [ ] Export laporan (PDF/CSV) untuk admin
- [ ] Halaman kelola pengguna oleh admin
- [ ] Deploy ke Vercel + Supabase production
