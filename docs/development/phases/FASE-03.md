# Hasil Fase 03

- Status: Sebagian
- Tanggal: 17 Oktober 2026
- Prasyarat: Fase 02 selesai; enam akun fixture nyata tersedia.
- Tujuan: login/password, sesi/role aktif, undangan/aktivasi/reset, admin awal dan pengelolaan akun minimum.
- Kendala akhir: SMTP verify EAUTH SMTP 535; public signup di Supabase masih aktif. Kehadiran konfigurasi tidak dianggap koneksi/pengiriman berhasil.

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

## Penghambat sebelum fase berikutnya

1. Perbarui App Password dari akun Google yang sama dengan EMAIL_USER pada environment privat, lalu buktikan SMTP verify berhasil.
2. Nonaktifkan public signup pada Supabase Auth. Uji pendaftaran tanpa undangan harus ditolak.
3. Jalankan bootstrap admin pada email yang ditetapkan pengguna, uji email undangan dan reset sampai diterima; owner memilih sandinya sendiri. SMTP accepted belum menjadi bukti inbox diterima.

F03-04/F03-05 belum dicentang. Fase 04–11 belum dimulai; tidak melewati gerbang akun nyata yang belum terpenuhi. Persetujuan menjalankan fase berikutnya sudah tersedia, sehingga tidak perlu meminta izin implementasi lagi setelah prasyarat beres.
