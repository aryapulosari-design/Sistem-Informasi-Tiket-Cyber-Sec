# Hasil Fase 03

- Status: Selesai
- Tanggal: 17 Oktober 2026
- Prasyarat: Fase 02 selesai; enam akun fixture nyata tersedia.
- Tujuan: login/password, sesi/role aktif, undangan/aktivasi/reset, admin awal dan pengelolaan akun minimum.
- Status terakhir: bootstrap admin dan pengiriman undangan/reset berhasil; inbox nyata, aktivasi, sandi baru, login dan penolakan reuse teruji.

## Pekerjaan yang diselesaikan

- Login email/sandi, validasi email ternormalisasi dan error umum tanpa membocorkan keberadaan akun. Respons provider 429 memiliki pesan menunggu.
- Identitas melalui getUser, profil/role/status aktif dilindungi database; refresh proxy dan cookies per request. Server Actions memeriksa caller saat eksekusi.
- Callback PKCE dan token_hash invite/recovery, redirect internal allowlist, halaman set sandi dan logout. Log URL masuk dimatikan agar token callback tidak tercatat dalam log aplikasi.
- Form pending/error, navigasi sukses setelah hasil action sehingga sinyal redirect tidak tertangkap sebagai kegagalan. Navigasi penuh setelah login membuang halaman prefetch sesi lama.
- Admin/pengguna: undang, kirim ulang link, role/status aktif dengan alasan dan audit. Bootstrap lokal idempotent disiapkan; SMTP diperiksa sebelum membuat/menaikkan akun awal.
- Nodemailer memakai EMAIL_*. Spasi presentasi App Password Gmail dinormalkan khusus pola 16 huruf, tanpa mengubah environment. Penolakan 535 tetap terjadi sehingga diperlukan kredensial pengirim yang valid.
- Batas email persisten: 5 permintaan per identitas hash email/IP per fixed window 15 menit; RPC budget hanya service_role. Sandi/token/email asli tidak disimpan pada tabel budget. Batas autentikasi login bawaan Auth belum diaudit angkanya; tidak diklaim sudah memenuhi pengujian penyalahgunaan produksi.
- Migrasi 0004 menambah budget email dan audit undangan. Guard eksperimen 0005 dibatalkan lewat 0006 karena Auth mengisi metadata undangan setelah insert awal; trigger akhir tetap menetapkan role pelapor, dan switch public signup tetap wajib dinonaktifkan di Auth. Tidak mengedit ledger/migrasi yang telah diterapkan.
- README dan TODO historis diberi status aktual; instruksi bucket publik dan fallback demo otomatis pada README diganti.

## Pemeriksaan dan hasil aktual

- Lint dan typecheck exit 0; 4 file/11 unit tests lulus; production build exit 0.
- Sembilan skenario akun telah lulus pada development melalui run utama dan retest: login/refresh/logout tiap role, login salah/nonaktif, cookie demo palsu, dua context, callback invalid/external next, kelola akun nonaktif lewat UI, invite/recovery/password/reuse/expiry. Kegagalan awal server belum siap dan navigasi action diperbaiki serta diuji ulang; bukan disembunyikan.
- Production smoke: login/logout tiga role dan invite/recovery/reuse/expiry, 4 lulus pada port 3102. Uji public signup di-skip karena provider masih mengizinkannya; skip berarti penerimaan belum terpenuhi.
- Pengujian token menggunakan link yang dihasilkan Auth lalu dibuka langsung oleh browser fixture. Ini membuktikan callback/TTL, bukan email sampai inbox.
- Budget email: 5 allowed, 1 blocked, window 15 menit; anonim tidak dapat memutasi budget; tidak ada email dikirim saat uji tersebut.
- Script bootstrap admin awal ditolak EAUTH sebelum perubahan akun. Admin manusia belum dibuat/diundang; akun admin fixture tersedia untuk pengujian saja.
- Bukti: docs/evidence/fase-03/results.md, login.png dan accounts.png. Screenshot tanpa sandi/token; akun daftar sintetis. Secret fixture tetap ignored.

## Penghambat pada pemeriksaan sebelumnya (terselesaikan)

1. **Selesai:** setelah koreksi alamat email oleh pengguna, SMTP verify berhasil; tidak perlu mengubah App Password berdasarkan hasil ini.
2. **Selesai:** public signup pada Supabase Auth sudah nonaktif; uji pendaftaran tanpa undangan ditolak (1 passed).
3. Jalankan bootstrap admin pada email yang ditetapkan pengguna, uji email undangan dan reset sampai diterima; owner memilih sandinya sendiri. SMTP accepted belum menjadi bukti inbox diterima.

Catatan historis sebelum verifikasi email: F03-04/F03-05 belum dicentang. Fase 04–11 belum dimulai; tidak melewati gerbang akun nyata yang belum terpenuhi. Persetujuan menjalankan fase berikutnya sudah tersedia, sehingga tidak perlu meminta izin implementasi lagi setelah prasyarat beres.

## Pemeriksaan ulang setelah pengguna memperbaiki konfigurasi

- Aplikasi dijalankan kembali pada 127.0.0.1:3000 memakai .env.local. Halaman /login HTTP 200.
- Supabase HTTP 200, invite-only=true, PostgreSQL TLS berhasil (8 tabel public).
- Uji tests/e2e/signup.spec.ts yang sebelumnya di-skip kini dijalankan dan lulus (1 passed).
- SMTP tetap EAUTH SMTP 535. EMAIL_USER lolos format tanpa spasi luar, host Gmail/port valid, bentuk App Password valid. Tidak ada file .env lain yang menimpa; nilai efektif berasal dari .env.local. Nilai rahasia tidak dicetak dan tidak diubah.
- Pengiriman email dan bootstrap admin belum diulang karena autentikasi SMTP belum berhasil.

## Pemeriksaan setelah koreksi alamat email

- Pengguna mengoreksi alamat email pada konfigurasi privat. Pemeriksaan scripts/check-services.mjs selesai dengan exit 0.
- Supabase HTTP 200, invite-only=true, konfigurasi public/admin/database tersedia, dan autentikasi SMTP berhasil.
- Tidak ada email dikirim. Hasil ini menutup kegagalan autentikasi SMTP 535 pada pemeriksaan sebelumnya, tetapi belum membuktikan penerimaan email atau bootstrap admin awal.

## Penutupan fase

- Bootstrap pada alamat pengguna yang dikoreksi berhasil: akun admin aktif dan SMTP accepted. Parameter audit SQL yang ambigu (42P08) diperbaiki dengan cast UUID eksplisit, lalu retest lulus.
- Gmail terhubung menunjukkan undangan admin ada di INBOX. Sandi admin manusia dipilih pemilik melalui tautan, tidak disimpan oleh pengembang.
- scripts/test-email-delivery.mjs mengundang alias sintetis lewat UI admin. Email undangan dan pemulihan masing-masing diterima INBOX, tautan dibuka lewat aplikasi, set sandi, login, dan reuse ditolak. Kredensial/link uji hanya di .test-secrets yang ignored.
- Migrasi 0007: budget login persisten per HMAC email, 10 permintaan/15 menit, semua percobaan termasuk login sukses dihitung. Uji 10 allowed, 1 blocked, akses anonim RPC ditolak. Pemanggilan Auth langsung tetap mengikuti batas provider. Dokumentasi provider: https://supabase.com/docs/guides/auth/rate-limits ; angka default provider bukan audit konfigurasi project.
- Lint/typecheck, 13 unit, serta uji integrasi database 10 kelompok lulus setelah perubahan. Bukti email terperinci di docs/evidence/fase-03/results.md.
- F03-01 sampai F03-07 dicentang; lanjut Fase 04.

- Konfirmasi pengguna: email admin diterima dan sandi berhasil dibuat.
