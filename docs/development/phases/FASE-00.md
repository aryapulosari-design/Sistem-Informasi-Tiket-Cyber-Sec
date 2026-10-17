# Hasil Fase 00

- Status: Selesai
- Tanggal pelaksanaan: 17 Oktober 2026 (Asia/Jakarta)
- Baseline Git: 1a30257; docs pengguna belum dilacak, dipertahankan.
- AGENTS.md: tidak ditemukan pada repository maupun rantai direktori induk.
- Runtime: Node 24.21.0; node_modules dan package-lock tersedia.
- Stack awal: Next 14.2.3, React 18.3.1, TypeScript, Tailwind, supabase-js.

## Peta alur dan perbaikan

| Alur | Titik implementasi awal | Kondisi / tindakan |
| --- | --- | --- |
| Login dan sesi | `(auth)/login`, `lib/supabase/client.ts` | Hanya tombol demo; tambah akun nyata, pisah browser/server, getUser dan status aktif |
| Buat laporan | `lapor/buat`, `createTicket`, tickets | Identitas ditangkap saat render, waktu wajib, log terpisah; validasi dan RPC atomik |
| Bukti | `lib/supabase/storage.ts`, bucket evidence | URL publik; metadata, bucket privat, decode server dan otorisasi |
| Antrean | `it/dashboard`, `admin/dashboard`, getAllTickets | Query error ditelan; filter/pagination dan total diperbaiki |
| Triase/penugasan | `it/tiket/[id]`, updateTicket | Partial bebas; claim atomik, versi dan otorisasi saat aksi |
| Penanganan | `it/tiket/[id]`, ticket_logs | Status dropdown bebas, log terpisah; state machine, ringkasan hasil, transaksi |
| Hasil pelapor | `lapor/tiket/[id]` | Notes ditimpa; pesan append-only dan visibilitas server |
| Notifikasi/dashboard | `queries.ts`, navbar, statistik/audit | Hanya penghitung dan sebagian placeholder; data nyata, error eksplisit |
| Persistensi | schema.sql dan mode memori | Belum dibuktikan dengan akun/database nyata; semua E2E masih terbuka |

Dipertahankan: App Router, route per role, komponen kartu/tombol/badge, Tailwind, konsep status/kategori. Ditambah: migrasi, transaksi/RPC, pesan, lampiran privat, idempotensi, konflik versi, akun/SMTP, alat uji dan evidence.

## Pemeriksaan baseline

- Typecheck `node node_modules/typescript/bin/tsc --noEmit`: exit 0.
- Lint `node node_modules/next/dist/bin/next lint`: exit 0, dua peringatan img pada detail tiket.
- Build `node node_modules/next/dist/bin/next build`: exit 1, EACCES mengunduh Inter/JetBrains Mono dari Google Fonts. Kegagalan baseline lingkungan, bukan akibat perubahan implementasi.
- Settings Supabase: HTTP 200; Auth email aktif, pendaftaran publik masih aktif.
- Nama variabel diperiksa tanpa nilai rahasia. Publishable key tersedia; admin key dan DATABASE_URL belum tersedia. ps_db bukan URL koneksi.
- File schema awal belum dijalankan terhadap project kosong, karena membuka role/profil/storage terlalu luas.

## Dependensi eksternal

DATABASE_URL/koneksi PostgreSQL dan secret/service-role key untuk bootstrap serta Auth generateLink. EMAIL_* tersedia, tetapi SMTP belum diuji. Tidak mengklaim backend atau pengiriman email lulus hanya karena konfigurasi ada.

## Lanjutan

Fase 01 dapat dimulai; syarat audit terpenuhi. Pilih versi Next yang didukung dan SSR kompatibel berdasarkan dokumentasi resmi/registry; catat perubahan mayor. Semua fase implementasi dimulai dari Belum dimulai pada STATUS.md, lalu diperbarui saat pekerjaan aktual dimulai.
