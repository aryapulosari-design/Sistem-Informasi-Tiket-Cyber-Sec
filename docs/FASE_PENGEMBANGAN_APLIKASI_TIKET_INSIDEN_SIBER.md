# Fase Pengembangan Aplikasi Tiket Insiden Keamanan Siber Kampus

> Pelaksanaan 17 Oktober 2026: Fase 00–02 selesai; Fase 03 sebagian. Status, hasil uji, dan penghambat aktual dicatat di [development/STATUS.md](development/STATUS.md). Fase 04–11 belum dimulai karena prasyarat akun/email belum tuntas.

Dokumen tugas untuk AI pengembang. Disusun berdasarkan kode dan PRD yang diperiksa pada **17 Oktober 2026**. Seluruh checklist di bawah merupakan pekerjaan yang perlu dikerjakan atau diverifikasi kembali, bukan klaim implementasi telah selesai.

## 1 Tujuan akhir

Menghasilkan aplikasi yang dapat menunjukkan alur berikut dengan **akun autentikasi nyata dan database persisten**:

1. Pelapor masuk menggunakan akun miliknya.
2. Pelapor membuat laporan dan menerima nomor tiket.
3. Tiket muncul pada antrean tim TI atau admin.
4. Petugas menetapkan urgensi, mengambil atau menerima penugasan, lalu mulai menangani.
5. Petugas mencatat tindakan dan menyelesaikan tiket dengan ringkasan hasil.
6. Pelapor melihat status Selesai, ringkasan hasil, dan riwayat publik tiketnya.
7. Seluruh data tetap tersedia setelah logout, login ulang, dan restart aplikasi.

Target ini adalah **alur inti yang telah diuji untuk demo dan evaluasi Minggu 3**. Nomor fase menunjukkan urutan kerja, bukan jumlah minggu atau durasi pengerjaan. Penyelesaian fase belum otomatis berarti seluruh PRD dan kesiapan layanan produksi telah terpenuhi.

Pengguna produk adalah mahasiswa, dosen, staf, petugas TI, dan admin kampus. Satu pemasangan melayani satu kampus. Identitas aplikasi bersifat umum dan dapat dikonfigurasi. Rahmat Rafi Indrayni adalah penanggung jawab pengembangan saat ini.

## 2 Dasar pekerjaan dan kondisi awal

### Lokasi sumber

- Repository: `C:\Users\rafi\Documents\semester5\project management\Sistem-Informasi-Tiket-Cyber-Sec`.
- PRD dalam repository: `C:\Users\rafi\Documents\semester5\project management\Sistem-Informasi-Tiket-Cyber-Sec\docs\PRD_Sistem_Tiket_Insiden_Siber_Kampus.md`.
- PRD salinan laporan: `C:\Users\rafi\Documents\Codex\2026-10-17\buatkan-saya-laporan-mengikuti-struktur-atau-2\outputs\PRD_Sistem_Tiket_Insiden_Siber_Kampus.md`.

AI wajib membaca ulang keadaan repository sebelum mengerjakan. Nama file di bagian teknis selanjutnya ditulis relatif terhadap repository agar panduan tetap dapat dipakai jika proyek dipindahkan. Nama file keluaran baru adalah usulan lokasi, bukan klaim bahwa file sudah ada.

### Temuan yang menjadi alasan urutan fase

| Area | Kondisi yang terlihat pada pemeriksaan | Pekerjaan yang diperlukan |
| --- | --- | --- |
| Stack | Next.js 14.2.3, React, TypeScript, Tailwind, Supabase | Periksa kompatibilitas dan keamanan versi sebelum implementasi lanjutan |
| Autentikasi | Login menyediakan tombol demo; helper mengaktifkan demo jika konfigurasi Supabase hilang | Pisahkan mode secara eksplisit dan terapkan sesi akun nyata |
| Client Supabase | Satu client diekspor untuk berbagai query; helper server memakai `getSession()` | Pisahkan client browser/server dan verifikasi identitas pada setiap permintaan |
| Profil | Role awal dibaca dari metadata pengguna; pembaruan profil sendiri belum membatasi field istimewa | Lindungi role, status aktif, dan jalur administrasi |
| Tiket | Form serta halaman detail tersedia; `updateTicket` menerima `Partial<Ticket>` | Gunakan operasi khusus dengan validasi field dan kewenangan |
| Riwayat | Tiket dan log disimpan melalui pemanggilan terpisah | Terapkan transaksi agar perubahan dan riwayat konsisten |
| Server Actions | Beberapa action memakai profil/tiket yang dibaca saat render halaman | Verifikasi ulang pengguna, tiket terkini, dan izin di dalam action |
| Lampiran | Helper mengembalikan URL publik; bucket contoh dibuat publik | Gunakan bucket privat, metadata lampiran, dan pemeriksaan akses |
| Pesan susulan | Catatan pelapor ditimpa pada field tiket | Gunakan pesan tambahan yang mempertahankan riwayat |
| Antrean | Parameter pencarian dibaca query; kontrol tampilan belum terhubung penuh | Hubungkan pencarian, filter, urutan, serta pagination |
| Notifikasi dan dashboard | Ada penghitung; sebagian statistik/audit memakai placeholder | Gunakan event, notifikasi, serta agregasi nyata untuk alur inti |
| Verifikasi sebelumnya | Pemeriksaan tipe dan tampilan demo tersedia | Jalankan ulang pengujian terhadap perubahan baru dan database nyata |

Temuan berasal dari file kode, bukan audit terhadap server Supabase aktif. README/TODO adalah petunjuk awal; centang di dalamnya tidak menggantikan hasil pengujian ulang.

## 3 Ruang lingkup dan keputusan kerja

### Dikerjakan pada fase inti

- Tiga role: `pelapor`, `tim_it`, dan `admin`.
- Login, sesi, logout, undangan/aktivasi, pemulihan sandi, dan akun aktif.
- Pembuatan tiket, nomor unik, lampiran privat, daftar serta detail sesuai hak akses.
- Triase urgensi, penugasan/pengambilan tiket, transisi status, dan ringkasan penyelesaian.
- Riwayat, pesan publik/internal, hasil penanganan yang terlihat oleh pelapor.
- Notifikasi dalam aplikasi dan ringkasan status dari data nyata.
- Validasi, transaksi, pencegahan duplikasi, konflik pembaruan, serta pengujian akses.
- Identitas kampus generik, dokumentasi setup, bukti pengujian, issue/change log, dan skenario demo.

### Ditunda sampai alur inti stabil

Grafik interaktif, ekspor PDF/CSV, email pembaruan tiket, WebSocket/realtime, pengingat otomatis, MFA lanjutan, SSO, integrasi SIEM, klasifikasi AI, aplikasi mobile, dan dukungan banyak kampus dalam satu pemasangan. Email aktivasi dan reset sandi tetap diperlukan untuk pengelolaan akun.

Ketentuan P0 dalam PRD yang belum tercakup atau belum diuji tetap dicatat sebagai pekerjaan terbuka. AI tidak boleh mengubah labelnya menjadi selesai hanya karena tidak masuk demo.

### Aturan status dan kewenangan

| Operasi | Pelaku | Syarat wajib |
| --- | --- | --- |
| Membuat tiket Diterima | Pelapor aktif | Input valid, identitas dari sesi, nomor dari server; urgensi Belum Ditentukan |
| Menetapkan urgensi | Admin atau petugas yang mengambil/ditugaskan | Pilih Rendah/Sedang/Tinggi/Kritis dan sertakan alasan |
| Menugaskan atau mengalihkan | Admin | Tujuan adalah petugas TI aktif; pengalihan disertai alasan |
| Mengambil tiket kosong | Tim TI aktif | Mengambil untuk diri sendiri; hanya satu pengambil boleh berhasil |
| Diterima → Diproses | Petugas pemilik atau admin | Petugas aktif, urgensi resmi, dan catatan tindakan tersedia |
| Diproses → Selesai | Petugas pemilik atau admin | Jenis hasil, ringkasan penyelesaian, dan waktu selesai tersimpan |
| Selesai → Diproses | Admin | Alasan pembukaan kembali dan petugas aktif; riwayat lama dipertahankan |
| Membaca tiket | Pelapor pemilik; tim TI/admin sesuai kebijakan PRD | Pengguna anonim dan pelapor lain ditolak |
| Menambah keterangan | Pelapor pemilik | Pesan baru ditambahkan, bukan menimpa pesan lama |

Transisi lain ditolak, termasuk Diterima langsung ke Selesai. Jenis hasil: Ditangani, Duplikat, Tidak Valid, dan Di Luar Cakupan. Duplikat memerlukan acuan tiket lain yang sah dan dapat diakses petugas. Pelapor tidak mengubah status atau role melalui payload, profil, maupun database langsung.

## 4 Cara AI menjalankan pekerjaan

### Prinsip pelaksanaan

1. Baca `AGENTS.md` yang berlaku, PRD, dokumen ini, dan perubahan lokal sebelum mengedit. Pertahankan pekerjaan yang sudah ada.
2. Kerjakan satu fase sampai perubahan, pemeriksaan, dan dokumentasinya tuntas. Gunakan sublangkah kecil bila fase terlalu besar untuk satu sesi.
3. Setiap fase memiliki prasyarat. Jika pengujian wajib terhalang akses layanan, beri status **Terhambat** atau **Sebagian**, bukan Selesai. Pekerjaan persiapan yang tidak bergantung pada akses tersebut tetap dapat dikerjakan.
4. Gunakan kode serta stack yang tersedia. Refactor bagian yang diperlukan; jangan menulis ulang aplikasi tanpa alasan yang dicatat.
5. Jangan menghapus data atau mereset database yang berisi data pengguna. Gunakan migrasi bertahap dan lingkungan uji terpisah.
6. AI menjalankan implementasi, pengujian yang tersedia, dan dokumentasi secara mandiri. Minta pengguna hanya untuk akses akun, konfigurasi privat, atau keputusan yang memang belum tersedia.
7. Jangan menampilkan rahasia pada chat, commit, screenshot, atau laporan. Jangan memakai kredensial admin untuk membuat semua query pengguna terlihat berhasil.
8. Status demo tidak boleh dipakai sebagai bukti kelulusan akun/database nyata. Kegagalan konfigurasi atau query tidak boleh disamarkan menjadi data kosong atau data demo.
9. Catat hasil aktual dengan tanggal saat pelaksanaan. Jangan membuat riwayat pekerjaan Minggu 2/3, kontribusi anggota, screenshot, atau hasil uji rekaan.
10. Jika terjadi perubahan kebutuhan, tulis alasan dan dampaknya. Dokumen ini tidak otomatis mengubah seluruh PRD.

### Paket hasil setiap fase

Simpan catatan di lokasi usulan berikut dalam repository:

```text
docs/development/STATUS.md
docs/development/DECISIONS.md
docs/development/ISSUES.md
docs/development/CHANGES.md
docs/development/TEST-MATRIX.md
docs/development/RELEASE-GAPS.md
docs/development/phases/FASE-00.md
docs/evidence/fase-00/
```

Gunakan nomor fase yang sesuai. Simpan bukti yang berguna dan ringkasan log; hindari menyalin log panjang yang berisi data akun atau rahasia. Screenshot UI dan log integrasi adalah bukti berbeda dan perlu diberi keterangan.

Isi laporan fase:

```markdown
# Hasil Fase NN
- Status: Belum dimulai / Dikerjakan / Sebagian / Terhambat / Selesai
- Tanggal pelaksanaan:
- Tujuan dan pekerjaan yang diselesaikan:
- File atau migrasi yang berubah:
- Pengujian: perintah/skenario, lingkungan, hasil harapan, hasil aktual
- Bukti: lokasi screenshot atau log yang relevan
- Kendala dan temuan terbuka:
- Keputusan atau perubahan scope:
- Syarat selesai yang belum terpenuhi:
- Fase berikutnya dan prasyaratnya:
```

Checklist hanya dicentang setelah dibuktikan. Jika memakai Git, buat commit yang menjelaskan perubahan setelah pemeriksaan relevan lulus; jangan mencampurkan perubahan pengguna yang tidak terkait.

## 5 Ringkasan urutan fase

| Fase | Fokus | Hasil yang menjadi dasar fase berikut |
| --- | --- | --- |
| 00 | Audit dan penetapan baseline | Peta selisih kode, kontrak alur, daftar uji dan kondisi awal |
| 01 | Lingkungan dan fondasi aplikasi | Instalasi reproducible, mode eksplisit, client terpisah, alat uji |
| 02 | Database dan perlindungan akses | Migrasi, model data, kebijakan akses, serta kontrak transaksi |
| 03 | Akun nyata dan sesi | Pengguna dapat masuk dengan role yang terverifikasi |
| 04 | Pembuatan tiket persisten | Laporan valid menghasilkan satu tiket dan event awal |
| 05 | Lampiran privat | Bukti tersimpan dan hanya dibaca pihak yang berhak |
| 06 | Antrean, triase, dan penugasan | Tiket diprioritaskan dan memiliki petugas yang sah |
| 07 | Penanganan dan penyelesaian | Status serta hasil berubah konsisten dengan riwayat |
| 08 | Pemantauan hasil dan notifikasi | Pelapor melihat hasil; rekap dan notifikasi memakai data nyata |
| 09 | Integrasi UI dan identitas kampus | Alur inti jelas, responsif, dan bebas identitas kampus hardcoded |
| 10 | Uji menyeluruh dan perbaikan | Alur positif, akses terlarang, dan kegagalan telah dibuktikan |
| 11 | Demo dan paket bukti Minggu 3 | Setup dapat diulang; bukti, log, dan batas rilis terdokumentasi |

Urutan utama: **00 → 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 09 → 10 → 11**. Pengujian dilakukan di setiap fase; Fase 10 menguji integrasi keseluruhan.

## Fase 00 Audit repository dan baseline alur inti

**Tujuan:** memastikan AI mengembangkan kondisi kode yang sebenarnya dan mengetahui batas target.

**Prasyarat:** repository dapat dibaca; PRD tersedia. Fase ini dapat dikerjakan tanpa kredensial Supabase.

### Tugas AI

- [x] F00-01 Periksa struktur, instruksi repository, package/lockfile, route, model tipe, helper sesi, query, schema SQL, storage, dan data demo. Jangan membaca atau mencetak isi rahasia yang tidak diperlukan.
- [x] F00-02 Petakan setiap langkah alur inti ke halaman, Server Action, query, tabel, dan izin yang digunakan. Tandai kode yang belum terhubung atau menelan error.
- [x] F00-03 Jalankan pemeriksaan awal yang tersedia: instalasi sesuai lockfile bila diperlukan, typecheck, lint, dan build. Simpan kondisi gagal awal agar tidak keliru dianggap akibat perubahan berikutnya.
- [x] F00-04 Cocokkan PRD dengan aturan role, status, input, lampiran, dan pesan. Catat usulan yang belum menjadi keputusan stakeholder.
- [x] F00-05 Buat matriks uji dengan akun pelapor A/B, petugas A/B, admin, akun nonaktif, dan pengunjung anonim. Akun di tahap ini cukup didefinisikan; kredensial tidak ditulis dalam dokumen.
- [x] F00-06 Buat dokumen status, keputusan, isu, dan selisih kesiapan rilis. Semua fase implementasi dimulai dengan status Belum dimulai.

**Keluaran:** laporan baseline, peta alur, daftar file terkait, dan matriks uji awal.

**Pemeriksaan:** setiap langkah alur memiliki titik implementasi yang jelas; hasil awal typecheck/lint/build dibedakan dari klaim lama README.

**Syarat selesai:** AI dapat menyebutkan apa yang dipertahankan, diperbaiki, ditambahkan, serta dependensi eksternal yang masih diperlukan. Belum ada klaim fitur baru selesai.

**Instruksi fase:** `Kerjakan Fase 00 sampai audit dan baseline terverifikasi. Jangan mulai implementasi fase berikutnya dalam permintaan ini.`

## Fase 01 Menyiapkan lingkungan dan fondasi aplikasi

**Tujuan:** menyediakan fondasi yang dapat dijalankan ulang dengan konfigurasi jelas.

**Prasyarat:** Fase 00 selesai; runtime tersedia. Akses database boleh menyusul, tetapi pengujian koneksi tidak boleh dinyatakan lulus tanpa backend.

### Tugas AI

- [x] F01-01 Periksa dukungan dan pembaruan keamanan Next.js, React, serta Supabase pada dokumentasi resmi saat implementasi. Pilih versi yang kompatibel dan masih didukung, perbarui lockfile, lalu verifikasi migrasi. Catat perubahan mayor bila diperlukan; jangan menggunakan `latest` secara membabi buta.
- [x] F01-02 Definisikan mode eksplisit, misalnya `APP_MODE=demo` dan `APP_MODE=real`. Pada mode nyata, konfigurasi hilang menimbulkan error yang jelas. Build atau deployment produksi tidak mengizinkan mode demo dan cookie demo tidak memberi akses.
- [x] F01-03 Pisahkan client Supabase untuk browser, server per request, serta operasi administratif server-only. Jangan membagikan state sesi pengguna melalui singleton server.
- [x] F01-04 Siapkan validasi environment dan contoh konfigurasi tanpa rahasia. Cocokkan nama publishable/anon key dengan project dan SDK yang dipakai. Kunci administratif tetap server-only dan hanya diperlukan untuk operasi administratif tertentu.
- [x] F01-05 Siapkan lingkungan Supabase lokal bila alatnya tersedia, atau project development/staging milik pengguna. Tulis langkah setup. Jangan membuat layanan berbayar atau memakai database produksi sebagai tempat percobaan.
- [x] F01-06 Siapkan alat uji yang cukup: pengujian unit/integrasi dan browser end-to-end, misalnya Vitest serta Playwright jika cocok dengan repository. Tambahkan script yang benar-benar dapat dijalankan; jangan membuat script dummy yang selalu lulus.
- [x] F01-07 Tetapkan format error aplikasi, validasi input bersama, dan kebijakan data sensitif agar fase selanjutnya konsisten.

**Keluaran:** konfigurasi terpisah, helper client, script pemeriksaan, dan petunjuk menjalankan proyek.

**Pemeriksaan:** instalasi dari lockfile berhasil; typecheck/lint/build dijalankan; mode nyata tanpa konfigurasi gagal secara jelas; demo tidak aktif lewat kredensial yang kosong.

**Syarat selesai:** aplikasi dapat dijalankan pada lingkungan yang dipilih; versi dan mode tercatat; tidak ada rahasia di bundle browser atau repository. Jika koneksi belum tersedia, status fase tetap Sebagian dan sebutkan bagian yang tertunda.

**Referensi teknis:** ikuti [panduan upgrade Next.js](https://nextjs.org/docs/app/guides/upgrading). Supabase menyediakan client browser/server dengan sesi cookie melalui [panduan SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs). Sesuaikan contoh dokumentasi dengan versi terpasang; Next.js sebelum versi 16 memakai `middleware.ts`, sedangkan versi lebih baru memakai `proxy.ts`.

**Instruksi fase:** `Kerjakan Fase 01 berdasarkan baseline. Perbaiki lingkungan, dependensi, pemisahan mode, dan fondasi client; buktikan hasilnya tanpa menganggap mode demo sebagai backend nyata.`

## Fase 02 Memperbaiki database dan kontrol akses

**Tujuan:** menyediakan model data yang menjaga kepemilikan, riwayat, dan transaksi.

**Prasyarat:** Fase 01 siap; database development/staging dapat dipakai. Akun fixture boleh dibuat melalui prosedur setup server yang terdokumentasi sebelum UI pengelolaan akun tersedia.

### Tugas AI

- [x] F02-01 Buat migrasi berurutan dari schema awal. Uji dari database kosong dan database lama berisi data buatan. `CREATE TABLE IF NOT EXISTS` saja tidak dianggap migrasi perubahan schema.
- [x] F02-02 Lengkapi profil dengan status aktif; tiket dengan waktu kejadian opsional, penanda tidak diketahui, versi, jenis hasil, ringkasan, dan timestamp penanganan. Hindari penghapusan berantai riwayat hanya karena akun dinonaktifkan.
- [x] F02-03 Siapkan pesan, metadata lampiran, event, notifikasi, audit, konfigurasi kampus tunggal, serta idempotensi. Boleh mempertahankan tabel lama jika mampu memenuhi kontrak; dokumentasikan pemetaan dan migrasi, bukan menggandakan sumber kebenaran.
- [x] F02-04 Hilangkan pengambilan role istimewa dari metadata yang dapat diubah pengguna. Profil awal memakai role aman; perubahan role hanya jalur admin yang tervalidasi.
- [x] F02-05 Perbaiki grants dan RLS pada profil, tiket, pesan, event, notifikasi, serta storage. Batasi kolom sensitif dan mutasi langsung. Pelapor tidak dapat mengubah urgensi, status, penugasan, pelapor, nomor tiket, atau role sendiri.
- [x] F02-06 Definisikan operasi atomik untuk create, triase/claim, assign, perubahan status, dan pesan. Perubahan inti serta event terkait harus berada dalam satu transaksi. Gunakan RPC/prosedur atau lapisan transaksi yang sesuai; jangan menggantinya dengan dua request berurutan.
- [x] F02-07 Batasi fungsi berprivilege: identitas pelaku berasal dari sesi terverifikasi/database, izin objek diperiksa, nama objek dan `search_path` dikendalikan, serta EXECUTE tidak diberikan luas tanpa kebutuhan. Jangan memperbaiki kegagalan RLS dengan membukanya untuk semua pengguna.
- [x] F02-08 Tambahkan foreign key, constraint nilai, indeks antrean, nomor unik, version check, dan kunci unik idempotensi. Nomor menggunakan urutan database, bukan hitung jumlah baris ditambah satu.
- [x] F02-09 Buat fixture akun/tiket sintetis dan cara membersihkan data uji yang tidak menyentuh data lain. Catat cara rollback atau perbaikan maju bila migrasi gagal.

**Keluaran:** migrasi, model tipe tersinkron, peta izin, kontrak operasi database, dan pengujian integrasi akses.

**Pemeriksaan:** anonim ditolak; pelapor A tidak membaca/mengubah tiket B; perubahan role dari profil/metadata ditolak; pengujian memakai identitas pengguna biasa, bukan hanya service role. Uji migrasi tidak kehilangan data buatan yang seharusnya dipertahankan.

**Syarat selesai:** schema dan pembatasan dasar terpasang serta lulus pada backend nyata. Perilaku transaksi spesifik dilengkapi serta diuji saat fitur Fase 04–08 dihubungkan.

**Referensi teknis:** [RLS Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) dan [kontrol akses storage](https://supabase.com/docs/guides/storage/security/access-control). Service key dapat melewati RLS; keberhasilan dengan kunci tersebut tidak membuktikan izin pengguna sudah benar.

**Instruksi fase:** `Kerjakan Fase 02. Utamakan migrasi yang menjaga data, aturan akses, serta kontrak transaksi; sertakan bukti uji sebagai pengguna biasa.`

## Fase 03 Mengimplementasikan akun nyata dan sesi

**Tujuan:** ketiga role dapat menggunakan akun autentikasi nyata dengan sesi yang terpisah.

**Prasyarat:** Fase 02 selesai; konfigurasi Auth dan layanan email uji/SMTP tersedia. Jika email belum tersedia, implementasi dapat disiapkan tetapi pengujian undangan/reset tetap terbuka.

### Tugas AI

- [x] F03-01 Ganti jalur login mode nyata dengan email dan sandi. Pertahankan demo hanya untuk lingkungan yang secara eksplisit mengizinkannya.
- [x] F03-02 Verifikasi identitas menggunakan metode server yang sesuai SDK dan konfigurasi signing key. Role/status aktif dibaca dari sumber yang dilindungi; jangan memakai cookie role atau `getSession()` tanpa verifikasi sebagai dasar otorisasi server.
- [x] F03-03 Terapkan refresh sesi, callback autentikasi, redirect yang aman, dan logout. Periksa proteksi route serta setiap Server Action; jangan mengandalkan pemeriksaan saat render halaman.
- [ ] F03-04 Siapkan bootstrap admin awal melalui prosedur server yang terbatas dan dapat diulang tanpa mengganti akun sembarangan. Jangan menyediakan endpoint publik untuk menaikkan role.
- [ ] F03-05 Buat alur admin mengundang pengguna, aktivasi/pengaturan sandi, undangan kedaluwarsa, reset sandi, penonaktifan, dan penggantian role. Lindungi admin aktif terakhir dan catat audit perubahan.
- [ ] F03-06 Tampilkan error login yang jelas tanpa membocorkan keberadaan akun. Periksa pembatasan percobaan sesuai layanan; catat batas yang benar-benar diterapkan.
- [x] F03-07 Pastikan respons atau cache tidak mencampur data sesi dua pengguna. Akun nonaktif ditolak pada permintaan berikutnya, walaupun token belum kedaluwarsa.

**Keluaran:** login nyata, pengelolaan akun minimum, callback, guard server, dan akun uji dengan akses sesuai role.

**Pemeriksaan:** login benar/salah, logout, sesi habis, refresh, callback invalid, reset/aktivasi valid dan kedaluwarsa, penonaktifan, dua browser context dengan akun berbeda, serta request action setelah role berubah. Request lama dari halaman yang sudah terbuka tetap harus ditolak bila izin telah dicabut.

**Syarat selesai:** pelapor, petugas, dan admin masuk menggunakan Auth nyata; pemalsuan cookie demo tidak memberikan akses; undangan/reset yang belum diuji ditandai sebagai penghambat kesiapan akun.

**Referensi teknis:** [verifikasi sesi SSR Supabase](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs) dan [keamanan Server Actions Next.js](https://nextjs.org/docs/app/guides/data-security). Action harus memeriksa ulang autentikasi serta kewenangan karena pemeriksaan halaman tidak melindungi action secara otomatis.

**Instruksi fase:** `Kerjakan Fase 03 sampai login, sesi, role, dan siklus akun nyata teruji. Jangan menandai akun nyata selesai berdasarkan tombol demo.`

## Fase 04 Membuat tiket dan menyimpan data persisten

**Tujuan:** laporan valid menjadi tiket yang tetap ada setelah sesi atau proses aplikasi berakhir.

**Prasyarat:** Fase 03 selesai; akun pelapor uji aktif tersedia.

### Tugas AI

- [ ] F04-01 Hubungkan form ke operasi create terotorisasi. Ambil `reporter_id` dari pengguna saat action berjalan; abaikan identitas dan field penanganan yang dipaksakan client.
- [ ] F04-02 Terapkan validasi server: judul 10–150 karakter, deskripsi 20–5.000 karakter setelah trim, kategori dari allowlist, dan waktu valid bila diketahui. Pilihan Tidak diketahui menyimpan waktu kosong serta penandanya. Konversikan waktu input menurut zona waktu kampus menjadi timestamp UTC secara jelas; jangan menganggap `datetime-local` sudah membawa zona waktu.
- [ ] F04-03 Buat nomor unik di database dengan format sesuai PRD. Tiket awal berstatus Diterima, urgensi Belum Ditentukan, dan petugas kosong.
- [ ] F04-04 Simpan tiket, event awal, dan kunci idempotensi secara konsisten. Payload sama dengan kunci sama mengembalikan hasil yang sama; kunci sama dengan payload berbeda ditolak sebagai konflik.
- [ ] F04-05 Tampilkan nomor tiket dan halaman detail setelah berhasil. Error validasi, jaringan, atau database tidak boleh menjadi sukses palsu; form tetap dapat diperbaiki.
- [ ] F04-06 Buat daftar dan detail tiket milik pelapor dengan pagination; total bukan sekadar panjang halaman pertama. Validasi ID route dan batasi field respons.

**Keluaran:** alur pembuatan tiket tanpa lampiran, daftar/detail pemilik, dan transaksi create.

**Pemeriksaan:** input kosong/spasi, batas panjang, kategori liar, waktu tidak diketahui, submit ganda bersamaan, error simpan event, logout/login ulang, dan restart server. Gunakan lebih dari satu halaman data uji.

**Syarat selesai:** satu submit valid menghasilkan satu tiket dan satu event awal; duplikasi dicegah; pelapor lain tidak dapat membaca tiket tersebut melalui UI maupun query langsung.

**Instruksi fase:** `Kerjakan Fase 04 untuk tiket nyata tanpa lampiran terlebih dahulu. Buktikan validasi, idempotensi, riwayat awal, dan persistensinya.`

## Fase 05 Menambahkan lampiran privat

**Tujuan:** screenshot bukti dapat dilampirkan tanpa menjadi file publik.

**Prasyarat:** Fase 04 selesai; akses Storage tersedia; kebijakan metadata dan kepemilikan sudah ada.

### Tugas AI

- [ ] F05-01 Buat/perbaiki bucket menjadi privat. Jika ada file lama, inventarisasi akses dan kebutuhan migrasinya; jangan menghapus file pengguna atau menganggap `ON CONFLICT DO NOTHING` sudah mengubah bucket publik menjadi privat.
- [ ] F05-02 Validasi file di server: JPEG/PNG/WebP, maksimal 5 MiB, signature serta decode sesuai tipe, dan maksimal 25 megapiksel. Tolak SVG, PDF, arsip, executable, file rusak, dan nama/ekstensi yang menyesatkan.
- [ ] F05-03 Buat path acak oleh server dan simpan metadata, bukan URL publik atau signed URL permanen. Batasi unggahan ke tiket yang berhak diakses; batas tiket adalah 10 lampiran aktif dan total 50 MiB sesuai PRD.
- [ ] F05-04 Integrasikan satu lampiran pada pengiriman awal dan lampiran susulan. Pilih urutan upload/finalisasi yang jelas; gunakan status pending/finalized atau mekanisme setara.
- [ ] F05-05 Tangani kegagalan lintas Storage/database: file tanpa metadata ditandai untuk pembersihan; kegagalan lampiran tidak boleh disembunyikan. Retry finalisasi tidak membuat tiket/lampiran ganda.
- [ ] F05-06 Sajikan lampiran melalui endpoint terautentikasi atau signed URL pendek setelah otorisasi tiket. Jika memakai signed URL, gunakan masa berlaku maksimal 60 detik sesuai PRD dan dokumentasikan bahwa tautan dapat dipakai pemegangnya sampai kedaluwarsa.

**Keluaran:** upload aman, metadata, penampil bukti terotorisasi, dan penanganan objek yatim.

**Pemeriksaan:** file valid/palsu/terlalu besar, batas jumlah/total, upload gagal, finalisasi gagal, akses pelapor lain, akses anonim ke path asli, dan tautan kedaluwarsa. Uji kebijakan storage langsung dengan identitas pengguna.

**Syarat selesai:** bukti benar-benar tersimpan privat, dapat dibuka pemilik dan petugas berhak, serta tidak dapat diambil melalui URL publik. Bukti sukses tidak menggunakan placeholder gambar.

**Referensi teknis:** [bucket privat Supabase](https://supabase.com/docs/guides/storage/buckets/fundamentals) dan [kebijakan akses storage](https://supabase.com/docs/guides/storage/security/access-control).

**Instruksi fase:** `Kerjakan Fase 05 sampai upload, akses privat, dan kegagalan finalisasi teruji. Jangan memakai URL publik sebagai jalan pintas.`

## Fase 06 Menghubungkan antrean triase dan penugasan

**Tujuan:** tiket baru terlihat oleh tim TI dan dapat diprioritaskan serta dimiliki petugas yang sah.

**Prasyarat:** Fase 04–05 selesai; akun dua petugas dan satu admin tersedia.

### Tugas AI

- [ ] F06-01 Hubungkan dashboard TI/admin ke query nyata. Urutkan tiket aktif yang belum ditriase, lalu Kritis/Tinggi/Sedang/Rendah, dengan tiket terlama dahulu dalam kelompok yang sama.
- [ ] F06-02 Hubungkan form pencarian, filter, reset, dan pagination ke URL/query. Validasi parameter; hindari menyusun filter mentah dari input yang tidak dibatasi. Total mengikuti filter yang sama.
- [ ] F06-03 Implementasikan claim tiket kosong secara atomik. Petugas hanya dapat mengambil untuk dirinya; dua petugas bersamaan menghasilkan satu pemenang dan satu respons konflik.
- [ ] F06-04 Implementasikan penugasan/pengalihan admin. Target harus petugas aktif; alasan dan nilai sebelum/sesudah dicatat.
- [ ] F06-05 Terapkan triase dengan urgensi dan alasan. Kategori insiden tidak otomatis menjadi tingkat urgensi. Tampilkan panduan singkat agar Belum Ditentukan tidak dianggap Rendah.
- [ ] F06-06 Periksa sesi, role, petugas terkini, dan versi tiket di setiap mutasi. Petugas bukan pemilik boleh membaca sesuai kebijakan tetapi tidak mengubah penanganan.
- [ ] F06-07 Simpan triase/penugasan, event, dan informasi notifikasi dalam transaksi atau outbox yang terdokumentasi. Hindari `Partial<Ticket>` sebagai kontrak input perubahan bebas.

**Keluaran:** antrean terhubung, pencarian/filter/pagination, claim, triase, assign, dan pengalihan.

**Pemeriksaan:** dua claim bersamaan, target nonaktif, pelapor mencoba triase, petugas lain mencoba mengalihkan, versi usang, dan data lebih dari satu halaman. Uji filter nomor/judul, status, kategori, urgensi, petugas, serta rentang tanggal sesuai PRD.

**Syarat selesai:** tiket pelapor muncul di antrean nyata; prioritas dan petugas tersimpan bersama event; konflik tidak menimpa perubahan terbaru.

**Instruksi fase:** `Kerjakan Fase 06. Pastikan tiket yang baru dibuat benar-benar dapat diambil, diprioritaskan, dan ditugaskan dengan aturan akses serta transaksi yang teruji.`

## Fase 07 Mengimplementasikan penanganan dan penyelesaian

**Tujuan:** tiket dapat diproses sampai selesai dengan catatan yang dapat dipertanggungjawabkan.

**Prasyarat:** Fase 06 selesai; tiket telah ditriase dan ditugaskan.

### Tugas AI

- [ ] F07-01 Implementasikan state machine sesuai tabel status. Jangan menyediakan dropdown bebas yang menerima semua pasangan status.
- [ ] F07-02 Terapkan catatan tindakan 10–3.000 karakter. Penyelesaian wajib memuat jenis hasil dan ringkasan; duplikat wajib menyimpan acuan valid.
- [ ] F07-03 Simpan status, ringkasan, waktu, versi, event, dan notifikasi/outbox terkait secara atomik. Kegagalan event harus membatalkan perubahan tiket.
- [ ] F07-04 Catat waktu respons pertama pada tindakan publik pertama petugas, bukan saat halaman dibuka. Catat waktu penyelesaian; pembukaan kembali oleh admin tidak menghapus siklus penanganan lama.
- [ ] F07-05 Buat pesan append-only dengan visibilitas publik/internal. Pelapor dapat menambah keterangan, termasuk setelah selesai, tanpa mengubah status sendiri. Ganti pola menimpa `reporter_additional_notes`.
- [ ] F07-06 Filter isi pesan dan event pada server/database. Catatan internal tidak boleh masuk payload pelapor, bukan sekadar disembunyikan dengan CSS.
- [ ] F07-07 Tangani error dan redirect dengan benar sesuai versi Next.js. Jangan menangkap redirect sebagai kegagalan biasa, menelan error, atau tetap menampilkan sukses setelah operasi gagal.

**Keluaran:** transisi tervalidasi, catatan tindakan, pesan, penyelesaian, pembukaan kembali, serta riwayat konsisten.

**Pemeriksaan:** status melompat, selesai tanpa ringkasan, petugas bukan pemilik, akun nonaktif, konflik versi, kegagalan insert event, catatan internal, dan payload skrip yang harus tampil sebagai teks aman.

**Syarat selesai:** petugas yang berhak membawa tiket Diterima → Diproses → Selesai; setiap perubahan memiliki pelaku, waktu, dan alasan; kegagalan tidak meninggalkan keadaan setengah tersimpan.

**Instruksi fase:** `Kerjakan Fase 07 sampai transisi, penyelesaian, pesan, serta transaksi dan pembukaan kembali lulus uji positif maupun penolakan.`

## Fase 08 Menampilkan hasil kepada pelapor dan notifikasi

**Tujuan:** pelapor dapat memahami perkembangan dan hasil akhir tanpa meminta kabar lewat chat pribadi.

**Prasyarat:** Fase 07 selesai; event dan visibilitas data telah benar.

### Tugas AI

- [ ] F08-01 Tampilkan status, urgensi resmi, ringkasan penyelesaian, waktu, lampiran yang berhak dilihat, dan timeline publik dari database nyata.
- [ ] F08-02 Pastikan halaman menampilkan perubahan terbaru setelah tindakan petugas dan setelah refresh/login ulang. Terapkan invalidasi cache sesuai versi framework tanpa membocorkan data antar pengguna.
- [ ] F08-03 Implementasikan daftar notifikasi, tautan tiket, penghitung belum dibaca, dan penandaan satu/semua sebagai dibaca untuk penerima sendiri.
- [ ] F08-04 Buat notifikasi dari event melalui transaksi yang sama atau outbox retry. Gunakan kunci unik event/penerima; jangan mengirim catatan internal kepada pelapor atau menduplikasi notifikasi pelaku.
- [ ] F08-05 Gunakan refresh atau polling ringan maksimal 60 detik pada halaman aktif sesuai PRD; realtime/WebSocket tidak diperlukan untuk target ini.
- [ ] F08-06 Hubungkan kartu dashboard dasar ke agregasi nyata dengan scope pengguna/filter konsisten. Ganti audit contoh pada aksi inti dengan event sebenarnya atau tandai modul yang belum diimplementasikan secara jelas.
- [ ] F08-07 Tampilkan keadaan loading, kosong, tidak berhak, dan gagal memuat secara berbeda. Error database tidak boleh ditampilkan sebagai jumlah tiket nol.

**Keluaran:** detail hasil pelapor, riwayat publik, notifikasi, dan ringkasan dasar yang konsisten.

**Pemeriksaan:** pelapor A melihat hasil tiket A setelah diselesaikan petugas; pelapor B ditolak; notifikasi dibaca hanya memengaruhi penerima; catatan internal tidak muncul pada request jaringan; total dashboard cocok dengan database.

**Syarat selesai:** keseluruhan alur inti sudah berjalan dengan akun nyata, dan pelapor dapat menunjukkan hasil akhir tiket yang sama dari awal sampai selesai.

**Instruksi fase:** `Kerjakan Fase 08 sampai pelapor dapat melihat hasil dan riwayat nyata. Buktikan notifikasi, privasi, serta konsistensi angka; jangan memakai data contoh.`

## Fase 09 Merapikan UI alur inti dan identitas kampus

**Tujuan:** alur yang sudah berfungsi dapat dipakai dengan jelas pada layar berbeda.

**Prasyarat:** Fase 08 selesai. Perbaikan UI yang dibutuhkan agar fase sebelumnya dapat diuji tetap boleh dikerjakan lebih awal.

### Tugas AI

- [ ] F09-01 Jadikan nama aplikasi/kampus, zona waktu, kontak bantuan, dan pengaturan inti sebagai konfigurasi satu kampus. Perubahan persisten hanya dilakukan admin; tidak ada pemilihan tenant atau role saat login.
- [ ] F09-02 Ganti identitas kampus yang hardcoded pada header, sidebar, metadata, teks bantuan, dan pesan email yang dikelola aplikasi. Gunakan identitas umum sebagai default.
- [ ] F09-03 Pastikan navigasi mengikuti role; tombol tindakan hanya muncul bila relevan. Backend tetap melakukan otorisasi meskipun tombol tidak tampil.
- [ ] F09-04 Rapikan label, error dekat field, pesan sukses, tombol pending, konfirmasi penyelesaian, dan penyajian konflik versi. Status/urgensi tetap memiliki teks.
- [ ] F09-05 Periksa alur inti pada lebar 360, 768, dan 1.280 piksel, navigasi keyboard, fokus, serta label input. Tabel boleh menggulir di kontainernya tanpa memotong tindakan utama.
- [ ] F09-06 Hilangkan klaim, grafik, angka, dan audit palsu dari mode nyata. Jangan mengganti fungsi yang belum selesai dengan tampilan seolah berfungsi.

**Keluaran:** UI yang konsisten dan dapat digunakan, konfigurasi kampus, serta bukti perbaikan sebelum/sesudah bila relevan.

**Pemeriksaan:** alur inti dengan keyboard dan layar kecil; akun berbeda tidak melihat menu/isi terlarang; konfigurasi bertahan setelah restart. Ulangi uji alur yang terdampak perubahan UI.

**Syarat selesai:** pengguna dapat menyelesaikan alur inti tanpa kebingungan tindakan, teks penting terpotong, atau identitas kampus tertentu yang tertinggal.

**Instruksi fase:** `Kerjakan Fase 09 untuk konsistensi UI dan konfigurasi kampus. Pertahankan alur yang sudah lulus uji dan verifikasi regresinya.`

## Fase 10 Menguji keseluruhan alur dan memperbaiki temuan

**Tujuan:** membuktikan target dengan akun, database, dan lampiran nyata pada lingkungan uji.

**Prasyarat:** Fase 09 selesai; seluruh akun fixture dan lingkungan dapat dibuat ulang.

### Tugas AI

- [ ] F10-01 Buat/jalankan pengujian browser alur E2E-01 sampai E2E-07 di bawah. Gunakan browser context terpisah agar sesi tidak bercampur.
- [ ] F10-02 Jalankan pengujian integrasi izin lewat jalur langsung, bukan hanya UI. Pakai token pengguna biasa untuk membaca, menulis, dan mengakses storage.
- [ ] F10-03 Jalankan uji idempotensi, konkurensi claim, konflik versi, transaksi rollback, kegagalan upload/finalisasi, dan retry notifikasi dengan fault injection terkontrol di lingkungan uji.
- [ ] F10-04 Cocokkan tiket, pesan, event, dan notifikasi di database dengan hasil yang tampil. Uji logout/login dan restart aplikasi tanpa menghapus data.
- [ ] F10-05 Jalankan lint, typecheck, test, dan build yang sesuai versi final. Lakukan smoke test pada build produksi lokal/staging; jangan hanya mengandalkan development server.
- [ ] F10-06 Catat setiap temuan dengan ID, dampak, langkah reproduksi, harapan/aktual, file/perbaikan, bukti, dan hasil retest. Prioritaskan akses terlarang, kehilangan data, dan alur utama yang terputus.
- [ ] F10-07 Retest bagian yang berubah dan satu alur utama setelah perbaikan lintas modul. Tutup isu hanya jika hasil retest mendukungnya.

### Matriks bukti minimum

| ID | Skenario | Hasil wajib |
| --- | --- | --- |
| E2E-01 | Pelapor A login → buat laporan valid + gambar → logout | Nomor unik, status Diterima, lampiran privat dan event awal tersimpan |
| E2E-02 | Petugas A login → temukan tiket yang sama → claim → triase | Urgensi dan petugas tersimpan; riwayat sesuai |
| E2E-03 | Petugas A mulai proses → kirim tindakan publik/internal → selesaikan | Status Selesai, hasil, ringkasan, waktu, serta riwayat konsisten |
| E2E-04 | Pelapor A login ulang dan buka tiket tadi | Melihat hasil dan pesan publik; tidak menerima catatan internal |
| E2E-05 | Pelapor B dan anonim mencoba ID/path tiket A | Data dan lampiran ditolak melalui UI serta request langsung |
| E2E-06 | Admin mengalihkan/buka kembali dengan alasan → petugas menyelesaikan lagi | Izin sah dan semua siklus riwayat tetap utuh |
| E2E-07 | Restart server → login ulang ketiga role | Data dan hasil tidak hilang; bukan data demo |
| SEC-01 | Pelapor mengirim role/status/petugas palsu atau cookie demo | Tidak memberi akses istimewa dan tidak mengubah field terlarang |
| SEC-02 | Akun dinonaktifkan saat sesi masih ada | Request selanjutnya ditolak |
| SEC-03 | Petugas B mengubah tiket milik petugas A | Perubahan ditolak; admin sah tetap dapat mengalihkan |
| DATA-01 | Dua submit bersamaan dengan kunci sama | Satu tiket dan satu rangkaian event, hasil retry konsisten |
| DATA-02 | Dua claim atau dua edit versi sama | Satu perubahan sah; yang kalah mendapat konflik |
| DATA-03 | Event gagal disimpan saat perubahan status | Tiket tidak berubah setengah jalan; tidak ada sukses palsu |
| FILE-01 | File palsu/berlebih atau akses berkas lintas pelapor | Input tidak sah ditolak; batas dan izin nyata berlaku |
| MSG-01 | Pesan internal dan notifikasi dilihat pelapor | Tidak ada isi internal dalam HTML, payload, atau notifikasi |
| VIEW-01 | Filter, pagination, dan angka dengan lebih dari satu halaman data | Total, urutan, dan isi sesuai query database |
| ENV-01 | Mode nyata kehilangan konfigurasi | Error jelas; aplikasi tidak beralih menjadi demo |
| UI-01 | Alur inti pada layar kecil dan keyboard | Kontrol utama dapat dijangkau dan pesan dapat dipahami |

**Keluaran:** hasil uji beserta bukti nyata, daftar temuan/perbaikan, dan build yang telah diuji.

**Syarat selesai:** seluruh skenario minimum lulus pada lingkungan nyata; tidak ada temuan terbuka yang menyebabkan akses tidak sah, kehilangan data, atau terputusnya alur inti. Uji yang tidak dijalankan tetap berstatus Belum diuji dan menghambat klaim kelulusan terkait.

**Instruksi fase:** `Kerjakan Fase 10 sampai pengujian dan perbaikan selesai. Lampirkan hasil aktual setiap skenario minimum; jangan menyimpulkan lulus dari typecheck atau screenshot saja.`

## Fase 11 Menyiapkan demo dan bukti laporan Minggu 3

**Tujuan:** menyediakan hasil yang dapat didemonstrasikan dan dipertanggungjawabkan.

**Prasyarat:** Fase 10 selesai; lingkungan demo berisi data sintetis dan akun nyata yang dapat dipakai saat presentasi.

### Tugas AI

- [ ] F11-01 Tulis petunjuk setup dari checkout bersih: runtime, instalasi lockfile, environment, migrasi, bootstrap admin, fixture, perintah run/build/test, dan pemecahan masalah.
- [ ] F11-02 Siapkan skenario demo berurutan memakai satu tiket yang dapat dilacak. Tentukan akun per role tanpa menulis sandi dalam laporan atau repository.
- [ ] F11-03 Jalankan latihan demo pada build final. Jika lingkungan utama gagal, jelaskan cadangan lokal dengan backend nyata yang telah diuji; cadangan data memori dilabeli demo dan tidak menggantikan bukti persistensi.
- [ ] F11-04 Simpan screenshot login, tiket baru, triase/penugasan, status Diproses, penyelesaian, serta tampilan hasil pelapor. Sertakan nomor tiket/data sintetis yang konsisten dan tanggal pengambilan sebenarnya.
- [ ] F11-05 Ringkas progres terhadap baseline Minggu 2: kondisi awal yang terbukti, perubahan kode, isu, perbaikan, hasil retest, dan pekerjaan tersisa. Jika baseline historis tidak tersedia, nyatakan perbandingan memakai snapshot pemeriksaan terakhir.
- [ ] F11-06 Perbarui board berdasarkan tugas yang benar-benar dikerjakan dan evidence. Jika board Excel berada di luar repository dan tidak dapat diedit, buat catatan sinkronisasi; jangan menyatakan file eksternal sudah diperbarui.
- [ ] F11-07 Siapkan issue log, change log, laporan uji, status akhir teknis, dan bahan retrospective. Tandai refleksi pribadi, validasi stakeholder, dan bukti IBM yang harus disediakan manusia.
- [ ] F11-08 Daftarkan semua selisih terhadap PRD dan syarat produksi pada `RELEASE-GAPS.md`. Jangan menandai keseluruhan P0 lulus hanya karena demo alur utama berhasil.

### Urutan demo yang harus dapat dilakukan

1. Masuk sebagai pelapor A dan buat laporan berjudul sintetis, misalnya “Dugaan email phishing pada akun uji”.
2. Perlihatkan nomor tiket dan status Diterima.
3. Masuk sebagai petugas pada sesi terpisah dan temukan nomor yang sama.
4. Ambil/terima penugasan, pilih urgensi dengan alasan, dan mulai Diproses.
5. Tambahkan tindakan publik serta satu catatan internal dengan teks uji.
6. Selesaikan tiket dengan jenis hasil dan ringkasan.
7. Kembali ke sesi pelapor; muat ulang dan perlihatkan Selesai, ringkasan, serta riwayat publik tanpa catatan internal.
8. Tunjukkan satu bukti penolakan akses lintas pengguna dan satu bukti data tetap ada setelah restart/login ulang.

**Keluaran:** panduan demo, paket bukti, hasil pengujian, status board yang dapat ditelusuri, serta daftar pekerjaan terbuka.

**Syarat selesai:** orang lain dapat mengikuti petunjuk setup/demo; bukti mendukung seluruh langkah alur inti; batas penggunaan nyata dinyatakan sesuai hasil pengujian.

**Instruksi fase:** `Kerjakan Fase 11 untuk paket demo dan bukti teknis. Jangan mengarang progres IBM, validasi stakeholder, atau pengalaman pribadi anggota.`

## 6 Tugas pengguna yang memang diperlukan

AI mengerjakan kode, migrasi, pengujian, dokumentasi, dan penataan bukti sejauh akses lingkungan tersedia. Pengguna hanya perlu menyediakan atau melakukan hal berikut bila belum tersedia:

| Kebutuhan | Yang dilakukan pengguna | Yang dikerjakan AI |
| --- | --- | --- |
| Akses layanan | Masuk ke akun Supabase/hosting dan menyediakan project development miliknya; isi rahasia melalui konfigurasi privat | Menyiapkan daftar konfigurasi, petunjuk, validasi koneksi, migrasi, dan implementasi |
| Akun/email uji | Menyediakan alamat email yang dapat diakses untuk pengujian undangan/reset jika memakai layanan email sungguhan | Menyiapkan fixture, callback, langkah uji, dan bukti tanpa membocorkan sandi |
| Identitas kampus | Memberikan identitas resmi jika aplikasi akan dipasang | Memakai default umum sementara dan membuat konfigurasi persisten |
| Proses operasional | Mengonfirmasi calon pengelola, hak akses, retensi, dan kebijakan layanan sebelum pilot nyata | Menyusun pertanyaan validasi dan menyesuaikan implementasi dari keputusan yang diterima |
| Bukti IBM dan refleksi | Mengambil screenshot akun sendiri dan menceritakan pengalaman sebenarnya | Menata bukti serta merapikan tulisan tanpa membuat hasil belajar rekaan |

Kebutuhan ini tidak menghalangi penyusunan kode, migrasi, atau rencana uji yang bisa dikerjakan lebih dahulu. Namun pengujian layanan yang belum memiliki akses tetap tidak boleh dinyatakan lulus.

## 7 Gerbang sebelum dipakai pengguna nyata

Demo dengan akun/database nyata memakai **data sintetis** sampai gerbang ini diperiksa. Penggunaan oleh pengguna kampus dengan insiden sungguhan memerlukan pemeriksaan tambahan berikut sesuai PRD:

- [ ] Semua P0 yang relevan pada PRD telah dipetakan ke implementasi dan hasil uji, termasuk fitur yang tidak muncul pada demo.
- [ ] Seluruh matriks akses, undangan/reset, akun nonaktif, role, audit, dan lampiran privat sudah lulus; dependensi memiliki versi yang didukung dan telah ditinjau.
- [ ] Pembatasan penyalahgunaan login, tiket, dan pesan benar-benar diterapkan pada penyimpanan yang sesuai dan diuji; bukan penghitung memori per proses saja.
- [ ] Backup database dan lampiran tersedia; restore ke lingkungan terpisah diuji, referensi objek cocok, serta prosedur pemulihan didokumentasikan.
- [ ] HTTPS, redirect autentikasi, cookie, rahasia deployment, logging aman, pemantauan error, dan prosedur rollback diperiksa pada lingkungan tujuan.
- [ ] Kebijakan retensi, pemilik layanan, kontak eskalasi, jam layanan, dan panduan operator disepakati.
- [ ] Uji pengguna, aksesibilitas, kinerja/beban, dan target kualitas PRD dijalankan dengan bukti yang sesuai; hasil yang belum ada tetap terbuka.
- [ ] Pengelola meninjau hasil dan menyatakan kesiapan pilot. Temuan yang menghambat akses, kerahasiaan, atau integritas data telah diselesaikan.

Deployment publik tidak perlu dilakukan untuk memenuhi demo alur inti lokal/staging. Jika diminta kemudian, AI menyiapkan hasil yang dapat ditinjau dan mengikuti otorisasi yang berlaku untuk lingkungan tujuan.

## 8 Prompt induk untuk diberikan kepada AI pengembang

Salin dokumen ini ke AI yang bekerja pada repository, lalu gunakan prompt berikut:

```text
Baca dokumen FASE_PENGEMBANGAN_APLIKASI_TIKET_INSIDEN_SIBER.md, PRD,
AGENTS.md yang berlaku, dan kode proyek. Tujuan kita adalah alur inti dengan
akun nyata dan database persisten: login, buat tiket, triase/penugasan,
penanganan, selesai, lalu pelapor melihat hasil dan riwayat publik.

Kerjakan Fase 00 saja sampai selesai. Jangan sekadar memberikan saran.
Periksa kode dan jalankan pemeriksaan yang tersedia. Buat baseline,
matriks uji, serta daftar dependensi dan pekerjaan terbuka.
Pertahankan perubahan lokal pengguna dan jangan menghapus data.

Laporkan hasil aktual, bukti, kendala, dan syarat selesai yang belum terpenuhi.
Jangan menganggap demo sebagai akun/database nyata dan jangan mengarang
riwayat pekerjaan, kontribusi, pengujian, atau bukti belajar.
```

Untuk fase berikutnya:

```text
Lanjutkan Fase NN pada dokumen fase pengembangan. Baca hasil fase sebelumnya
dan verifikasi prasyaratnya. Implementasikan, uji, perbaiki temuan terkait,
dan perbarui dokumentasi sampai syarat fase tersebut benar-benar terpenuhi.
Jika akses eksternal kurang, kerjakan persiapan yang tidak terhalang dan
jelaskan kebutuhan yang spesifik. Jangan menyatakan fase selesai apabila
pengujian wajib belum dapat dijalankan. Akhiri dengan ringkasan hasil dan
prasyarat fase berikutnya.
```

Ganti `NN` dengan nomor fase, misalnya `01`. Nomor fase yang terakhir selesai dicatat di `docs/development/STATUS.md`, sehingga AI berikutnya dapat melanjutkan tanpa mengulang pekerjaan atau mengandalkan riwayat chat.

## 9 Referensi

### Sumber proyek

- PRD Sistem Manajemen Tiket Insiden Keamanan Siber untuk Kampus, khususnya bagian akun, role, status, lampiran, transaksi, matriks uji, dan kesiapan rilis.
- Kode repository pada lokasi di bagian 2: `package.json`, `src/types/index.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/storage.ts`, `src/lib/db/queries.ts`, halaman login, form laporan, detail pelapor, detail tim TI, dan `supabase-migrations/schema.sql`.
- Bukti pemeriksaan sebelumnya dipakai hanya sebagai baseline. Dokumen fase ini tidak menjalankan ulang aplikasi, migrasi, atau pengujian fiturnya.

### Referensi teknis primer

Dokumentasi diperiksa saat penyusunan. AI implementor perlu memeriksa kembali kesesuaian API dengan versi yang benar-benar digunakan.

- [Next.js Upgrade Guides](https://nextjs.org/docs/app/guides/upgrading).
- [Next.js Data Security](https://nextjs.org/docs/app/guides/data-security).
- [Supabase SSR Client](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs).
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security).
- [Supabase Storage Buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals).
- [Supabase Storage Access Control](https://supabase.com/docs/guides/storage/security/access-control).
