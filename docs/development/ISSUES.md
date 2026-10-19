# Isu

| ID | Temuan | Status / tindak lanjut |
| --- | --- | --- |
| ENV-01 | Kode lama menganggap publishable key tidak tersedia karena hanya membaca anon key | Selesai Fase 01; kedua jenis public key didukung |
| ENV-02 | Konfigurasi privat belum memiliki DATABASE_URL dan kunci admin Auth; ps_db hanya password | Selesai; PostgreSQL TLS terverifikasi dan migrasi development terpasang |
| ENV-03 | PowerShell memblokir npm.ps1/npx.ps1 | Ditangani dengan npm.cmd dan CLI Node; kebijakan sistem tidak diubah |
| AUTH-01 | Login hanya demo; singleton server dan getSession sebagai identitas | Selesai untuk login/sesi; browser ketiga role dan production smoke lulus |
| SEC-01 | Profil dapat mengubah role sendiri; metadata pengguna menjadi role | Selesai Fase 02; trigger role aman dan direct update/RLS diuji dengan token pengguna biasa |
| DATA-01 | Mutasi Partial<Ticket>, event terpisah, Server Action memakai profil hasil render | Selesai Fase 04/06/07/10; RPC khusus, identitas per aksi, konflik/rollback/regresi produksi lulus |
| FILE-01 | Bucket bukti publik dan helper mengembalikan URL publik | Selesai Fase 05/10; decode, metadata, finalisasi, quota dan penolakan akses langsung lulus |
| VIEW-01 | Query menelan error menjadi kosong/nol; total hanya halaman; filter UI belum terhubung | Selesai Fase 06/08/10; filter/count nyata dan fault query/recovery lulus |
| MSG-01 | Pesan ditimpa dan catatan tidak memiliki visibilitas | Selesai Fase 07/10; pesan append-only dan visibilitas RLS/UI lulus |
| AUTH-02 | Settings Auth development menunjukkan pendaftaran publik masih aktif | Selesai setelah perbaikan pengguna; invite-only=true dan signup API terlarang lulus |
| MAIL-01 | SMTP verify ditolak EAUTH SMTP 535 | Selesai setelah pengguna mengoreksi alamat email; SMTP verify berhasil. Inbox undangan/reset dan bootstrap lulus Fase 03; pemilik mengonfirmasi set sandi |
| TOOL-01 | Audit development dependencies 9 temuan; sebagian plugin lint belum mendeklarasikan ESLint 10 | Terbuka; pemeriksaan runtime 0 temuan dan lint aktual lulus; lihat laporan Fase 01 |
| AUTH-03 | Sinyal redirect action tertangkap sebagai kegagalan form | Selesai; action mengembalikan tujuan internal, login/logout tiga role lulus ulang |
| AUTH-04 | Guard trigger invite mengandalkan metadata yang belum tersedia pada initial insert Auth | Selesai lewat migrasi maju 0006; undangan/reset valid kembali lulus. Public signup tetap ditangani pengaturan provider |

| AUTH-05 | Bootstrap audit gagal 42P08 pada parameter UUID/text | Selesai; cast eksplisit dan bootstrap/email accepted lulus retest |

| NOTIF-01 | SQL 42702 pada alias target notifikasi | Selesai; migrasi maju 0014 dan integrasi replay/penerima lulus |

| APP-10-01 | Coba lagi tidak mengambil ulang data server | Selesai; retry API Next, fault terkontrol/recovery lulus |
| APP-10-02 | Penugasan nonaktif terlabel kosong | Selesai; nama/nonaktif dipertahankan, tujuan assign aktif saja; UI dan pencabutan sesi lulus |

Temuan harness/config dan semua retest Fase 10 ada di docs/evidence/fase-10/findings.md.


Fase 13: asumsi pagination10 dan gap statistik/filter ditutup. Ketergesaan assertion navigasi harness serta inferensi tipe kartu diperbaiki; retest lulus (phases/FASE-13.md).


## Pembaruan Fase 14

| ID | Temuan | Status |
| --- | --- | --- |
| AUTH14-OPEN | Limit app5 gagal berlaku, endpoint provider langsung keenam masih400 | Terbuka; konfigurasi provider/keputusan PRD eksplisit diperlukan, lihat SECURITY-OPERATIONS.md |
| OPS14-OPEN | Retensi/kontak/jam belum ditetapkan | Pengguna meminta mempertahankan data; inventaris count-only/audit tersedia, tanpa penghapusan |
| TOOL14-OPEN | Tooling9 temuan/peer/React 18 deprecation | Review DEPENDENCY-REVIEW.md; runtime 0, Recharts dihapus; bukan klaim audit bersih |

AT02/AT15/kodeAT18 selesai Fase 14 development. Detail temuan harness dan retest: evidence/fase-14/findings.md.
