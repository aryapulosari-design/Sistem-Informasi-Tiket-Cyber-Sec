# Status pengembangan

Tanggal: 17 Oktober 2026 (Asia/Jakarta). Target A disetujui pengguna: Fase 00–11, data sintetis dan backend nyata. Dokumen ini merekam hasil aktual, bukan klaim kesiapan produksi.

| Fase | Status | Catatan |
| --- | --- | --- |
| 00 | Selesai | Audit dan hasil awal terverifikasi; build awal gagal unduhan font |
| 01 | Selesai | Lockfile install, lint/typecheck, 7 unit, build dan 1 smoke browser lulus |
| 02 | Selesai | Migrasi, RLS/transaksi dan 10 kelompok integrasi lulus |
| 03 | Sebagian | Login/sesi/aktivasi/reset teruji; SMTP 535 dan public signup masih menghambat penerimaan |
| 04 | Belum dimulai | Pembuatan tiket persisten |
| 05 | Belum dimulai | Lampiran privat |
| 06 | Belum dimulai | Antrean, triase, penugasan |
| 07 | Belum dimulai | Penanganan, penyelesaian, pesan |
| 08 | Belum dimulai | Hasil pelapor dan notifikasi |
| 09 | Belum dimulai | UI dan konfigurasi kampus |
| 10 | Belum dimulai | Verifikasi integrasi |
| 11 | Belum dimulai | Demo dan paket bukti |

Laporan terperinci berada di `phases/`. Checklist dokumen induk hanya dicentang setelah bukti tersedia. Fase yang prasyaratnya belum terpenuhi tidak dilewati untuk mengklaim selesai.

## Titik lanjut

Fase 03 belum ditutup. Pengguna perlu memperbaiki EMAIL_USER/EMAIL_PASS (SMTP Gmail EAUTH 535) dan menonaktifkan public signup di Supabase Auth. Database, URL koneksi, CA serta key admin sudah dapat dipakai. Setelah itu jalankan check:services, bootstrap admin awal, pengujian pengiriman dan penerimaan email, lalu uji signup terlarang. Baru lanjut Fase 04 sesuai prasyarat dokumen.
