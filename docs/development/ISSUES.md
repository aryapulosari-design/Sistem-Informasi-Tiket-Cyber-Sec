# Isu

| ID | Temuan | Status / tindak lanjut |
| --- | --- | --- |
| ENV-01 | Kode lama menganggap publishable key tidak tersedia karena hanya membaca anon key | Selesai Fase 01; kedua jenis public key didukung |
| ENV-02 | Konfigurasi privat belum memiliki DATABASE_URL dan kunci admin Auth; ps_db hanya password | Kehadiran kedua variabel kini terdeteksi; koneksi DB masih perlu diverifikasi |
| ENV-03 | PowerShell memblokir npm.ps1/npx.ps1 | Ditangani dengan npm.cmd dan CLI Node; kebijakan sistem tidak diubah |
| AUTH-01 | Login hanya demo; singleton server dan getSession sebagai identitas | Terbuka; Fase 01/03 |
| SEC-01 | Profil dapat mengubah role sendiri; metadata pengguna menjadi role | Terbuka; Fase 02 |
| DATA-01 | Mutasi Partial<Ticket>, event terpisah, Server Action memakai profil hasil render | Terbuka; Fase 02/04/06/07 |
| FILE-01 | Bucket bukti publik dan helper mengembalikan URL publik | Terbuka; Fase 05 |
| VIEW-01 | Query menelan error menjadi kosong/nol; total hanya halaman; filter UI belum terhubung | Terbuka; Fase 06/08 |
| MSG-01 | Pesan ditimpa dan catatan tidak memiliki visibilitas | Terbuka; Fase 07 |
| AUTH-02 | Settings Auth development menunjukkan pendaftaran publik masih aktif | Terbuka; nonaktifkan sebelum validasi Fase 03 |
| MAIL-01 | SMTP verify ditolak EAUTH | Terbuka; pengguna diminta memperbaiki konfigurasi privat |
| TOOL-01 | Audit development dependencies 9 temuan; sebagian plugin lint belum mendeklarasikan ESLint 10 | Terbuka; pemeriksaan runtime 0 temuan dan lint aktual lulus; lihat laporan Fase 01 |
