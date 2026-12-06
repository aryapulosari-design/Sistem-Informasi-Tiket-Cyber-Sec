# Fase 14A — Perbaikan dashboard pelapor dan batas informasi

Tanggal rencana dan penyelesaian: 19 Oktober 2026, Asia/Jakarta. Status: **Selesai pada development**. Progres implementasi fase ini: **6/6 tahap selesai**.

Dasar: [PRD](../../PRD_Sistem_Tiket_Insiden_Siber_Kampus.md), [rencana induk](../RENCANA_PENYELESAIAN_100_PERSEN.md), dan [status pengembangan](../STATUS.md). Baseline kode saat rencana dibuat: `05e079b`.

Fase tambahan ini menindaklanjuti evaluasi halaman `/lapor/dashboard`. Pengerjaannya dapat dilakukan pada baseline lokal sekarang; tidak menunggu staging atau keputusan retensi. Fase ini tidak menutup dua tugas Fase 14 yang masih terbuka. Fase 15–17 tetap ditunda, dan penomoran fase lama dipertahankan.

## 1. Masalah dan sasaran

Dashboard pelapor memakai komponen antrean bersama TI/admin. Dua grafik status, rincian urgensi/kategori, serta seluruh filter tampil sebelum daftar laporan. Akibatnya, mahasiswa sulit menemukan laporan sendiri dan melihat istilah operasional seperti **Perlu pengalihan** serta status akun petugas.

Hasil pemeriksaan sebelumnya pada akun **QA pelaporA** menunjukkan 149 tiket memang milik akun itu, termasuk 117 fixture pagination. Ringkasannya: 135 Diterima, 6 Diproses, 8 Selesai. Sebanyak 16 tiket milik pelapor lain tidak ikut terbaca. Pesan/event internal dan audit tidak terlihat pada pemeriksaan tersebut. Ini baseline untuk pengujian ulang, bukan bukti bahwa seluruh aplikasi sudah diaudit atau fase ini sudah lulus.

Sasaran akhir: pelapor segera menemukan tombol membuat laporan, ringkasan status pribadi, pencarian, dan daftar laporannya. Informasi penanganan publik tetap tersedia; kontrol operasional petugas berada pada area TI/admin.

## 2. Keputusan tampilan dan batas perubahan

| Bagian | Tampilan pribadi `/lapor/dashboard` | Area operasional TI/admin |
| --- | --- | --- |
| Aksi utama | Tombol Buat Laporan | Tetap mengikuti dashboard masing-masing |
| Ringkasan | Empat kartu ringkas: Total laporan, Diterima, Diproses, Selesai; angka dari seluruh hasil filter milik pengguna | Statistik operasional dan drilldown dipertahankan |
| Grafik dan rincian agregat | Hapus dua grafik status serta panel rincian urgensi/kategori dari tampilan pribadi | Grafik dan rincian yang sudah ada dipertahankan |
| Filter utama | Pencarian nomor/judul dan status | Filter operasional tetap tersedia |
| Filter lanjutan | Urgensi, kategori, nama petugas, rentang tanggal, urutan, ukuran halaman; tetap dapat dipakai melalui panel yang bisa dibuka | Termasuk kebutuhan pengalihan dan penugasan aktif |
| Informasi petugas | Nama petugas yang terkait laporan sendiri; tanpa label akun nonaktif/kelayakan penugasan atau opsi Perlu pengalihan | Status petugas dan kebutuhan pengalihan sesuai hak akses |
| Isi laporan | Status, urgensi resmi, petugas, pesan, riwayat dan gambar yang bersifat publik untuk pemilik laporan | Informasi internal sesuai role |
| Notifikasi dan bantuan | Pembaruan pribadi; kontak/jam layanan dari konfigurasi, atau keterangan jujur bahwa belum ditetapkan | Perilaku sesuai role tetap dipertahankan |

Urutan halaman pribadi: **judul dan Buat Laporan → ringkasan status → pencarian/status dan Filter lanjutan → daftar laporan → pagination**. Periode dan zona waktu tetap terlihat dengan teks singkat. Pada layar kecil, daftar laporan mendahului panel bantuan/aktivitas.

Filter lanjutan otomatis terbuka jika filter di dalamnya sedang aktif. Mengubah pencarian/status tidak boleh diam-diam menghapus filter lanjutan yang sudah dipilih. Reset mengembalikan tampilan awal. Ukuran halaman tetap default 20 dan maksimum 100.

Tampilan pribadi juga dapat dibuka oleh akun TI/admin untuk laporan yang dibuatnya sendiri. Parameter komponen `own` menentukan tampilan pribadi, **bukan izin akses**. Identitas dari sesi dan RLS tetap menentukan data yang boleh dibaca. Menyembunyikan menu saja tidak cukup untuk membatasi respons server.

FR06 dan FR13 tetap wajib: semua filter P0 tersedia, angka sesuai keseluruhan hasil filter, kartu berangka positif membuka daftar yang cocok, serta filter bertahan saat pagination. Grafik FR15 merupakan P1; menghapus grafik dari halaman pribadi tidak menghapus metrik P0.

**Batas tetap:** tidak menghapus, mereset, atau menganonimkan tiket/akun/notifikasi historis, termasuk 149 tiket QA. Tidak mengubah tiga role, alur undangan, urgensi resmi, aturan reopen, pesan internal, autentikasi, atau hak akses gambar. Tidak menambah pendaftaran publik. Tidak mengarang kontak/jam layanan. Tidak menambah dependensi untuk penyederhanaan ini.

## 3. Urutan pengerjaan

Kerjakan tahap berikut secara berurutan. Setelah keluaran dan pemeriksaannya tersedia, catat bukti dan centang tahap tersebut sebelum melanjutkan. Jika gagal, pertahankan catatan kegagalan dan hasil retest.

### Tahap 1 — Tetapkan baseline dan kontrak informasi

- [x] **F14A-01** Petakan tampilan pribadi, semua pemanggil komponen bersama, respons data, dan aturan akses sebelum mengubah kode.

Pekerjaan:

- Baca panduan Next.js lokal yang relevan sebelum menulis kode; periksa `Queue`, `OverviewCharts`, layout, panel aktivitas, query/RPC, validasi filter, serta test yang memakai komponen tersebut.
- Catat build/commit, role, jumlah laporan milik akun uji dan hasil pembanding yang diperlukan. Pisahkan data yang boleh ditampilkan, metadata operasional, dan data internal.
- Tetapkan cakupan respons untuk role pelapor berdasarkan sesi server, termasuk metadata petugas; periksa pengaruhnya pada perhitungan antrean TI/admin sebelum memilih perubahan terkecil.

Keluaran: tabel kontrak informasi dan baseline pengujian tanpa secret. Lulus jika seluruh pemanggil dan potensi perubahan akses/data sudah tercatat; tidak ada penghapusan data.

Hasil: [baseline aktual](../../evidence/fase-14a/baseline.json) mencatat 165 tiket, 149 milik pelaporA dan 2 milik pelaporB. Empat pemanggil Queue, komponen statistik, layout/aktivitas, validasi, RPC, RLS dan test terkait telah diperiksa. Kontrak role tercatat pada bukti; panduan Next.js lokal sudah dibaca. Snapshot ID/hash historis disimpan privat untuk pembandingan akhir.

### Tahap 2 — Sederhanakan halaman pribadi

- [x] **F14A-02** Terapkan urutan halaman dan pembagian filter pada bagian 2 memakai komponen yang sudah tersedia.

Pekerjaan:

- Ringkaskan kartu; hilangkan grafik dan panel rincian agregat hanya pada tampilan pribadi. Pertahankan badge status/urgensi resmi pada tiket.
- Tampilkan pencarian/status di depan, filter lengkap di panel lanjutan yang dapat dioperasikan dengan keyboard. Pertahankan nilai URL, validasi server, submit, reset, urutan dan pagination.
- Bedakan akun yang belum pernah melapor, hasil filter kosong, halaman di luar rentang, loading dan kegagalan memuat data. Akun kosong mendapat ajakan Buat Laporan; kegagalan tidak ditampilkan sebagai angka nol.

Keluaran: halaman pribadi yang lebih singkat tanpa kehilangan kemampuan FR06/FR13. Lulus jika daftar laporan tidak lagi didahului grafik/rincian agregat dan area operasional tetap berfungsi.

Hasil awal: TypeScript dan 1 skenario browser pribadi lulus pada server development lokal. Tiga ukuran layar, keyboard/fokus, panel otomatis terbuka, retensi filter saat panel ditutup, reset dan ketiadaan error JavaScript/hydration diperiksa. Screenshot tersedia di `docs/evidence/fase-14a/pelapor-{360,768,1280}.png` dan telah diperiksa visual. Regresi lintas role dan build final dilanjutkan pada Tahap 5.

### Tahap 3 — Batasi informasi operasional dan perjelas bantuan

- [x] **F14A-03** Selaraskan UI dan respons server agar pelapor menerima informasi publik yang diperlukan.

Pekerjaan:

- Hilangkan opsi Perlu pengalihan serta label akun nonaktif/kelayakan penugasan dari tampilan pelapor. Nama petugas yang terkait laporan sendiri tetap dapat digunakan untuk filter dan detail publik.
- Batasi metadata operasional pada respons yang dapat dipanggil role pelapor; gunakan role dari sesi, bukan `own` atau parameter URL. Uji permintaan langsung dengan token pelapor. Jika perlu perubahan DB, buat migrasi maju dan pertahankan perilaku perhitungan/kontrak yang dibutuhkan TI/admin.
- Pertahankan notifikasi publik pribadi dan tujuan tautannya. Gunakan kontak/jam layanan yang tersimpan; bila belum diisi, tampilkan bahwa informasi tersebut belum ditetapkan. Jangan mengubah isi historis atau menganggap kebijakan operasional sudah disahkan.

Keluaran: UI dan kontrak data selaras. Lulus jika pelapor tidak memperoleh metadata operasional yang dibatasi, sedangkan informasi penanganan publik dan kontrol TI/admin tetap tersedia.

Hasil: migrasi maju `0020_reporter_queue_privacy.sql` diterapkan tanpa perubahan baris bisnis. [Uji kontrak server](../../evidence/fase-14a/server-contract.json) lulus dengan dua pelapor, TI dan admin, masing-masing memakai `own=true/false`. Respons pelapor hanya memberi ID/nama petugas; filter internal `inactive/me` ditolak dan `needs_reassignment` tidak dikirim. Metadata serta filter operasional TI/admin tetap tersedia. Bantuan kosong menggunakan keterangan belum ditetapkan; isi notifikasi historis tidak diubah.

### Tahap 4 — Siapkan skenario uji yang aman

- [x] **F14A-04** Siapkan kondisi 0 laporan, 1 laporan dan lebih dari satu halaman tanpa merusak data yang sudah ada.

Pekerjaan:

- Gunakan fixture/harness proyek dan akun sintetis terpisah sesuai kebutuhan. Pembuatan fixture hanya melalui persiapan pengujian terkontrol pada lingkungan development yang diverifikasi; tidak ada seed otomatis saat aplikasi berjalan.
- Sediakan dua pelapor dengan kepemilikan berbeda, laporan dengan/tanpa petugas, serta kasus petugas nonaktif. Catat data yang dibuat dan jumlah awal/akhir; jangan mengubah akun admin manusia atau membersihkan riwayat QA lama.
- Simpan kredensial hanya di konfigurasi privat. Bukti dan screenshot tidak memuat sandi, token atau isi laporan nyata.

Keluaran: skenario dapat diulang dan kepemilikan data jelas. Lulus jika kondisi kosong tidak dibuat dengan menghapus tiket akun yang sudah ada.

Hasil: [persiapan fixture](../../evidence/fase-14a/fixtures.json) lulus. Script khusus `prepare-reporter-fixtures.mjs --development` memverifikasi project dan akun sintetis sebelum menulis. Tiga akun QA tambahan dipertahankan: pelapor kosong, pelapor satu laporan, serta TI nonaktif. Satu tiket dengan pesan/riwayat publik dan internal ditambahkan; kondisi banyak halaman memakai 149 tiket pelaporA yang sudah ada. Kredensial hanya di `.test-secrets/reporter-dashboard.json`; tidak ada email dikirim atau akun manusia diubah.

### Tahap 5 — Jalankan regresi UI, data dan izin

- [x] **F14A-05** Jalankan pemeriksaan pada satu versi aplikasi yang dicatat dan tutup seluruh kegagalan dalam cakupan fase.

| Area | Pemeriksaan wajib | Kriteria lulus |
| --- | --- | --- |
| Tata letak | Layar 360, 768 dan 1280 piksel; pencarian, panel lanjutan, daftar, notifikasi dan bantuan | Tidak ada overflow horizontal halaman; kontrol berlabel, fokus terlihat, panel bekerja dengan keyboard; daftar mendahului bantuan pada mobile |
| Kondisi data | 0, 1, lebih dari 20 laporan; filter tanpa hasil; halaman di luar rentang; kegagalan query | Pesan sesuai keadaan; tidak menampilkan laporan palsu atau menyamarkan error sebagai kosong |
| Filter dan pagination | Pencarian; semua filter FR06, kombinasi tanggal; 20/50/100; Berikutnya/Sebelumnya; URL langsung dan reset | Filter tidak hilang; default 20, batas 100 tervalidasi; hasil dan total sesuai data pemilik |
| Kartu status | Semua status dan filter aktif, termasuk dataset lintas halaman; klik kartu berangka positif | Angka cocok dengan seluruh hasil filter, bukan hanya halaman pertama; daftar tujuan cocok dengan angka |
| Batas role | Dua pelapor; URL tiket/gambar milik orang lain; RPC langsung termasuk `own=false`; pesan/event internal, audit dan metadata petugas | Akses yang dilarang ditolak/tidak mengembalikan data; pesan, riwayat dan gambar publik milik sendiri tetap dapat dibaca |
| TI/admin | Antrean, pengalihan, triase, statistik, filter, pagination serta halaman laporan pribadi TI/admin | Kontrol dan informasi operasional tetap tersedia pada role yang berhak; aturan mutasi tidak berubah |
| Browser dan kualitas kode | Test relevan yang sudah ada, test regresi perubahan, lint, typecheck dan build; browser bersih tanpa ekstensi | Tidak ada regresi, error JavaScript atau hydration dari aplikasi; assertion izin tidak dilonggarkan |

Keluaran: hasil aktual, identitas build, screenshot dan catatan retest. Pengujian layar/keyboard lokal ini bukan pengganti uji beban dan gerbang lengkap Fase 16 yang masih ditunda.

Temuan regresi awal: [laporan run awal](../../evidence/fase-14a/e2e-initial-failure.json) berhenti pada tahap reporter (4 lulus, 1 gagal). [Diagnosis](../../evidence/fase-14a/initial-filter-failure.json) membuktikan URL berubah ke Diterima tetapi select Status masih menampilkan Semua status setelah navigasi Link. Form GET bersama diberi key berdasarkan filter tervalidasi agar nilai awal field mengikuti URL; assertion reporter/TI diperkuat, termasuk kembali/maju. Retest dilakukan pada build produksi lokal baru; hasil awal tetap diarsipkan.

Hasil akhir Tahap 5: [ringkasan verifikasi](../../evidence/fase-14a/validation-summary.json) lulus pada build `2G2u5Yrq259wevbCFSicj`: 36 regresi browser + 5 tata letak (41 skenario berbeda), dua retest terarah, 23 unit dan 14 kelompok integrasi DB. Lint, TypeScript, build, validasi delapan pemakai penanda fase dan scan secret lulus. Test screenshot diperketat agar menunggu judul halaman sebelum memeriksa ketiadaan grafik; screenshot siap-data 1920 piksel dan akun kosong telah diperiksa visual. [Pembandingan data](../../evidence/fase-14a/preservation.json) membuktikan semua baris awal pada tujuh tabel tetap identik, konfigurasi kampus pulih, checksum migrasi dan isi fungsi cocok, serta injeksi kegagalan telah dilepas.

### Tahap 6 — Rekonsiliasi bukti dan serahkan hasil

- [x] **F14A-06** Perbarui dokumentasi berdasarkan hasil nyata dan sediakan skenario pemeriksaan langsung bagi pengguna.

Pekerjaan:

- Arsipkan bukti baru di `docs/evidence/fase-14a/` ketika pengujian benar-benar dilakukan; catat referensinya di dokumen ini. Jangan membuat laporan lulus sebelum hasil tersedia atau menimpa bukti fase lama.
- Sinkronkan status, perubahan, rencana induk dan gap yang terdampak. Tuliskan tugas terbuka jika ada; enam tahap ini merupakan tambahan, tidak mengubah bukti kelulusan fase sebelumnya.
- Berikan panduan cek web: login pelapor → periksa ringkasan → buat/buka laporan → gunakan filter lanjutan → pindah halaman → baca pembaruan; sertakan pemeriksaan singkat TI/admin. Catat tanggapan pengguna terpisah dari hasil tes otomatis.

Keluaran: laporan perubahan, bukti pengujian dan panduan cek yang dapat diikuti. Lulus jika hasil dapat ditelusuri dan status tidak mengklaim produksi 100 persen.

Hasil: laporan, rencana induk, STATUS, CHANGES, RELEASE-GAPS dan SETUP diselaraskan; [panduan cek langsung](../UJI_MANUAL_DASHBOARD_PELAPOR.md) memuat langkah serta teks latihan. Tautan relatif, encoding dan konsistensi tujuh dokumen diperiksa. Seluruh enam tahap ditutup berdasarkan bukti teknis; tanggapan/penerimaan pengguna tetap dicatat terpisah.

## 4. Peta berkas yang diperiksa saat implementasi

| Lokasi | Alasan |
| --- | --- |
| `src/components/queue.tsx`, `src/components/overview.tsx` | Urutan konten, kartu, grafik, filter, daftar dan pagination bersama |
| `src/components/layout/activity-panel.tsx`, layout dashboard dan halaman dashboard pelapor/TI/admin | Notifikasi, bantuan, urutan responsif dan pemanggil tampilan pribadi/operasional |
| `src/lib/db/incidents.ts`, `src/lib/queue-filter.ts`, tipe respons dan RPC pada `supabase-migrations/migrations/` | Kontrak data per role, filter, agregasi dan validasi; migrasi baru hanya jika diperlukan |
| `tests/e2e/queue.spec.ts`, `redesign.spec.ts`, `ui.spec.ts`, `hydration.spec.ts`, test izin/integrasi serta fixture terkait | Sesuaikan assertion yang terdampak dan tambahkan regresi yang membuktikan perilaku baru |
| Rencana induk, `STATUS.md`, `CHANGES.md`, `RELEASE-GAPS.md`, dokumen fase ini | Pelacakan hasil tanpa mengubah riwayat kelulusan |

Tidak semua berkas harus berubah. Periksa keterkaitannya dan ubah hanya yang diperlukan; gunakan runner serta pola pengujian proyek yang sudah ada.

## 5. Kriteria selesai dan posisi rilis

Fase 14A selesai apabila enam tahap dicentang berdasarkan bukti, halaman pribadi lebih ringkas, kemampuan wajib FR06/FR13 tetap tersedia, pembatasan data diuji melalui UI maupun permintaan langsung, dan area TI/admin tidak mengalami regresi. Tidak ada penghapusan data historis untuk menyederhanakan tampilan.

Pada awal penyusunan, implementasi belum dimulai. Hasil pelaksanaan kini dicatat di bawah; kontak/jam yang belum ditetapkan memakai keterangan sementara yang jujur. Gap Auth provider dan kebijakan final Fase 14 tetap terbuka. Backup/restore, beban, deployment, pilot dan penerimaan rilis mengikuti prasyarat rencana induk; penyelesaian fase ini tidak berarti proyek siap produksi 100 persen.

## 6. Hasil pelaksanaan dan bukti

Implementasi menggunakan komponen yang sudah ada, elemen HTML `details` untuk filter dan form GET; tidak ada dependensi baru. Perubahan izin dibatasi pada kontrak respons/filter petugas di dua RPC melalui migrasi maju 0020. RLS, tiga role, alur bisnis, retensi dan penugasan historis dipertahankan.

| Pemeriksaan | Hasil dan bukti |
| --- | --- |
| Identitas versi | [Build final](../../evidence/fase-14a/build.json): `2G2u5Yrq259wevbCFSicj`, baseline commit `05e079b` dengan perubahan Fase 14A; hash source tercatat pada bukti |
| Kualitas kode | [Lint, TypeScript, 23 unit dan build](../../evidence/fase-14a/code-quality.json) lulus; lima berkas helper/test terakhir juga diperiksa lint |
| Browser utama | [36 skenario regresi](../../evidence/fase-14a/e2e-all.json) lulus pada build final, termasuk alur bisnis, lima skenario dashboard baru, negatif akses dan fault/retry |
| Tata letak | [Lima skenario tambahan](../../evidence/fase-14a/e2e-redesign.json) lulus pada 360/768/1280/1920; [retest screenshot pelapor](../../evidence/fase-14a/redesign-pelapor-retest.json) menunggu halaman siap sebelum mengambil gambar |
| Kontrak dan query DB | [Tujuh kelompok khusus pelapor](../../evidence/fase-14a/reporter-integration.json) dan [tujuh kelompok antrean](../../evidence/fase-14a/queue-integration.json) lulus. Uji memakai token pengguna biasa; koneksi DB terpercaya hanya untuk pembanding/persiapan terkontrol |
| Riwayat dan pemulihan kondisi uji | [Preservation](../../evidence/fase-14a/preservation.json): semua baris awal pada tujuh tabel tetap identik; konfigurasi kampus kembali, checksum/isi fungsi cocok dan injeksi fault dilepas |
| Bukti dan secret | [Delapan pemakai penanda fase](../../evidence/fase-14a/evidence-phase-validation.json) menerima `14a` serta menolak jalur tidak valid. [Scan secret](../../evidence/fase-14a/secret-scan.json) tanpa temuan pada file proyek dan bundle browser |
| Ringkasan | [Validation summary](../../evidence/fase-14a/validation-summary.json): 41 skenario browser berbeda + dua retest terarah, 23 unit dan 14 kelompok integrasi DB |

Screenshot akhir: [pelapor 1920](../../evidence/fase-14a/redesign/pelaporA-1920.png), [pelapor 360](../../evidence/fase-14a/pelapor-360.png), [akun kosong](../../evidence/fase-14a/pelapor-kosong.png), dan [satu laporan](../../evidence/fase-14a/pelapor-satu.png). Gambar telah diperiksa visual. Contoh [keadaan loading](../../evidence/fase-14a/loading-state.png) diarsipkan terpisah; gambar final menunggu data siap. Kegagalan filter pada build awal dan hasil diagnosis tetap tersimpan pada tautan Tahap 5.

Jumlah tiket awal 165, akhir 171: enam tiket sintetis baru berasal dari fixture satu laporan, uji antrean dan dua run alur bisnis. Seluruh 165 tiket lama beserta isi barisnya tetap identik. PelaporA memiliki 149 pada baseline dan 153 setelah pengujian; kenaikan empat laporan berasal dari run alur bisnis, bukan pembacaan data pelapor lain. Data pagination yang sudah ada dipakai ulang. Tiga akun QA tambahan dipertahankan; seluruh sembilan profil awal identik.

## 7. Pemeriksaan pengguna dan batas berikutnya

[Panduan pemeriksaan langsung](../UJI_MANUAL_DASHBOARD_PELAPOR.md) menyediakan alias akun QA, langkah per role, hasil yang diharapkan serta teks laporan/pesan siap salin. Kredensial tetap privat. Pemeriksaan dan tanggapan pengguna belum dicatat; hal tersebut dipisahkan dari kelulusan otomatis.

Aplikasi final berjalan pada http://localhost:3000 dalam mode produksi lokal. Gap Auth provider, keputusan retensi/kontak/jam layanan, Fase 15–17 yang ditunda, serta pelaksanaan pilot dan penerimaan rilis tetap mengikuti status sebelumnya. Uji beban, restore, deployment dan regresi restart terpisah tidak dijalankan dalam fase ini. Pengujian browser memakai Chromium bersih; audit aksesibilitas penuh, browser lain dan audit keamanan independen tidak diklaim selesai.
