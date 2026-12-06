# Rencana penyelesaian rilis pertama sampai 100 persen

Tanggal: 19 Oktober 2026, Asia/Jakarta. Status: **Dikerjakan; Fase 12–13 dan 14A selesai; Fase 14 sebagian (7/9 tugas); Fase 18–19 menunggu prasyarat; Fase 15–17 ditunda**. Checklist yang dicentang didukung laporan dan bukti fase; tugas terbuka serta persetujuan operasi tetap mengikuti keadaan sebenarnya.

Dasar: [PRD](../PRD_Sistem_Tiket_Insiden_Siber_Kampus.md), [status Target A](STATUS.md), [gap rilis](RELEASE-GAPS.md), dan [perubahan UI terbaru](../UI-REDESIGN.md).

Tambahan 19 Oktober 2026: [Fase 14A — Perbaikan dashboard pelapor dan batas informasi](phases/FASE-14A.md) **selesai pada development (6/6 tahap)**. Fase tambahan ini tidak mengubah hasil fase sebelumnya atau penundaan Fase 15–17.

## 1. Arti selesai 100 persen

Target A Fase 00–11 sudah selesai untuk demo. Rencana lanjutan ini menyelesaikan **seluruh P0 rilis pertama, AT01–AT19, dan gerbang operasi/penerimaan PRD**. Fitur P1/P2 seperti ekspor, email pembaruan, realtime, SSO, SIEM dan AI tetap backlog; tidak diperlukan untuk angka 100 persen rilis pertama. Diagram status sederhana yang sudah dibuat tetap dipakai.

Kondisi awal: 13 AT tercatat lulus, 5 sebagian, 1 belum diuji. Estimasi 82 persen berasal dari bobot lulus=1, sebagian=0,5, belum=0. Bukti tersebut terutama dari 18 Oktober; perubahan UI lokal masih memerlukan regresi bisnis penuh. Pemeriksaan 19 Oktober: lint, typecheck dan 15 unit lulus.

Syarat akhir:

- Semua kebutuhan P0 dipetakan ke implementasi dan bukti; lulus AT saja tidak menutup rincian FR/NFR yang belum terpenuhi.
- Seluruh 19 AT lulus pada versi aplikasi dan konfigurasi kandidat rilis yang sama; tidak ada pengujian wajib yang dilewati.
- Tidak ada temuan terbuka yang memungkinkan akses tanpa hak, eskalasi role, kehilangan data atau alur utama terputus.
- Backup DB dan objek, restore, beban, keamanan deployment, email, prosedur operasi dan pilot dibuktikan.
- Pengelola menerima hasil dan keputusan rilis tercatat. Bagian yang membutuhkan manusia tetap terbuka sampai benar-benar dilakukan.

## 2. Urutan pelaksanaan

| Fase | Fokus | Keluaran utama | Prasyarat |
| --- | --- | --- | --- |
| 12 | Pastikan baseline UI terbaru stabil | Regresi build terbaru dan daftar selisih final | Kode dan fixture lokal tersedia |
| 13 | Lengkapi antrean, daftar pelapor dan metrik | FR06/13 lengkap, AT13 ditutup | Fase 12 lulus |
| 14 | Tutup gap akun, pesan, keamanan dan audit | Kontrol abuse, audit lengkap, startup aman | Fase 13; keputusan awal operasi dicatat |
| 14A | Sederhanakan dashboard pelapor dan batasi informasi operasional | Daftar pribadi lebih mudah ditemukan, filter P0 dan isolasi data tetap teruji | Baseline lokal Fase 13–14 tersedia; tidak menunggu penutupan gap operasional Fase 14 |
| 15 | Backup dan latihan restore | DB+Storage pulih, AT17 ditutup | Fase 14; staging/target restore tersedia |
| 16 | Regresi final, beban dan aksesibilitas | AT16 dan seluruh regresi lulus | Fase 15; lingkungan beban terisolasi |
| 17 | Verifikasi lingkungan deployment | Kandidat rilis HTTPS, SMTP, monitoring dan rollback teruji | Fase 16; akses hosting/domain |
| 18 | Pilot dan perbaikan hasil pengguna | 10 peserta, 20 tiket uji, survei dan retest | Fase 17; peserta/pengelola siap |
| 19 | Audit kelulusan dan serah terima | 19/19 AT, seluruh P0, keputusan rilis dan panduan operator | Fase 18 dan semua gerbang lulus |

Persiapan lingkungan dan jadwal peserta dapat dilakukan pengguna sejak Fase 12 agar fase berikutnya tidak menunggu akses. Estimasi waktu kalender ditetapkan setelah akses staging, target restore, hosting dan jadwal peserta diketahui; rencana ini tidak menjanjikan tanggal selesai tanpa prasyarat tersebut.

**Arahan pengguna 19 Oktober 2026:** Fase 15–17 ditunda. Pelaksanaan saat ini memprioritaskan Fase 12–14. Fase 15–17 tidak ditandai lulus; persiapan dokumen Fase 18–19 dapat dilakukan, sedangkan pilot, deployment dan kelulusan produksi menunggu prasyarat sebenarnya.

## 3. Fase 12 — Baseline UI terbaru

- [x] F12-01 Inventarisasi diff lokal, file baru, commit dan bukti UI. Pertahankan perubahan pengguna; jangan reset, menghapus, atau memasukkan semuanya ke satu commit tanpa pemeriksaan.
- [x] F12-02 Jalankan lint, typecheck, unit dan build terbaru. Jalankan pengujian redesign serta seluruh alur bisnis pada build tersebut, memakai context per role dan akun sintetis.
- [x] F12-03 Perbarui selector/test yang terdampak desain tanpa mengurangi assertion izin, transaksi atau persistensi. Pastikan menu mobile, keyboard, error dan field wajib tetap bekerja.
- [x] F12-04 Rekonsiliasi PRD dan RELEASE-GAPS dengan kode aktual. Catat build ID/commit, lingkungan, tanggal, hasil dan temuan; arsipkan bukti baru tanpa menimpa Fase 00–11.
- [x] F12-05 Perbaiki temuan penghambat, retest dan simpan perubahan yang sudah diperiksa secara terpisah. Catat kebutuhan konfigurasi staging dan target restore; penyediaannya ditunda bersama Fase 15–17 sesuai arahan pengguna.

**Selesai jika:** alur login → laporan bergambar → triase → proses → selesai → hasil pelapor, reopen, akses negatif dan restart lulus pada UI terbaru. Temuan kegagalan tidak disamarkan sebagai kelulusan versi lama.

## 4. Fase 13 — Daftar, antrean dan metrik sesuai PRD

- [x] F13-01 Tambahkan pencarian/filter pada daftar pelapor dengan pembatasan pemilik tetap di query/RLS. Pertahankan filter ketika berpindah halaman.
- [x] F13-02 Gunakan pagination default 20, maksimum 100, tervalidasi server. Selaraskan RPC/query, seluruh pemanggil, perhitungan halaman, URL dan fixture/test yang masih mengasumsikan 10.
- [x] F13-03 Jadikan antrean aktif sebagai tampilan awal sesuai PRD; Selesai/semua tersedia melalui filter. Pertahankan prioritas triase dan urutan terlama yang stabil.
- [x] F13-04 Lengkapi statistik status, urgensi, kategori, belum ditugaskan dan tiket aktif milik TI. Kartu membuka filter terkait; periode serta zona waktu terlihat dan angka mengikuti cakupan yang sama.
- [x] F13-05 Tampilkan tiket petugas nonaktif dalam kebutuhan pengalihan admin secara otomatis lewat query/filter yang sesuai. Jangan mengganti petugas atau menghapus penugasan historis diam-diam.
- [x] F13-06 Uji data lintas halaman, total, urutan, kombinasi filter, hasil kosong/error, batas halaman dan pembacaan lintas pelapor. Gunakan query/agregasi yang sudah ada, hindari query per baris.

**Selesai jika:** FR06/FR13 lengkap dan AT13 lulus di browser serta DB, termasuk statistik saat dataset lebih besar daripada satu halaman.

## 5. Fase 14 — Akun, pesan, pembatasan dan audit

- [x] F14-01 Uji guard admin aktif terakhir pada lingkungan terisolasi, termasuk dua perubahan role/nonaktif bersamaan. Buktikan minimal satu admin tetap aktif; jangan menonaktifkan admin manusia pada DB yang sedang dipakai.
- [x] F14-02 Lengkapi pembatas persisten sesuai usulan PRD: 5 login gagal per akun/IP dalam 15 menit, 10 tiket per pengguna/jam, 30 pesan per pengguna/10 menit. Nilai dapat dikonfigurasi; IP hanya dipercaya dari proxy yang dikonfigurasi. Uji konkurensi, jendela waktu, batas N/N+1 dan isolasi identitas.
- [ ] F14-03 Pastikan retry/idempotensi tidak membuat tiket/pesan/notifikasi ganda atau menghabiskan kuota bisnis dua kali. Audit konfigurasi limit Supabase Auth dan uji jalur Auth langsung; jangan menganggap limit Server Action otomatis melindungi endpoint provider.
- [x] F14-04 Lengkapi audit pelaku, objek, jenis, waktu, nilai sebelum/sesudah dan ID korelasi; tambah filter/pagination. Buktikan hanya admin membaca audit menyeluruh dan pengguna aplikasi tidak dapat mengedit/menghapusnya. Isi rahasia tidak dicatat.
- [x] F14-05 Lengkapi hubungan gambar susulan dengan pesan publik sesuai FR05/10, memakai reservasi/finalisasi yang ada. Metadata lama tetap sah; jangan mengarang hubungan pesan historis. Uji kegagalan lintas layanan, retry dan quota.
- [x] F14-06 Pastikan isi serta visibilitas pesan dapat ditinjau sebelum dikirim dan pelapor dapat meminta peninjauan melalui pesan setelah Selesai. Gunakan form yang ada; layar preview atau tombol baru hanya bila memang diperlukan untuk memenuhi kebutuhan tersebut.
- [x] F14-07 Validasi seluruh konfigurasi wajib runtime saat startup: URL/public key, key server, origin aplikasi dan SMTP. Pisahkan variabel CLI seperti DATABASE_URL dari kebutuhan proses web. Build tidak perlu menghubungi SMTP/DB; readiness koneksi diuji terpisah dan tidak menampilkan rahasia.
- [x] F14-08 Tinjau dependensi runtime/tooling, dukungan React/Next dan peer lint. Perbaiki temuan keamanan yang relevan dengan pengujian kompatibilitas; jangan memakai audit fix --force sebagai pengganti review.
- [ ] F14-09 Lengkapi panduan kategori/kontak layanan dan prosedur retensi berdasarkan keputusan pengelola. Siapkan inventaris/dry-run serta audit; jangan mengaktifkan hapus permanen data historis sebelum kebijakan, backup dan kewenangan jelas.

**Selesai jika:** AT02, AT15 dan bagian kode AT18 lulus; FR03/05/10/14, NFR03–05 terpenuhi; pembatas berlaku lintas proses dan jalur langsung diuji. Ketidakmampuan provider memenuhi usulan limit dicatat untuk penyelesaian teknis atau keputusan revisi PRD yang eksplisit, tidak ditutup diam-diam.

**Hasil 19 Oktober:** F14-01/02/04–08 lulus dalam scope kode/local development. F14-03 masih terbuka karena percobaan Auth langsung keenam belum dibatasi provider; F14-09 menunggu kebijakan final/kontak/jam. Pengguna menyatakan belum ditetapkan dan meminta data dipertahankan. Inventaris dry-run tersedia; penghapusan tidak diaktifkan. Lihat [laporan Fase 14](phases/FASE-14.md). Fase 18–19 hanya dipersiapkan lewat template, belum dilaksanakan.

### Tambahan: Fase 14A — Perbaikan dashboard pelapor

Rincian urutan, enam tahap, batas perubahan dan bukti tersedia di [laporan Fase 14A](phases/FASE-14A.md). Halaman pribadi diringkas, filter FR06 dan metrik FR13 dipertahankan, metadata operasional dibatasi melalui migrasi 0020 berdasarkan sesi, dan nilai form diselaraskan dengan URL drilldown. Validasi: 41 skenario browser, 23 unit, 14 kelompok integrasi DB serta lint/TypeScript/build lulus. Riwayat awal tetap identik; data QA tambahan dipertahankan. [Panduan cek langsung](UJI_MANUAL_DASHBOARD_PELAPOR.md) tersedia. Checklist tambahan dicatat terpisah dari tugas Fase 14; penerimaan manusia dan gerbang produksi tetap terbuka.

## 6. Fase 15 — Backup dan restore nyata

- [ ] F15-01 Siapkan staging dan target restore terpisah dengan data sintetis. Catat akses operator, lokasi backup, kapasitas, jadwal dan perlindungan rahasia sesuai fasilitas layanan yang benar-benar tersedia.
- [ ] F15-02 Cadangkan database beserta skema/grants/RLS/migrasi, objek Storage dan manifest jumlah/checksum. Sertakan akun Auth atau prosedur pemulihan identitas yang tetap menjaga ownership dan role.
- [ ] F15-03 Pulihkan ke target terpisah. Cocokkan tiket, pesan publik/internal, event, notifikasi, audit, akun/ownership, serta metadata dengan objek gambar; checksum/ukuran berkas harus cocok.
- [ ] F15-04 Login sebagai tiga role di hasil restore. Buktikan akses sah berfungsi dan akses lintas pengguna/anonim tetap ditolak; jangan hanya menghitung row atau file.
- [ ] F15-05 Ukur RPO maksimal 24 jam dan RTO maksimal 4 jam; catat titik backup, waktu kejadian simulasi, awal/akhir restore dan kelengkapannya. Satu restore cepat tidak membuktikan jadwal backup; verifikasi jadwal dan hasil job juga.
- [ ] F15-06 Jadwalkan backup dan cleanup lampiran pending yang terlacak, uji kegagalan/retry/peringatan, lalu tulis runbook pemulihan. Latihan tidak menimpa database atau objek pengguna aktif.

**Selesai jika:** AT17/NFR11 lulus dengan DB dan berkas benar-benar pulih, akses diuji, target waktu terukur dan prosedur dapat diikuti operator.

## 7. Fase 16 — Regresi, beban dan aksesibilitas

- [ ] F16-01 Jalankan ulang seluruh AT01–AT19 yang dapat diuji teknis pada build kandidat yang sama; sertakan izin langsung, konflik, rollback, upload, retry, notifikasi, startup negatif dan restart. Bukti restore Fase 15 menggunakan versi yang kompatibel; ulangi bila skema berubah.
- [ ] F16-02 Siapkan 1.000 akun dan 10.000 tiket sintetis pada lingkungan beban khusus. Seed tidak mengirim email massal, memakai manifest sendiri dan tidak mencampur data insiden nyata.
- [ ] F16-03 Uji 50 pengguna aktif bersamaan dengan campuran baca/mutasi sesuai distribusi yang dicatat. Ukur minimal 500 request setelah pemanasan: P95 daftar/detail <=2 detik, mutasi tanpa upload <=3 detik, kegagalan server tak terencana <1 persen.
- [ ] F16-04 Bedakan validasi/penolakan akses yang diharapkan dari error tak terencana; ukur polling dan fan-out notifikasi. Jangan mematikan limit untuk menyatakan skenario aplikasi normal lulus. Profiling internal terpisah diberi label.
- [ ] F16-05 Uji 360/768/1280 serta desktop lebar, Chromium/Firefox/WebKit yang relevan, keyboard, fokus, label, pesan error, kontras dan pembaca layar. Rekam browser, perangkat dan keterbatasan cakupan.
- [ ] F16-06 Perbaiki bottleneck/bug yang terukur, ulangi uji yang terdampak dan satu alur inti. Jika perubahan memengaruhi skema/persistensi atau konfigurasi lingkungan, retest bukti terkait.

**Selesai jika:** AT16/NFR06–10 dan regresi lulus. Angka performa berasal dari pengukuran, bukan screenshot atau prediksi kapasitas.

## 8. Fase 17 — Lingkungan deployment dan operasi

- [ ] F17-01 Pilih lingkungan tujuan milik pengguna; siapkan kandidat rilis pada staging yang mewakili produksi. Gunakan domain/HTTPS, secrets runtime, callback allowlist dan APP_URL yang sesuai origin sebenarnya.
- [ ] F17-02 Uji undangan/reset sampai inbox pada konfigurasi tujuan, link salah/reuse/expiry, cookie/sesi, logout, header/cache privat, download bukti, akun nonaktif dan startup/readiness negatif.
- [ ] F17-03 Pastikan deployment pengguna nyata tidak memuat akun/tiket fixture atau akses demo. Fixture hanya tersedia pada lingkungan uji; pemisahan menggunakan konfigurasi/proses provisioning, bukan reset otomatis DB aktif.
- [ ] F17-04 Aktifkan log aman dengan ID korelasi, pemantauan error/kapasitas, backup gagal, orphan cleanup dan kegagalan notifikasi. Uji cara operator menerima dan menindaklanjuti peringatan.
- [ ] F17-05 Uji rollback aplikasi/migrasi yang kompatibel serta prosedur gangguan. Jangan menganggap rollback build otomatis membatalkan migrasi atau mengembalikan objek yang terhapus.
- [ ] F17-06 Finalkan kontak, jam layanan, pengelola harian, eskalasi, lokasi data, retensi, kapasitas dan biaya bersama pengguna. Siapkan panduan pelapor/TI/admin dan operator.

**Selesai jika:** AT01/AT18/AT19 dan pemeriksaan keamanan/operasi lulus pada konfigurasi tujuan, termasuk email aktual. Penyediaan akses/layanan berbayar serta publikasi produksi mengikuti keputusan pengguna; penulisan rencana ini tidak menjalankan deployment.

## 9. Fase 18 — Pilot pengguna

- [ ] F18-01 Pengguna/pengelola menyiapkan minimal 10 peserta dari pelapor, TI dan admin beserta waktu pengujian. AI menyediakan skenario, instruksi, formulir dan cara mencatat temuan.
- [ ] F18-02 Peserta menjalankan minimal 20 tiket uji sintetis pada staging/pilot terkontrol, meliputi pelaporan, gambar, claim, triase, pesan, penyelesaian, hasil, reopen dan akses sesuai role.
- [ ] F18-03 Catat penyelesaian tugas, kesulitan, bug dan survei; target kemudahan penggunaan rata-rata minimal 4/5. Peserta serta hasil yang belum ada tidak boleh diganti akun bot atau diisi AI.
- [ ] F18-04 Prioritaskan/perbaiki temuan, retest teknis dan mintakan peserta mengulang skenario yang relevan. Temuan akses/data/alur utama menghalangi rilis sampai ditutup.
- [ ] F18-05 Pengelola dan perwakilan menerima hasil serta mencatat keputusan sebenarnya. Jika target survei/pilot belum tercapai, fase tetap terbuka dan rencana perbaikan diperbarui.

**Selesai jika:** bukti peserta, 20 tiket, hasil survei, perbaikan/retest dan keputusan pengelola tersedia. Pilot tidak perlu memakai insiden sensitif sungguhan.

## 10. Fase 19 — Audit akhir dan serah terima

- [ ] F19-01 Rekonsiliasi seluruh FR/NFR P0 dan AT01–AT19 dengan bukti build/lingkungan final. Tidak ada status sebagian, belum diuji, atau pengujian wajib yang dilewati. Jika rilis berubah sesudah pengujian, ulangi cakupan yang relevan.
- [ ] F19-02 Tutup RELEASE-GAPS/ISSUES yang benar-benar selesai; sisakan P1/P2 pada backlog terpisah. Catat pengecualian atau perubahan PRD yang telah disepakati, tanpa menurunkan syarat penerimaan hanya untuk menaikkan persentase.
- [ ] F19-03 Perbarui setup, panduan pengguna/operator, migrasi, backup/restore, rollback, change log, board sync dan laporan uji. Jangan menyatakan board eksternal diedit jika tidak diakses.
- [ ] F19-04 Buat release yang dapat ditelusuri ke commit/build, migrasi dan konfigurasi; pindai rahasia pada source/bundle/artefak. Kunci kandidat yang telah diterima pengelola.
- [ ] F19-05 Catat keputusan pembukaan produksi, operator dan jendela rilis; laksanakan hanya sesuai otorisasi lingkungan tujuan. Jalankan smoke test pascarilis dan verifikasi monitoring/backup.
- [ ] F19-06 Serahkan kepemilikan serta akses operator secara privat. Jadwalkan peninjauan harian selama dua minggu pertama pascarilis sesuai PRD; hasil observasi dicatat tersendiri, tidak dianggap selesai saat jadwal dibuat.

**Selesai rilis pertama:** seluruh P0/19 AT lulus, pilot diterima, layanan serta prosedur operasi siap, keputusan rilis dan serah terima nyata tersedia. Progres akademik IBM/refleksi pribadi tetap dilaporkan dari bukti manusia, bukan bagian kelulusan teknis aplikasi.

## 11. Keterlacakan kriteria penerimaan

| Kriteria | Fase penutupan / verifikasi |
| --- | --- |
| AT01, AT03–AT12, AT14, AT19 yang sebelumnya lulus | Regresi 12, 16; layanan tujuan 17; audit final 19 |
| AT02 — admin terakhir/nonaktif | 14, regresi 16 dan verifikasi akhir 19 |
| AT13 — pencarian/filter/pagination/metrik | 13, regresi/performa 16 |
| AT15 — audit aktual dan tidak dapat dimutasi | 14, regresi 16 |
| AT16 — layar/keyboard/beban/latensi/error | 16 |
| AT17 — restore database dan objek | 15, retest bila perubahan mengharuskan |
| AT18 — konfigurasi/startup dan demo produksi | 14, lingkungan tujuan 17 |
| P0 di luar rincian AT: limit, retensi, operasi, penerimaan | 14–19, harus memiliki bukti tersendiri |

## 12. Yang perlu disiapkan pengguna

| Kebutuhan | Kapan dibutuhkan | Bagian yang dikerjakan AI |
| --- | --- | --- |
| Project/lingkungan staging khusus dan target restore terpisah, izin serta kapasitas/anggaran | Disiapkan sejak 12; wajib sebelum 15–16 | Script, konfigurasi, seed, backup/restore dan uji; tidak memakai DB aktif untuk beban/restore |
| Hosting/domain/akses deployment dan email tujuan yang bisa diperiksa | Sebelum 17 | Konfigurasi aplikasi, readiness, callback, uji email dan dokumen operasi |
| Pengelola, kontak/jam layanan/eskalasi, retensi, lokasi data dan keputusan biaya | Sebelum 14–17 selesai | Daftar keputusan, implementasi dari kebijakan yang disepakati dan panduan operator |
| Minimal 10 peserta tiga role, waktu pilot, survei dan penerimaan | Dijadwalkan sejak awal; wajib pada 18 | Skenario, formulir, analisis temuan dan perbaikan |
| Pemegang keputusan rilis serta operator harian | Sebelum 19 | Paket release, bukti, runbook dan serah terima |

Gunakan konfigurasi privat untuk akses; jangan kirim password, secret key atau token ke laporan/chat. Kode Fase 12–14 dapat diselesaikan lebih dahulu sejauh tidak bergantung pada keputusan yang belum tersedia. Fase layanan/pilot yang prasyaratnya belum tersedia tetap berstatus menunggu, bukan dipaksa selesai.

## 13. Aturan laporan dan pengerjaan

Kerjakan satu fase sampai syarat selesainya terbukti sebelum menyatakan selesai dan melanjutkan fase bergantung. Gunakan komponen, query, RPC dan alat uji yang sudah ada; tambahkan hanya yang dibutuhkan gap. Migrasi maju menjaga data serta checksum lama. Tidak menghapus/reset data pengguna, tidak mengubah rahasia privat tanpa kebutuhan tugas, dan tidak menjalankan load test pada layanan pengguna aktif.

Untuk tiap fase, buat laporan pada docs/development/phases/FASE-NN.md dan bukti pada docs/evidence/fase-NN/. Simpan tanggal, commit/build, lingkungan, perintah, harapan/aktual, temuan, retest, durasi pengukuran dan kebutuhan pengguna yang masih terbuka. Perbarui STATUS, TEST-MATRIX, ISSUES dan RELEASE-GAPS berdasarkan bukti. Bukti privat tetap di lokasi ignored.

Tampilkan progres sebagai jumlah AT lulus/sebagian/belum dan gap P0/operasi yang terbuka. Estimasi persentase tidak menggantikan gerbang rilis. Dokumen rencana baru ini tidak mengubah 83 tugas Target A yang sudah selesai menjadi bukti penyelesaian Fase 12–19.
