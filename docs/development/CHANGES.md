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

## 17 Oktober 2026 — Fase 03 (Sebagian)

- Login nyata, callback, set/reset password, guard aktif, admin/pengguna, bootstrap dan Nodemailer.
- Audit pengiriman serta budget email persisten; migrasi 0004–0006 dan koreksi provisioning Auth.
- Perbaikan navigasi action, normalisasi email, validasi status aktif dan format Gmail App Password.
- Lint/typecheck, 11 unit dan production build lulus. Sembilan skenario akun development dan empat production smoke lulus; public signup acceptance di-skip karena setting belum siap.
- SMTP EAUTH 535 tetap terbuka; tidak ada klaim email diterima/admin awal siap. Fase 04–11 menunggu penutupan Fase 03.

## 17 Oktober 2026 — Pemeriksaan ulang konfigurasi

- Menjalankan kembali server aplikasi dengan .env.local terbaru; /login HTTP 200.
- Public signup kini nonaktif dan pengujian signup terlarang lulus (sebelumnya di-skip).
- Supabase/PostgreSQL normal. SMTP masih EAUTH SMTP 535 meskipun format valid; tidak ada konflik file environment. Tidak mengubah atau menampilkan rahasia.

## 17 Oktober 2026 ? Penutupan Fase 03

- SMTP berhasil setelah koreksi email pengguna; bootstrap admin nyata dan audit diperbaiki/lulus.
- Undangan serta pemulihan dari UI diterima inbox alias sintetis; aktivasi, perubahan sandi, login dan reuse diuji tanpa menyimpan token di laporan.
- Budget login persisten 10/15 menit per hash email; uji batas serta penolakan anonim lulus.

## 17 Oktober 2026 ? Fase 04

- Create RPC terotorisasi mengganti direct writes; UTC menurut zona kampus, validasi, error dan idempotensi.
- Daftar/detail pemilik dengan total exact serta pagination; tidak menelan error sebagai nol.
- Create UI, isolasi, login ulang dan restart lulus; 10 integrasi database, 13 unit, lint/typecheck/build lulus.

## 18 Oktober 2026 ? Fase 05

- Gambar awal/susulan privat dengan validasi decode, reservasi/finalisasi dan kuota terkunci.
- Endpoint baca terautentikasi dan inventaris/cleanup tercatat; tanpa URL publik.
- 15 unit, integrasi fault/kuota/privasi dan browser lampiran lulus; hydration form diperbaiki.

## 18 Oktober 2026 ? Fase 06

- Antrean terurut, pencarian literal/filter/pagination/count dan statistik konsisten dengan RLS.
- UI claim, triase dan assign admin memakai versi serta RPC atomik. Browser dan integrasi query lulus.

## 18 Oktober 2026 ? Fase 07

- State machine terotorisasi, hasil dan duplikat, pesan append-only publik/internal serta reopen terhubung UI.
- Respons pertama dari event publik dan riwayat semua siklus dipertahankan. Generic writes lama dihapus.
- Browser retest, 10 kelompok integrasi, 15 unit, lint/typecheck lulus.

## 18 Oktober 2026 ? Fase 08

- Hasil/riwayat, notifikasi pemilik, polling aktif, agregasi dan audit nyata.
- Target notifikasi snapshot privat serta dedupe event/penerima dalam transaksi; konflik alias SQL diperbaiki dan retest lulus.
- Hasil browser, mark read, polling 60 detik dan integrasi penerima/replay lulus.

## 18 Oktober 2026 — Fase 09

- Identitas/zona/kontak kampus persisten, metadata/email/navigasi terhubung; nama pelaku dibatasi per tiket/visibilitas.
- Mobile/desktop, keyboard, field errors, form pending/retry dan empty/error states dirapikan.
- UI dua skenario serta restart konfigurasi/tiket lulus, screenshot diperiksa; konfigurasi asli dipulihkan.

## 18 Oktober 2026 — Fase 10

- Regresi produksi lokal, fault/retry, sesi nonaktif dan hash persistensi setelah restart.
- Error retry server dan label penugasan nonaktif diperbaiki; 23 + 4 browser, 28 kelompok integrasi, 15 unit lulus.
- Runner bertahap dan laporan per run mempertahankan kegagalan awal beserta retest.

## 18 Oktober 2026 — Fase 11

- Setup dari checkout bersih, panduan demo satu tiket, pemetaan lengkap FR/NFR/AT dan batas produksi.
- Latihan build final localhost:3000 lulus 6 alur + 4 restart + 1 login; screenshot dan hash tiket 0085 tersimpan.
- Board sync dan retrospective teknis disiapkan tanpa mengarang kontribusi/IBM/stakeholder.
- Perubahan hanya harness, pengarsipan bukti dan dokumentasi; source aplikasi tetap build final Fase 10.

## 19 Oktober 2026 — Fase 12

- Baseline UI redesign diperiksa, dipertahankan dan diregresi pada build produksi.
- Encoding title diperbaiki; 23 regresi + 5 redesign + 4 restart lulus, hash DB identik.
- Bukti baru di fase-12; pengguna menunda Fase 15–17.


## 19 Oktober 2026 — Fase 13

- Filter bersama pelapor/TI/admin, pagination 20/100, default aktif, statistik penuh dan drilldown sesuai cakupan.
- Metadata petugas dibatasi pemilik dan filter kebutuhan pengalihan otomatis; tidak mengubah penugasan historis.
- Migrasi maju0016 dan fixture pagination sintetis; 19 unit, 7 kelompokDB, 15 browser serta lint/build/TypeScript lulus.


## 19 Oktober 2026 — Fase 14 sebagian

- Limit persisten login5 gagal/15 menit per akun/IP, tiket10/jam, pesan30/10 menit; replay tidak memakan kuota dua kali.
- Audit event/config/korelasi/filter, hubungan gambar susulan/pesan publik, gate runtime dan panduan kategori/peninjauan.
- Guard admin terisolasi dan integrasi/23 unit/30browser/startup negatif lulus; bukti serta retest di fase14.
- Recharts tak digunakan dihapus; review tooling 9 temuan tetap terbuka. Provider Auth langsung belum memenuhi target, kebijakan final/kontak/jam belum ditetapkan; data dipertahankan sesuai arahan pengguna.
- Persiapan pilot/serah-terima adalah template; Fase 15–17 ditunda,18–19 belum dilaksanakan.

## 19 Oktober 2026 — Rencana Fase 14A

- Menambahkan [fase perbaikan dashboard pelapor](phases/FASE-14A.md) dalam enam tahap berurutan, dengan batas informasi per role, kriteria selesai dan matriks regresi.
- Filter FR06, metrik FR13, hak akses dan seluruh data historis wajib dipertahankan; grafik pribadi serta istilah operasional menjadi sasaran penyederhanaan.
- Saat penyusunan rencana, perubahan hanya dokumentasi dan implementasi belum dimulai (0/6). Hasil pelaksanaan dicatat pada entri berikut; gap Fase 14 dan penundaan Fase 15–17 tetap berlaku.

## 19 Oktober 2026 — Pelaksanaan Fase 14A

- Dashboard pribadi menampilkan kartu ringkas, pencarian/status dan daftar lebih awal. Filter P0 tersedia melalui panel lanjutan; grafik serta rincian operasional TI/admin dipertahankan.
- Migrasi 0020 membatasi metadata petugas dan filter operasional berdasarkan sesi pelapor, termasuk saat `own=false`. Bantuan yang belum dikonfigurasi disebut belum ditetapkan.
- Regresi menemukan select GET tertinggal setelah klik kartu. Form bersama diselaraskan dengan filter URL; retest mencakup kembali/maju. Test screenshot menunggu halaman siap; bukti gagal awal dipertahankan.
- Build final `2G2u5Yrq259wevbCFSicj`: 36 regresi + 5 tata letak browser, 23 unit, 14 kelompok integrasi DB dan lint/TypeScript/build lulus; scan secret tanpa temuan. Seluruh baris awal pada tujuh tabel identik; enam tiket sintetis dan tiga akun QA baru dipertahankan.
- Setup/runner/evidence mendukung Fase 14A dan [panduan cek langsung](UJI_MANUAL_DASHBOARD_PELAPOR.md) tersedia. Tidak ada dependensi baru, deployment, penghapusan riwayat atau klaim kelulusan produksi.
