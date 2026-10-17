# PRD Sistem Manajemen Tiket Insiden Keamanan Siber untuk Kampus

Dokumen kebutuhan produk dan panduan pengembangan

Versi 1.0 | 17 Oktober 2026 | Rencana pengembangan 12 minggu

Tim penyusun:
- Najwarizqa Aryandri — 24060511060
- Rahmat Rafi Indrayni — 240605110157
- Arya Kharisudin Irfani — 240605110227
- Aldza Salwatul Aisy — 240605110228

Dokumen ini menetapkan perilaku aplikasi yang akan digunakan oleh pengguna nyata dengan akun, basis data, dan penyimpanan lampiran sungguhan. Satu pemasangan melayani satu kampus. Kode yang sudah tersedia menjadi titik awal pengembangan. Persyaratan dalam dokumen merupakan target produk; keberadaan kode atau tampilan belum berarti persyaratan telah lulus pengujian.

<!-- pagebreak -->

## 1 Ringkasan dan keputusan produk

Mahasiswa, dosen, dan staf membutuhkan satu kanal untuk melaporkan insiden keamanan siber serta memantau tindak lanjutnya. Tim TI membutuhkan antrean yang teratur, prioritas yang jelas, penanggung jawab, dan catatan tindakan. Admin membutuhkan kendali akun, pemantauan layanan, dan jejak perubahan yang dapat ditelusuri.

Produk yang dikembangkan adalah aplikasi web responsif. Pelapor membuat tiket, petugas melakukan triase dan penanganan, lalu penyelesaian dicatat dengan alasan serta ringkasan tindakan. Sistem menyimpan data secara persisten dan membatasi akses berdasarkan identitas pengguna serta kewenangannya.

### Keputusan yang telah ditetapkan

| Pokok | Keputusan |
| --- | --- |
| Tujuan rilis | Dapat dipakai pengguna nyata dengan akun dan database sungguhan |
| Cakupan | Satu kampus per pemasangan; lingkungan dan data setiap pemasangan terpisah |
| Sasaran | Mahasiswa, dosen, staf, tim TI, dan admin kampus |
| Penamaan | Umum untuk kampus; nama dan identitas kampus dapat dikonfigurasi |
| Durasi rencana | 12 minggu sejak pengembangan lanjutan dimulai |
| Dasar teknologi | Melanjutkan Next.js, TypeScript, Tailwind, dan Supabase yang ada |

### Aturan awal yang diusulkan

Rilis pertama menggunakan tiga peran: pelapor, tim TI, dan admin. Akun dibuat melalui undangan admin ke email yang diverifikasi. Status utama tetap Diterima, Diproses, dan Selesai. Notifikasi transaksi tersedia dalam aplikasi; email operasional dan pembaruan langsung ditempatkan pada pengembangan lanjutan. Usulan ini dapat ditinjau tim melalui daftar keputusan pada bagian 23.

Prioritas P0 berarti wajib untuk rilis pengguna nyata. P1 berarti pengembangan berikutnya yang dapat ditunda tanpa menggagalkan alur utama. P2 berarti di luar rilis pertama. Kriteria rilis berlaku pada seluruh P0, termasuk perlindungan data dan pemulihan layanan.

<!-- pagebreak -->

## 2 Kondisi kode dan selisih terhadap target

Pemeriksaan dilakukan terhadap salinan lokal proyek pada 17 Oktober 2026. Status berikut berasal dari pembacaan kode, README, dan skema SQL. Aplikasi, layanan Supabase, kebijakan pada server nyata, dan deployment belum diuji dalam pemeriksaan ini.

| Area | Yang terlihat dalam kode | Kebutuhan menuju rilis |
| --- | --- | --- |
| Teknologi | Next.js 14.2.3 tercantum di package.json; TypeScript, Tailwind, dan Supabase tersedia | Tetapkan versi target dan validasi kompatibilitas serta dukungan sebelum deployment |
| Akun | Halaman login menyediakan tombol demo; helper sesi Supabase tersedia | Login nyata, undangan, aktivasi, reset sandi, logout, dan akun nonaktif |
| Tiket | Form, detail, penugasan, urgensi, status, dan riwayat telah ditulis | Validasi server, aturan transisi, transaksi konsisten, dan pengujian |
| Pencarian | Query membaca parameter pencarian dan status | Kontrol pencarian serta filter pada halaman belum terhubung ke pengiriman parameter |
| Notifikasi | Tabel, data demo, dan penghitung belum dibaca tersedia | Pembuatan notifikasi otomatis, daftar notifikasi, dan tandai dibaca |
| Statistik | Halaman tersedia dengan blok visual sementara | Ringkasan dari data nyata dan definisi metrik yang konsisten |
| Audit | Riwayat tiket memiliki model data; halaman audit menampilkan array contoh | Jejak audit nyata untuk tiket, akun, dan konfigurasi |
| Lampiran | Unggah gambar dan URL publik digunakan | Bucket privat, pemeriksaan isi, dan akses berdasarkan tiket |
| Operasi | Demo memakai memori proses; perpindahan mode mengikuti keberadaan konfigurasi | Mode eksplisit; produksi gagal berjalan bila konfigurasi wajib hilang |

Skema saat ini membolehkan pengguna memperbarui profil miliknya tanpa pembatasan kolom role; fungsi pembuatan profil mengambil role dari metadata pendaftaran. Policy pembaruan tiket juga belum membatasi kolom yang boleh diubah pelapor. Kedua bagian ini menjadi pekerjaan P0 untuk mencegah perubahan kewenangan atau atribut penanganan melalui permintaan langsung.

Teks UIN masih berada pada metadata halaman, login, navigasi, README, dan data demo. Seluruh identitas yang ditampilkan produk perlu memakai konfigurasi kampus. Catatan pemeriksaan ini tidak menyatakan bahwa perbaikan telah diterapkan.

<!-- pagebreak -->

## 3 Masalah tujuan dan ukuran keberhasilan

### Masalah yang diselesaikan

Laporan melalui percakapan pribadi dan email terpisah sulit ditelusuri. Pelapor tidak selalu mengetahui siapa yang menangani laporannya. Petugas berisiko kehilangan konteks, melakukan pekerjaan ganda, atau melewatkan insiden yang lebih mendesak. Pimpinan juga kesulitan memperoleh ringkasan layanan yang konsisten.

### Tujuan produk

- Menyimpan laporan, bukti, komunikasi, dan tindakan dalam satu riwayat tiket yang utuh.
- Membantu petugas menentukan urgensi dan penanggung jawab sebelum menangani insiden.
- Memberi pelapor informasi status tanpa membuka laporan pengguna lain.
- Menyediakan angka pemantauan yang dapat ditelusuri kembali ke data tiket.
- Menjalankan layanan dengan data persisten, hak akses teruji, serta prosedur pencadangan dan pemulihan.

### Ukuran keberhasilan awal

| Ukuran | Target penerimaan awal | Cara mengukur |
| --- | --- | --- |
| Penyelesaian alur inti | 100 persen skenario P0 lulus | Hasil uji penerimaan yang memuat bukti aktual |
| Pemisahan akses | Semua percobaan akses terlarang pada matriks pengujian ditolak | Uji server, database, dan lampiran dengan akun berbeda |
| Konsistensi data | Tidak ada perubahan tiket tanpa riwayat yang seharusnya tercatat | Rekonsiliasi tiket, event, dan notifikasi |
| Uji pengguna | Minimal 10 peserta dari ketiga peran menjalankan minimal 20 tiket uji | Rekaman skenario dan formulir umpan balik |
| Kemudahan penggunaan | Rata-rata minimal 4 dari skala 5 pada uji penerimaan | Survei setelah peserta menyelesaikan tugas |
| Pemulihan | Satu simulasi pemulihan data dan lampiran berhasil | Catatan durasi dan pemeriksaan hasil restore |

Angka tersebut merupakan target validasi yang diusulkan, bukan hasil yang telah tercapai. Penurunan waktu respons dibanding proses lama baru dinilai setelah data pembanding tersedia. Aplikasi menampilkan waktu respons aktual; aplikasi tidak menjanjikan petugas tersedia 24 jam.

<!-- pagebreak -->

## 4 Ruang lingkup rilis

### P0 wajib tersedia sebelum penggunaan nyata

- Login akun nyata, undangan pengguna, aktivasi atau pengaturan sandi, reset sandi, logout, serta penonaktifan akun.
- Hak akses untuk pelapor, tim TI, dan admin pada halaman, tindakan server, database, dan lampiran.
- Form laporan dengan nomor unik, kategori, waktu kejadian, deskripsi, dan lampiran gambar opsional.
- Antrean tiket, pencarian, filter, pagination, prioritas, penugasan, dan aturan perubahan status.
- Catatan pelapor, catatan publik petugas, catatan internal petugas, dan riwayat yang tidak dapat diedit pengguna.
- Notifikasi dalam aplikasi, ringkasan admin dari data nyata, dan audit perubahan akun serta tiket.
- Konfigurasi identitas satu kampus, penyimpanan privat, pencadangan, pemulihan, pemantauan error, dan panduan operasional.

### P1 setelah alur utama stabil

Grafik statistik interaktif, ekspor CSV, notifikasi email untuk pembaruan tiket, notifikasi langsung tanpa refresh, MFA untuk akun petugas dan admin, serta pengingat otomatis atas target respons. Implementasi P1 dapat dimajukan jika tidak menunda validasi P0. Email undangan dan pemulihan akun tetap bagian P0 karena dibutuhkan untuk akses akun.

### P2 di luar rilis pertama

Integrasi SSO, SIEM, deteksi serangan otomatis, forensik otomatis, aplikasi seluler native, WhatsApp atau SMS, portal anonim, banyak kampus dalam satu pemasangan, dan penagihan layanan. Sistem tidak menyimpan sampel malware, arsip berbahaya, atau berkas executable sebagai bukti.

### Batas layanan

Sistem membantu koordinasi penanganan; kegiatan investigasi dan pemulihan insiden tetap dilakukan tim TI. Satu deployment memiliki satu konfigurasi kampus dan satu lingkungan data produksi. Instalasi kampus lain menggunakan lingkungan tersendiri. Pimpinan menerima ringkasan melalui admin; peran pimpinan terpisah belum masuk rilis pertama.

Sisa implementasi diprioritaskan berdasarkan P0 dan hasil pengujian. Batas waktu 12 minggu merupakan rencana kerja; keputusan rilis ditentukan oleh terpenuhinya kriteria penerimaan.

<!-- pagebreak -->

## 5 Pengguna dan matriks kewenangan

Pelapor mencakup mahasiswa, dosen, dan staf. Tim TI adalah petugas internal yang diberi kewenangan menangani insiden. Admin mengelola akses, koordinasi antrean, dan konfigurasi. Hak akses ditentukan oleh profil pada server, bukan isian form, metadata yang dikirim pengguna, atau cookie demo.

| Tindakan | Pelapor | Tim TI | Admin |
| --- | --- | --- | --- |
| Membuat laporan | Ya | Ya sebagai pelapor | Ya sebagai pelapor |
| Melihat detail dan bukti | Tiket sendiri | Seluruh tiket kampus | Seluruh tiket kampus |
| Menambah keterangan pelapor | Tiket sendiri | Tiket sendiri | Tiket sendiri |
| Melihat catatan internal | Tidak | Ya | Ya |
| Mengambil tiket belum ditugaskan | Tidak | Untuk dirinya sendiri | Ya |
| Mengalihkan penugasan | Tidak | Tidak | Ya |
| Menetapkan urgensi dan tindakan | Tidak | Tiket yang ditugaskan kepadanya | Seluruh tiket |
| Mengubah status | Tidak | Tiket yang ditugaskan kepadanya | Seluruh tiket |
| Membuka kembali tiket selesai | Mengirim permintaan | Tidak | Ya dengan alasan |
| Mengelola akun dan role | Profil dasar sendiri | Profil dasar sendiri | Ya |
| Ringkasan seluruh kampus | Tidak | Ringkasan antrean | Ya |
| Audit akun dan konfigurasi | Tidak | Tidak | Ya |

Aturan akses seluruh tiket bagi tim TI merupakan usulan untuk satu unit penanganan kampus. Jika kampus membutuhkan pemisahan insiden berdasarkan unit atau tingkat kerahasiaan, matriks ini harus direvisi sebelum data tersebut dimasukkan.

Pelapor tidak boleh memperbarui status, urgensi, petugas, identitas pelapor, nomor tiket, atau riwayat melalui akses database langsung. Pengubahan profil dasar tidak mencakup role dan status akun. Hak akses efektif harus tetap sama saat pemanggilan dilakukan tanpa antarmuka aplikasi.

Penghapusan akun secara operasional menggunakan penonaktifan. Tiket dan audit tidak ikut dihapus. Penanganan penghapusan atau anonimisasi data historis mengikuti prosedur retensi kampus yang disepakati sebelum rilis.

<!-- pagebreak -->

## 6 Alur pengguna dan siklus tiket

### Alur akun

Admin mengundang pengguna → pengguna menerima tautan aktivasi → pengguna menetapkan sandi → sistem memverifikasi akses email → pengguna masuk → dashboard ditampilkan sesuai role. Tautan kedaluwarsa dapat diminta ulang melalui admin. Reset sandi menggunakan alur pemulihan penyedia autentikasi.

### Alur laporan dan penanganan

Pelapor mengisi form → server memvalidasi → tiket dan event awal tersimpan → pelapor menerima konfirmasi nomor tiket → admin atau petugas melihat antrean → urgensi dan penanggung jawab ditentukan → petugas mencatat tindakan → pelapor menerima pembaruan → petugas menyelesaikan tiket dengan ringkasan hasil.

### Aturan status

| Transisi | Pelaku | Syarat dan hasil |
| --- | --- | --- |
| Tiket baru menjadi Diterima | Sistem | Laporan valid; urgensi Belum Ditentukan; petugas boleh kosong |
| Diterima menjadi Diproses | Petugas yang ditugaskan atau admin | Petugas aktif, urgensi sudah dipilih, dan catatan tindakan tersedia |
| Diproses menjadi Selesai | Petugas yang ditugaskan atau admin | Ringkasan penyelesaian dan jenis hasil wajib diisi |
| Selesai menjadi Diproses | Admin | Alasan pembukaan kembali dan petugas aktif wajib; peristiwa lama dipertahankan |

Transisi lain ditolak. Tiket yang ternyata duplikat, tidak valid, atau di luar cakupan tetap melewati proses peninjauan dan diselesaikan dengan jenis hasil yang sesuai serta alasan; status utama tidak ditambah pada rilis pertama. Untuk duplikat, nomor tiket acuan harus disimpan.

Jenis hasil yang diusulkan: Ditangani, Duplikat, Tidak Valid, dan Di Luar Cakupan. Jenis hasil adalah atribut penyelesaian, bukan status tambahan. Pelapor tidak menutup tiket sendiri, tetapi boleh mengirim keterangan atau meminta peninjauan ulang.

Kebutuhan informasi tambahan dicatat melalui pesan publik dan penanda menunggu informasi. Penanda ini tidak mengubah status utama dan tidak menghentikan penghitungan waktu layanan pada versi awal. Semua waktu disimpan dengan zona waktu dan ditampilkan mengikuti konfigurasi kampus.

<!-- pagebreak -->

## 7 Kebutuhan akun dan autentikasi

### FR01 Login dan sesi P0

Pengguna masuk menggunakan email dan sandi melalui Supabase Auth. Server memvalidasi identitas untuk setiap permintaan yang mengakses data serta setiap tindakan yang mengubah data. Integrasi sesi harus sesuai pola SSR untuk versi Next.js yang dipilih [R1][R3].

Kriteria penerimaan:
- Akun aktif yang terverifikasi dapat masuk dan membuka dashboard sesuai role; login salah memberi pesan umum tanpa membocorkan keberadaan email.
- Logout mengakhiri sesi aplikasi; tindakan dengan sesi kedaluwarsa ditolak dan pengguna diarahkan masuk kembali tanpa kehilangan informasi tentang tindakan yang perlu diulang.
- Respons berisi data akun atau tiket tidak masuk cache bersama pengguna lain. Dua akun yang memakai perangkat atau permintaan berbeda tidak bertukar sesi.

### FR02 Undangan dan pemulihan akun P0

Admin membuat undangan dengan nama, email, NIM atau NIP bila tersedia, dan role. Pendaftaran publik dinonaktifkan pada rilis pertama. Tautan aktivasi dan reset sandi dibatasi masa berlaku oleh penyedia autentikasi. Alamat tujuan callback harus dibatasi ke domain aplikasi.

Kriteria penerimaan:
- Hanya admin aktif dapat mengundang pengguna; email dinormalisasi dan tidak menghasilkan akun ganda.
- Pengguna menetapkan sandi sendiri; aplikasi tidak menyimpan sandi dalam tabel profil atau mencatatnya dalam log.
- Tautan tidak valid, sudah dipakai, atau kedaluwarsa memberi jalur pemulihan yang jelas. Email undangan dan reset diuji sampai diterima melalui konfigurasi pengiriman produksi.

### FR03 Akun aktif dan role P0

Admin dapat menonaktifkan akun dan mengganti role dengan alasan. Admin awal disiapkan melalui prosedur bootstrap di server. Pengguna tidak boleh memilih role istimewa pada aktivasi, pendaftaran, perubahan profil, maupun metadata autentikasi.

Kriteria penerimaan:
- Akun nonaktif ditolak pada permintaan berikutnya, termasuk saat token masih tersimpan; status aktif diperiksa pada otorisasi.
- Admin terakhir yang aktif tidak dapat dinonaktifkan atau diturunkan rolenya tanpa pengganti aktif.
- Perubahan role, status, dan pengiriman undangan tercatat pada audit. Tiket aktif milik petugas yang dinonaktifkan masuk antrean pengalihan dan tetap terlihat admin.

<!-- pagebreak -->

## 8 Kebutuhan formulir dan lampiran

### FR04 Membuat laporan P0

Pelapor mengisi judul 10–150 karakter, kategori dari daftar, deskripsi 20–5.000 karakter, serta waktu kejadian bila diketahui. Jika waktu belum diketahui, pengguna memilih Tidak diketahui; database menyimpan nilai kosong dan penanda tersebut. Waktu pengiriman selalu dicatat otomatis.

Kategori awal mengikuti kode: Phishing atau Penipuan; Akun Diretas atau Akses Ilegal; Malware atau Virus; Website Error atau Defaced; Kebocoran Data; dan Lainnya. Pilihan Website Error hanya untuk gangguan yang diduga berkaitan dengan keamanan; bantuan penggunaan umum diarahkan ke kanal kampus yang dikonfigurasi.

Kriteria penerimaan:
- Validasi dilakukan di server serta ditampilkan di dekat field; spasi kosong tidak memenuhi panjang minimum dan kategori di luar daftar ditolak.
- Keberhasilan menampilkan nomor tiket serta status Diterima. Kegagalan tidak menampilkan pesan berhasil dan form tetap dapat diperbaiki.
- Pengiriman ulang dengan kunci permintaan yang sama tidak membuat tiket ganda. Nomor tiket berasal dari server dan tetap unik ketika laporan dibuat bersamaan.

### FR05 Lampiran privat P0

Setiap pengiriman mendukung maksimal satu gambar JPEG, PNG, atau WebP, ukuran maksimal 5 MiB. Pelapor dapat menambahkan gambar susulan melalui pesan publik. Maksimal 10 lampiran aktif dan total 50 MiB per tiket. PDF, SVG, arsip, dan executable ditolak pada rilis pertama.

Kriteria penerimaan:
- Ekstensi, MIME, tanda berkas, serta kemampuan decode gambar diperiksa; gambar maksimal 25 megapiksel. Batas juga diterapkan pada endpoint dan penyimpanan, bukan hanya browser [R4].
- Nama penyimpanan dibuat sistem. Berkas berada di bucket privat dan hanya dapat diambil setelah hak akses tiket diperiksa. Tautan sementara maksimal 60 detik atau pengiriman melalui server terautentikasi digunakan [R5].
- Pengguna lain dan pengunjung tanpa login tidak dapat memperoleh berkas melalui endpoint atau path penyimpanan. Tautan sementara yang terlanjur dibagikan berlaku sampai kedaluwarsa; masa berlaku pendek bukan jaminan pencabutan langsung.
- Unggah gagal memberi pilihan mencoba ulang. Objek yang berhasil diunggah tetapi gagal dikaitkan dengan tiket dicatat untuk pembersihan; sistem tidak meninggalkan objek yatim tanpa pelacakan.

<!-- pagebreak -->

## 9 Kebutuhan antrean triase dan penugasan

### FR06 Daftar pencarian dan filter P0

Pelapor melihat seluruh tiket miliknya, tidak dibatasi permanen pada 10 tiket pertama. Tim TI dan admin melihat antrean kampus. Pencarian mencakup nomor serta judul; filter mencakup status, kategori, urgensi, petugas, dan rentang tanggal pembuatan.

Kriteria penerimaan:
- Tombol cari dan filter benar-benar memperbarui hasil; parameter dapat dipertahankan saat berpindah halaman.
- Pagination default 20 dan maksimal 100 tiket per halaman; total hasil dihitung dari seluruh data yang cocok, bukan jumlah pada halaman.
- Urutan default: tiket aktif Belum Ditentukan di atas untuk triase, lalu Kritis, Tinggi, Sedang, dan Rendah; dalam kelompok yang sama yang paling lama lebih dahulu. Tiket selesai ditampilkan terpisah melalui filter.
- Hasil kosong, query gagal, dan data sedang dimuat memiliki tampilan berbeda; error tidak ditampilkan sebagai antrean kosong.

### FR07 Triase dan urgensi P0

Admin atau petugas yang mengambil tiket menetapkan urgensi berdasarkan dampak dan kebutuhan tindakan. Pelapor tidak menetapkan urgensi resmi. Status Belum Ditentukan adalah kondisi sebelum triase dan tidak berarti prioritas rendah.

Kriteria penerimaan:
- Petugas memilih salah satu Rendah, Sedang, Tinggi, atau Kritis serta alasan triase. Panduan pada bagian 15 tersedia di antarmuka.
- Perubahan urgensi menyimpan nilai sebelum dan sesudah, pelaku, waktu, serta alasan. Perubahan tidak menghapus jejak keputusan sebelumnya.
- Sistem tidak mengklaim penentuan otomatis oleh AI atau bukti teknis yang belum diperiksa petugas.

### FR08 Penugasan dan pengambilalihan P0

Admin menugaskan atau memindahkan tiket kepada tim TI aktif. Petugas dapat mengambil tiket yang belum ditugaskan untuk dirinya sendiri melalui tindakan atomik. Selain admin, hanya petugas yang sedang ditugaskan dapat mengubah penanganan tiket tersebut.

Kriteria penerimaan:
- Dua petugas mengambil tiket yang sama secara bersamaan menghasilkan satu pemilik; petugas lain mendapat informasi konflik.
- Tujuan penugasan harus akun tim TI aktif. Pengalihan mencatat alasan serta mengirim notifikasi kepada petugas lama dan baru.
- Permintaan perubahan yang memakai versi tiket lama ditolak sebagai konflik, tanpa menimpa pekerjaan terbaru.

<!-- pagebreak -->

## 10 Kebutuhan penanganan dan komunikasi

### FR09 Perubahan status dan penyelesaian P0

Petugas yang ditugaskan atau admin mengikuti transisi pada bagian 6. Setiap perubahan memuat catatan tindakan 10–3.000 karakter. Penyelesaian membutuhkan jenis hasil dan ringkasan; duplikat juga membutuhkan referensi tiket yang berbeda dari tiket sendiri.

Kriteria penerimaan:
- Transisi yang melompati aturan ditolak di server dan database meskipun dikirim melalui permintaan langsung.
- Status, penugasan atau urgensi yang terkait, catatan, dan event berubah secara konsisten dalam satu transaksi database. Kegagalan menyebabkan seluruh perubahan dibatalkan.
- Waktu respons pertama tercatat saat tindakan publik pertama petugas tersimpan, bukan saat petugas hanya membuka halaman. Penutupan menyimpan waktu selesai dan pembukaan kembali mempertahankan riwayat siklus sebelumnya.

### FR10 Pesan dan catatan P0

Pelapor menambahkan keterangan pada tiket sendiri. Petugas mengirim pesan publik kepada pelapor atau catatan internal untuk tim. Penanda visibilitas wajib jelas; pesan publik memberi kesempatan meninjau isi sebelum dikirim. Panjang pesan 1–3.000 karakter setelah penghapusan spasi tepi.

Kriteria penerimaan:
- Pelapor hanya menerima pesan publik; catatan internal tidak muncul di halaman, respons jaringan, notifikasi pelapor, atau ekspor untuk pelapor.
- Pesan bersifat tambahan dan tidak menimpa pesan sebelumnya. Pengguna tidak dapat mengubah atau menghapus pesan yang sudah dikirim melalui antarmuka biasa.
- HTML atau skrip dalam teks tidak dieksekusi. Lampiran susulan mengikuti batas dan hak akses FR05.
- Pelapor dapat menambahkan informasi setelah tiket selesai dan mengirim permintaan peninjauan. Status tetap Selesai sampai admin membuka kembali tiket dengan alasan.

### FR11 Riwayat tiket P0

Riwayat menunjukkan pembuatan, triase, penugasan, status, pesan publik yang relevan, penyelesaian, dan pembukaan kembali dalam urutan waktu. Catatan internal hanya untuk petugas dan admin. Detail perubahan role atau konfigurasi berada pada audit admin.

Kriteria penerimaan: event memiliki ID, pelaku, waktu, jenis, dan nilai perubahan yang diperlukan; urutan stabil bila waktu sama; event tidak dapat dimutasi oleh pengguna aplikasi; event gagal tersimpan berarti mutasi tiket yang terkait tidak boleh dianggap berhasil.

<!-- pagebreak -->

## 11 Kebutuhan notifikasi dashboard dan audit

### FR12 Notifikasi dalam aplikasi P0

Notifikasi dibuat untuk tiket baru bagi admin dan petugas yang menerima antrean; penugasan bagi petugas terkait; serta pembaruan publik dan status bagi pelapor. Pembuat tindakan tidak menerima notifikasi yang berulang untuk tindakannya sendiri. Pembaruan internal tidak mengirim isi catatan kepada pelapor.

Kriteria penerimaan:
- Pengguna dapat membuka daftar, mengikuti tautan ke tiket yang berhak dilihat, menandai satu atau semua notifikasi miliknya sebagai dibaca, dan melihat jumlah belum dibaca yang tepat.
- Event dan notifikasi tersimpan dalam transaksi yang sama atau melalui outbox yang dapat diulang. Kunci unik event dan penerima mencegah duplikasi.
- Notifikasi baru terlihat setelah halaman dimuat ulang dan maksimal 60 detik pada halaman yang aktif dengan polling. Pengiriman email pembaruan dan WebSocket bukan syarat P0.

### FR13 Dashboard dan metrik P0

Dashboard pelapor memuat total miliknya per status. Dashboard tim TI memuat antrean triase, miliknya yang aktif, dan tiket kritis. Dashboard admin memuat total per status, urgensi, kategori, serta tiket belum ditugaskan. Kartu dan tabel memakai sumber serta filter yang konsisten.

Kriteria penerimaan: angka mencakup seluruh dataset yang berhak diakses; klik angka membuka filter yang sesuai; zona waktu serta periode terlihat; tabel ringkasan data nyata menggantikan grafik sementara; error pengambilan data tidak berubah menjadi angka nol tanpa penjelasan.

### FR14 Audit admin P0

Audit merekam undangan, perubahan role dan status akun, penugasan, transisi tiket, perubahan konfigurasi, dan kegiatan retensi. Data audit mencakup pelaku, tindakan, objek, waktu UTC, ID korelasi permintaan, serta nilai sebelum dan sesudah yang tidak berisi rahasia.

Kriteria penerimaan: audit menggunakan data aktual, dapat disaring menurut pelaku, objek, tanggal, dan tindakan; hanya admin dapat mengakses audit menyeluruh; admin pun tidak memiliki fitur edit atau hapus audit; sandi, token, dan isi lampiran tidak dicatat.

### FR15 Pengembangan berikutnya P1

Grafik harus memakai agregasi nyata. CSV hanya untuk admin, mengikuti filter, mencatat kegiatan ekspor, dan mengamankan nilai yang dapat diperlakukan sebagai formula spreadsheet. Email pembaruan hanya memuat nomor tiket serta tautan login, tanpa deskripsi atau bukti sensitif. Masing-masing fitur memerlukan uji penerimaan sebelum diaktifkan.

<!-- pagebreak -->

## 12 Layar dan pengalaman pengguna

| Layar | Isi dan tindakan utama |
| --- | --- |
| Login | Email, sandi, pemulihan akun, identitas kampus, serta pesan kegagalan yang jelas |
| Aktivasi dan pemulihan | Validasi tautan, pengaturan sandi, dan petunjuk jika tautan tidak berlaku |
| Dashboard pelapor | Ringkasan pribadi, daftar dengan pagination, tombol lapor, dan notifikasi |
| Form laporan | Petunjuk kategori, waktu tidak diketahui, deskripsi, lampiran, dan validasi |
| Detail tiket | Identitas tiket, status, urgensi, petugas, riwayat publik, dan keterangan susulan |
| Antrean tim TI | Pencarian, filter, urutan prioritas, penugasan, dan tiket aktif milik petugas |
| Detail petugas | Informasi laporan, lampiran privat, triase, catatan internal atau publik, dan penyelesaian |
| Dashboard admin | Ringkasan data nyata, tiket tanpa petugas, konflik operasional, dan pintasan pengguna |
| Kelola pengguna | Undangan, status aktif, role, pengiriman ulang undangan, dan pengalihan tiket |
| Audit dan pengaturan | Filter audit; nama kampus, kontak layanan, zona waktu, serta panduan respons |

### Perilaku antarmuka

Form menampilkan label yang dapat diakses pembaca layar, field wajib, contoh isian, dan pesan error yang spesifik. Selama pengiriman, tombol tidak mengirim ulang. Idempotensi di server tetap diperlukan karena tombol saja tidak mencegah pengiriman ganda.

Navigasi utama dapat digunakan melalui keyboard dan memiliki fokus yang terlihat. Status serta urgensi selalu memiliki teks, sehingga pengguna tidak bergantung pada warna. Tampilan diuji pada lebar 360, 768, dan 1.280 piksel; tabel boleh bergulir di dalam kontainernya. Detail tiket tetap terbaca tanpa memotong isi penting.

Saat akses ditolak, halaman tidak menampilkan isi tiket atau mengonfirmasi identitas pemilik. Sesi habis, data tidak ditemukan, layanan gagal, hasil kosong, dan konflik pembaruan memiliki pesan yang berbeda sesuai konteks. Data yang ditolak tidak boleh tetap tersedia dalam HTML awal atau payload halaman.

### FR16 Konfigurasi identitas kampus P0

Admin mengatur nama kampus, nama aplikasi, zona waktu, jam layanan, serta kontak bantuan. Nilai divalidasi, disimpan persisten, dan perubahannya masuk audit. Kriteria penerimaan: hanya admin aktif dapat mengubah pengaturan; identitas tampil konsisten pada UI, metadata, dan email; perubahan zona waktu tidak mengubah waktu UTC tersimpan; nama kampus tertentu tidak tertanam dalam kode produksi. Tipografi hitam Times New Roman digunakan pada dokumen PRD.

<!-- pagebreak -->

## 13 Model data dan kamus inti

Model berikut adalah target logis. Migrasi rinci diturunkan saat implementasi dan tidak menimpa data produksi secara langsung.

| Entitas | Atribut inti dan aturan |
| --- | --- |
| profiles | id terhubung auth.users; nama 2–100 karakter; email; NIM atau NIP opsional; role; is_active; waktu pembuatan dan perubahan. Role hanya diubah jalur admin |
| tickets | UUID; nomor unik; reporter_id; assigned_to opsional; judul; kategori; deskripsi; incident_time opsional; time_unknown; urgensi; status; resolution_type; resolution_summary; duplicate_of opsional; version; waktu respons dan penyelesaian |
| ticket_messages | UUID; ticket_id; author_id; body; visibility public atau internal; created_at. Bersifat append-only bagi pengguna aplikasi |
| ticket_attachments | UUID; ticket_id; message_id opsional; uploader_id; storage_path privat; nama asli; MIME terverifikasi; ukuran; created_at; status pemrosesan. URL sementara tidak disimpan |
| ticket_events | UUID; ticket_id; actor_id; jenis; nilai sebelum dan sesudah yang diizinkan; visibility; request_id; created_at. Merekam perubahan dan siklus tiket |
| notifications | UUID; recipient_id; ticket_id; event_id; judul; ringkasan aman; read_at opsional; created_at. Unik untuk pasangan event dan penerima |
| audit_events | UUID; actor_id; objek; tindakan; nilai perubahan aman; request_id; waktu. Akses admin; perubahan dilakukan prosedur sistem |
| campus_settings | Satu konfigurasi aktif: nama kampus; nama aplikasi; zona waktu; kontak layanan; jam layanan; versi panduan triase |
| idempotency_requests | Pengguna; kunci permintaan; jenis tindakan; hash input; hasil; kedaluwarsa. Digunakan mencegah pengiriman berulang |

Relasi: satu profil memiliki banyak tiket sebagai pelapor; satu petugas menangani banyak tiket; satu tiket memiliki banyak pesan, lampiran, event, dan notifikasi. Semua referensi diperiksa dengan foreign key. Tidak ada tenant_id pada rilis pertama karena satu deployment hanya melayani satu kampus.

ID teknis menggunakan UUID; nomor tiket merupakan label manusia dengan format INC-TAHUN-URUTAN. Urutan tidak direset tahunan pada rilis pertama, minimal enam digit dan dapat bertambah. Nomor dibuat database, tetap unik saat konkurensi, dan tidak diubah setelah diterbitkan.

Waktu disimpan dalam UTC dengan tipe yang mempertahankan zona waktu. Metadata kronologi menggunakan waktu server. Waktu kejadian yang diisi pengguna berbeda dari waktu pembuatan tiket dan tidak boleh menggantikan urutan audit.

<!-- pagebreak -->

## 14 Konsistensi validasi dan aturan data

### Invarian yang harus selalu berlaku

- Reporter tiket adalah identitas sesi saat pembuatan dan tidak dapat diganti lewat form. Petugas penanganan harus profil tim TI aktif.
- Tiket baru berstatus Diterima. Tiket Diproses memiliki petugas serta urgensi yang sudah ditetapkan. Tiket Selesai memiliki hasil, ringkasan, waktu selesai, dan event penutupan.
- Setiap perubahan penanganan memiliki event dan actor yang valid. Mutasi gagal tidak boleh menghasilkan catatan keberhasilan atau notifikasi palsu.
- Pesan internal hanya terbaca tim TI dan admin, termasuk melalui query langsung serta relasi atau agregasi.
- Nilai enum dan panjang teks diperiksa server dan constraint database. Hanya field yang diizinkan per operasi diterima; field tambahan ditolak.
- Pengguna biasa tidak dapat memperbarui role, menonaktifkan akun lain, mengubah identitas event, atau membuat notifikasi untuk pengguna lain.

### Transaksi dan konkurensi

Perubahan status, triase, penugasan, event, dan notifikasi dilakukan melalui prosedur transaksi yang memeriksa kewenangan. Setiap tiket membawa version; pembaruan menyertakan versi yang terakhir dilihat. Perubahan terhadap versi usang mengembalikan konflik dan meminta pemuatan ulang.

Pembuatan tiket menggunakan kunci idempotensi per pengguna dan operasi. Pengulangan kunci dengan isi yang sama mengembalikan hasil terdahulu; penggunaan ulang dengan isi berbeda ditolak. Penyimpanan kunci minimal 24 jam merupakan usulan awal. Dua permintaan bersamaan tidak menghasilkan nomor atau event ganda.

### Lampiran dan kegagalan lintas layanan

Database dan object storage tidak berada dalam satu transaksi. Sistem menggunakan tahapan unggah, pencatatan objek, asosiasi tiket atau pesan, dan pembersihan kegagalan. Objek yang belum terasosiasi tidak dapat dibaca pengguna lain. Pekerjaan pembersihan mencatat hasilnya dan tidak menghapus lampiran yang sudah berhasil terhubung.

### Penghapusan dan retensi

Tidak ada tombol hapus permanen tiket pada rilis pertama. Akun dinonaktifkan, sedangkan data historis dipertahankan sampai masa retensi disepakati. Foreign key tidak boleh menghapus riwayat insiden secara berantai hanya karena akun dihapus. Prosedur retensi memeriksa kebutuhan penanganan yang masih aktif, lampiran, salinan cadangan, dan audit pemusnahan.

<!-- pagebreak -->

## 15 Panduan urgensi dan metrik layanan

Klasifikasi dilakukan petugas berdasarkan informasi yang tersedia dan dapat direvisi dengan alasan. Kategori tidak otomatis menentukan urgensi; dua laporan phishing dapat memiliki dampak yang berbeda.

| Urgensi | Panduan penilaian awal | Contoh indikatif |
| --- | --- | --- |
| Kritis | Ancaman aktif yang berdampak luas pada layanan atau data penting dan membutuhkan koordinasi segera | Dugaan pengambilalihan akun istimewa disertai aktivitas aktif atau layanan utama terkompromi |
| Tinggi | Dampak signifikan atau potensi meluas, sementara cakupan belum menyeluruh | Beberapa akun terindikasi diambil alih atau kampanye phishing yang berhasil memperoleh akses |
| Sedang | Dampak terbatas dan masih dapat dikendalikan melalui penanganan terjadwal | Satu akun dicurigai disalahgunakan tanpa bukti perluasan |
| Rendah | Informasi atau dugaan awal dengan dampak kecil dan tanpa indikasi gangguan aktif | Pesan mencurigakan dilaporkan tanpa interaksi pengguna |

Contoh membantu triase dan tidak menggantikan analisis teknis. Insiden dengan data belum cukup tetap memakai Belum Ditentukan sampai ditinjau; antrean ini harus terlihat jelas agar tidak dianggap aman.

### Definisi metrik

- Waktu triase: first_triaged_at dikurangi created_at.
- Waktu respons pertama: first_public_response_at dikurangi created_at. Catatan internal atau sekadar penugasan tidak dihitung sebagai respons kepada pelapor.
- Waktu penyelesaian: waktu penutupan pada suatu siklus dikurangi waktu awal siklus. Ringkasan juga menampilkan waktu sejak laporan pertama jika tiket pernah dibuka kembali.
- Backlog aktif: tiket Diterima dan Diproses. Tiket belum ditugaskan: tiket aktif dengan assigned_to kosong.
- Tiket kritis aktif: urgensi Kritis dan status selain Selesai. Jumlah per kategori dihitung dengan periode pembuatan yang dinyatakan secara eksplisit.

Rilis pertama menampilkan durasi berlalu menurut kalender. Target respons atau SLA tidak diberi angka baku tanpa kesepakatan jam layanan dan ketersediaan petugas kampus. Jika diaktifkan pada P1, definisi kalender kerja, hari libur, jeda waktu, serta eskalasi harus disepakati dan diuji sebelum label terlambat ditampilkan.

<!-- pagebreak -->

## 16 Kebutuhan keamanan dan privasi

### NFR01 Otorisasi berlapis P0

Setiap tindakan server memverifikasi sesi, status akun, role, dan kewenangan terhadap objek. Pemeriksaan halaman tidak menggantikan pemeriksaan tindakan. Query database menggunakan Row Level Security dan pembatasan kolom atau prosedur yang aman; rahasia server tidak dikirim ke browser [R2][R3].

Kriteria penerimaan: uji akun A terhadap tiket akun B ditolak; perubahan role melalui profil dan metadata ditolak; pelapor tidak mengubah atribut penanganan; akun anonim tidak membaca profil kampus; jalur langsung ke database dan storage mengikuti kewenangan yang sama dengan UI.

### NFR02 Lampiran dan kerahasiaan P0

Lampiran privat mengikuti FR05. Tautan bukti tidak dikirim melalui email atau disimpan dalam log umum. Pembacaan berkas diperiksa terhadap tiket yang sesuai. Respons privat diberi aturan cache yang sesuai. Nama file dan path tidak menjadi satu-satunya alat kontrol akses [R4][R5].

### NFR03 Pembatasan penyalahgunaan P0

Usulan awal: maksimal 5 percobaan login gagal per akun dan alamat IP dalam 15 menit dengan penundaan sementara, tanpa pemblokiran permanen otomatis; maksimal 10 tiket per pengguna per jam dan 30 pesan per pengguna per 10 menit. Nilai dapat dikonfigurasi, diterapkan server, dan diuji pada penyimpanan pembatas yang tetap berlaku lintas proses. Konfigurasi penyedia autentikasi harus diperiksa agar batas yang dipilih benar-benar dapat diterapkan.

### NFR04 Data minimum dan rahasia P0

Form memberi panduan agar tidak memasukkan sandi, token, kode pemulihan, atau data pribadi yang tidak diperlukan. Data profil hanya dibagikan sesuai tujuan penanganan. Log teknis memakai ID korelasi dan kode error, bukan isi tiket, kredensial, atau token. Perubahan role memakai endpoint admin di server; kredensial istimewa tidak digunakan untuk query umum pengguna.

### NFR05 Mode produksi P0

Mode demo dan produksi ditentukan secara eksplisit. Produksi tidak memuat tombol demo, identitas contoh, atau penyimpanan memori. Konfigurasi wajib yang hilang menyebabkan kegagalan startup dengan pesan untuk operator; sistem tidak diam-diam berpindah ke demo. Penyimpanan data produksi hanya pada layanan persisten yang disiapkan.

MFA untuk akun istimewa masuk P1. Kesiapan layanan juga memerlukan HTTPS, konfigurasi cookie yang sesuai penyedia sesi, pemeriksaan dependensi, dan pengujian akses sebelum rilis. Rancangan ini tidak mengklaim sertifikasi atau kepatuhan hukum tertentu.

<!-- pagebreak -->

## 17 Kinerja ketahanan dan aksesibilitas

Angka berikut adalah target awal untuk uji penerimaan dan perlu disesuaikan bila hasil pengukuran kapasitas kampus berbeda. Angka ini bukan kapasitas aplikasi yang telah dibuktikan.

| ID | Kebutuhan dan target usulan | Metode verifikasi |
| --- | --- | --- |
| NFR06 | Data uji 1.000 akun dan 10.000 tiket; 50 pengguna aktif bersamaan dalam campuran baca dan mutasi | Uji beban staging dengan data buatan dan distribusi skenario yang dicatat |
| NFR07 | P95 respons server daftar atau detail paling lama 2 detik; mutasi tiket tanpa unggah paling lama 3 detik | Ukur minimal 500 permintaan setelah pemanasan; catat wilayah server dan kondisi jaringan |
| NFR08 | Kegagalan server yang tidak direncanakan kurang dari 1 persen selama uji beban | Bedakan error server dari penolakan validasi dan akses yang memang diharapkan |
| NFR09 | Seluruh alur P0 dapat diselesaikan di perangkat lebar 360 piksel dan browser desktop utama | Uji manual pada browser yang disepakati dan navigasi keyboard |
| NFR10 | Tidak ada data tiket yang hilang setelah restart aplikasi | Buat dan ubah tiket, restart server, lalu cocokkan database, event, dan lampiran |
| NFR11 | Backup harian dengan target RPO 24 jam dan RTO 4 jam | Simulasi restore ke lingkungan terpisah; catat waktu dan kelengkapan hasil |

RPO adalah sasaran maksimum data yang berpotensi hilang sejak cadangan terakhir. RTO adalah sasaran waktu pemulihan. Target 24 jam dan 4 jam memerlukan metode backup, akses operator, dan kapasitas yang mendukung. Bila hasil latihan tidak memenuhi target, rencana operasi diperbaiki sebelum rilis.

Query daftar harus memakai pagination serta indeks yang sesuai dengan filter. Statistik tidak menghitung hanya halaman yang sedang tampil. Proses unggah memiliki indikator dan batas ukuran; target latensi mutasi di atas tidak memasukkan transfer file yang bergantung jaringan pengguna.

Jika database atau storage gagal, sistem menyatakan tindakan gagal atau tertunda dengan jelas. Pengguna tidak diberi data contoh sebagai pengganti data nyata. Pemulihan tidak mengulang notifikasi atau membuat tiket ganda. UI menyediakan jalur mencoba ulang dan kontak layanan kampus yang dapat dikonfigurasi.

<!-- pagebreak -->

## 18 Rancangan arsitektur dan operasi data

Browser mengakses aplikasi Next.js. Lapisan server memvalidasi identitas serta aturan produk, kemudian mengakses PostgreSQL melalui Supabase sesuai konteks pengguna. Supabase Auth mengelola autentikasi; private storage menyimpan gambar. Akses administratif istimewa dipisahkan dari query pengguna biasa.

### Komponen yang dipertahankan dan diperbaiki

- App Router, komponen UI, dan struktur dashboard yang sudah ada menjadi dasar antarmuka.
- Helper Supabase dipisahkan untuk browser dan server per permintaan. Penanganan sesi mengikuti pola SSR yang cocok dengan versi terpilih; nama middleware atau proxy tidak disalin tanpa menyesuaikan versi [R1].
- Lapisan data memusatkan otorisasi, proyeksi field yang aman, validasi, dan penanganan error. Server Action tetap memeriksa ulang kewenangan pada saat tindakan dilakukan [R3].
- Mutasi tiket yang memerlukan beberapa tabel menggunakan transaksi atau fungsi database yang memeriksa caller. Perubahan role hanya lewat jalur admin dan direkam dalam audit.
- Notifikasi P0 disimpan bersama event. Jika menggunakan outbox, worker memiliki mekanisme retry, penanda hasil, dan deduplikasi.

### Konfigurasi dan lingkungan

Pisahkan development, staging, dan produksi dengan layanan serta data yang berbeda. Gunakan variabel lingkungan untuk koneksi layanan, mode aplikasi, URL dasar, dan rahasia server; identitas kampus serta jam layanan disimpan sebagai konfigurasi yang dapat dikelola admin. Kredensial tidak ditaruh di repositori atau dokumen pengguna.

Domain, wilayah penyimpanan, kuota storage, layanan email autentikasi, paket hosting, dan biaya operasional diputuskan sebelum pilot. PRD ini tidak menetapkan harga layanan vendor. Anggaran Rp400.000 dalam laporan awal merupakan estimasi prototipe dan perlu dihitung ulang untuk operasi pengguna nyata.

### Pemantauan

Operator memantau uptime, kegagalan login, error server, gagal unggah, penumpukan outbox bila dipakai, penggunaan storage, dan kegagalan backup. Log menggunakan ID korelasi sehingga laporan pengguna dapat ditelusuri tanpa menampilkan data insiden. Kanal pemberitahuan operator dan kontak cadangan harus ditetapkan sebelum deployment.

<!-- pagebreak -->

## 19 Migrasi dari kode yang tersedia

### Urutan perbaikan P0

1. Catat kondisi repositori dan buat lingkungan staging. Simpan daftar versi, konfigurasi, serta cadangan jika sudah ada data nyata. Pengembangan tidak langsung menjalankan perubahan destruktif pada produksi.
2. Pisahkan mode demo secara eksplisit. Tambahkan autentikasi nyata, undangan akun, pemulihan sandi, pemeriksaan akun aktif, dan pengujian sesi.
3. Perbaiki kebijakan profil: role tidak berasal dari metadata pengguna; perubahan role dan status hanya jalur admin. Batasi pembacaan data profil sesuai kebutuhan.
4. Perbaiki mutasi tiket: field pelapor dipisahkan dari field penanganan; penugasan dan transisi mengikuti matriks; event dan notifikasi konsisten.
5. Tambahkan tabel pesan, lampiran privat, event atau adaptasi ticket_logs, audit, dan version. Jadikan waktu kejadian opsional dengan flag eksplisit.
6. Hubungkan pencarian dan filter UI, pagination, total data, daftar notifikasi, serta dashboard nyata. Ganti array audit dan blok grafik sementara.
7. Pindahkan bukti dari URL publik ke path privat. Jika sudah ada file nyata, inventarisasi, pindahkan, validasi pemetaan, dan nonaktifkan akses publik setelah pemeriksaan.
8. Ganti identitas kampus yang tertanam dengan konfigurasi, selesaikan pengujian, lalu lakukan pilot terbatas.

### Aturan migrasi data

Data demo tidak menjadi data awal produksi. Jika data nyata belum ada, database produksi dimulai dari skema dan admin bootstrap. Jika sudah ada, migrasi harus mempertahankan nomor tiket, pemilik, urutan riwayat, dan relasi bukti. Perubahan yang membutuhkan backfill memiliki aturan serta laporan hasil.

Kolom evidence_url lama tidak cukup untuk beberapa lampiran dan akses privat; migrasi mengisi ticket_attachments lalu memindahkan pemakaian UI ke entitas baru. reporter_additional_notes diganti pesan tambahan tanpa menimpa riwayat yang ada. ticket_logs dapat dipertahankan sebagai tabel event bila skema, visibilitas, dan auditnya memenuhi kontrak produk.

Skema yang memakai penghapusan akun secara cascade perlu dievaluasi sebelum data produksi dipakai. Migrasi baru diuji dari database kosong dan salinan staging, memiliki langkah rollback atau perbaikan maju, serta tidak menganggap perintah CREATE IF NOT EXISTS sudah cukup untuk mengubah skema lama.

<!-- pagebreak -->

## 20 Matriks uji penerimaan

Pengujian dilakukan dengan akun pelapor A dan B, petugas A dan B, admin, akun nonaktif, serta pengunjung anonim. Data uji tidak memuat insiden atau identitas sensitif nyata. Hasil berisi kondisi awal, langkah, hasil harapan, hasil aktual, dan bukti.

| ID uji | Skenario dan hasil yang wajib terbukti | Acuan |
| --- | --- | --- |
| AT01 | Undangan, aktivasi, login, reset, dan logout berjalan; tautan salah ditolak | FR01–03 |
| AT02 | Akun nonaktif ditolak pada permintaan berikutnya; admin terakhir terlindungi | FR03 |
| AT03 | Pelapor A tidak membaca tiket, pesan, profil sensitif, atau berkas pelapor B lewat UI dan permintaan langsung | FR05, NFR01 |
| AT04 | Perubahan role lewat profil, metadata, cookie demo, atau payload tambahan ditolak | FR03, NFR05 |
| AT05 | Laporan valid tersimpan setelah restart; laporan invalid dan kategori liar ditolak | FR04, NFR10 |
| AT06 | Klik ganda dan dua permintaan bersamaan dengan kunci sama menghasilkan satu tiket | FR04, bagian 14 |
| AT07 | Gambar valid diterima; file palsu, berlebih, executable, dan URL privat tak berizin ditolak | FR05 |
| AT08 | Dua petugas mengambil tiket bersamaan; satu berhasil dan satu menerima konflik | FR08 |
| AT09 | Petugas bukan pemilik tidak mengubah penanganan; admin dapat mengalihkan dengan alasan | FR08–09 |
| AT10 | Transisi ilegal atau penyelesaian tanpa ringkasan ditolak; buka kembali menjaga riwayat | FR09 |
| AT11 | Gagal menyimpan event membatalkan perubahan tiket; notifikasi tidak menjadi ganda | FR09, FR11–12 |
| AT12 | Pesan internal tidak bocor kepada pelapor lewat payload, notifikasi, atau query | FR10 |
| AT13 | Cari, filter, urutan, pagination, total, dan metrik cocok dengan data lebih dari satu halaman | FR06, FR13 |
| AT14 | Notifikasi sesuai event; tandai dibaca tidak memengaruhi akun lain | FR12 |
| AT15 | Audit memakai data aktual dan tidak dapat diedit atau dihapus pengguna | FR14 |
| AT16 | Uji lebar layar, keyboard, latensi, error rate, serta 50 pengguna memenuhi target | NFR06–09 |
| AT17 | Restore memulihkan database dan objek lampiran; referensi keduanya tetap cocok | NFR11 |
| AT18 | Konfigurasi produksi hilang membuat startup gagal; tombol serta data demo tidak tersedia | NFR05 |
| AT19 | Pengaturan kampus hanya dapat diubah admin, tersimpan setelah restart, dan dipakai konsisten di antarmuka | FR16 |

Tambahkan pengujian satuan untuk transisi, otorisasi field, perhitungan metrik, dan idempotensi; pengujian integrasi untuk transaksi, RLS, storage, serta email; pengujian end-to-end untuk ketiga peran; dan uji pengguna untuk keterpahaman alur.

<!-- pagebreak -->

## 21 Rencana pengembangan dua belas minggu

Rencana dimulai dari kode yang sudah tersedia. Target mingguan ditinjau berdasarkan hasil kerja yang dapat didemonstrasikan dan diuji. Pekerjaan keamanan, data, dan pengujian berjalan sepanjang pengembangan.

| Minggu | Fokus | Hasil yang menjadi syarat lanjut |
| --- | --- | --- |
| 1 | Kesepakatan PRD, inventaris kode, pilihan versi, dan setup staging | Backlog P0, matriks akses, skema target, dan konfigurasi lingkungan tercatat |
| 2 | Login, sesi, aktivasi, reset, dan mode produksi | AT01 serta sebagian AT18 lulus di staging |
| 3 | Kelola pengguna, pembatasan role, RLS, dan akun nonaktif | AT02–04 lulus; jalur admin terpisah |
| 4 | Form, validasi, nomor tiket, transaksi pembuatan, dan idempotensi | AT05–06 lulus dengan database nyata |
| 5 | Lampiran privat, pesan susulan, dan visibilitas internal | AT07 dan AT12 lulus |
| 6 | Antrean, filter, pagination, pengambilan, dan pengalihan tugas | AT08–09 dan sebagian AT13 lulus |
| 7 | Transisi, penyelesaian, pembukaan kembali, dan event | AT10–11 lulus |
| 8 | Notifikasi, ringkasan admin, audit, dan identitas kampus | AT13–15 serta AT18 lulus |
| 9 | Integrasi, pemeriksaan akses menyeluruh, dan perbaikan bug | Seluruh skenario akses P0 lulus; masalah prioritas tinggi tercatat dan ditangani |
| 10 | Beban, perangkat, backup, restore, dan kesiapan operasi | AT16–17 lulus atau target direvisi secara sadar dengan bukti |
| 11 | Pilot terbatas dengan perwakilan pengguna dan tim TI | Minimal 10 peserta dan 20 tiket uji; umpan balik serta perbaikan terkumpul |
| 12 | Perbaikan akhir, pemeriksaan rilis, dokumentasi, dan serah terima | Semua P0 lulus, operator siap, dan keputusan rilis tercatat |

Pembagian kerja awal mengikuti peran yang tercantum dalam README sebagai usulan: Arya untuk koordinasi dan backend; Rahmat untuk analisis sistem dan backend; Najwarizqa untuk UI/UX; Aldza untuk frontend dan QA. Kelompok mengonfirmasi pembagian ini pada minggu pertama. Pengujian akses dan review perubahan dilakukan oleh anggota selain pembuat perubahan bila memungkinkan.

P1 hanya dikerjakan setelah P0 terkait stabil. Jika kapasitas terbatas, fitur grafik, ekspor, realtime, dan email pembaruan ditunda lebih dahulu. Pengurangan fungsi P0 memerlukan revisi PRD dan peninjauan dampak terhadap kelayakan penggunaan nyata.

<!-- pagebreak -->

## 22 Kesiapan operasi dan keputusan rilis

### Backup dan pemulihan P0

Operator menyiapkan cadangan database dan objek storage secara terpisah. Dokumentasi Supabase menyatakan backup database tidak mencakup objek yang disimpan melalui Storage API [R6]. Metode yang dipilih harus mencadangkan keduanya, memiliki kontrol akses, dan diuji pemulihannya. Ketersediaan fasilitas backup bergantung pada layanan yang dipilih dan harus diperiksa saat setup.

Sebelum pilot, lakukan restore ke lingkungan terpisah: cocokkan jumlah tiket, sampel pesan, audit, akun atau metode pemulihan identitas, dan akses lampiran. Ukur RPO serta RTO. Operator mencatat siapa yang boleh memulihkan, di mana cadangan tersedia, dan cara mengatasi kegagalan backup.

### Syarat rilis pengguna nyata

- Seluruh P0 dan AT01–AT19 lulus dengan bukti; tidak ada temuan terbuka yang memungkinkan akses data tanpa hak, perubahan role ilegal, kehilangan data, atau alur inti gagal.
- Tidak ada demo login, data contoh, bukti publik, atau konfigurasi rahasia di sisi pengguna pada lingkungan produksi.
- Domain, HTTPS, email aktivasi atau reset, admin awal, kontak layanan, jam kerja, serta operator harian siap.
- Kebijakan retensi, lokasi penyimpanan, metode backup, kapasitas, dan biaya operasional telah disepakati pihak yang akan menggunakan layanan.
- Panduan pelapor, panduan petugas, panduan admin, catatan migrasi, serta prosedur gangguan dan rollback tersedia.
- Perwakilan kelompok dan unit TI menerima hasil pilot serta mencatat keputusan untuk membuka akses lebih luas.

### Pemantauan setelah rilis

Selama dua minggu pertama, operator meninjau error, kapasitas, tiket tanpa petugas, kegagalan notifikasi, dan hasil backup setiap hari layanan. Pengguna memperoleh kanal bantuan jika tidak bisa masuk atau jika aplikasi sendiri mengalami gangguan. Koordinasi insiden aplikasi menggunakan kanal cadangan yang disepakati.

Jika ditemukan kebocoran akses atau kegagalan integritas, operator membatasi akses, menjaga bukti log, memperbaiki atau mengembalikan versi aplikasi, dan memverifikasi data sebelum layanan dibuka kembali. Migrasi database yang telah mengubah data tidak diasumsikan dapat dipulihkan hanya dengan mengganti versi kode.

<!-- pagebreak -->

## 23 Risiko ketergantungan dan keputusan lanjutan

| Risiko | Pengendalian dan penanggung jawab awal |
| --- | --- |
| Demo dianggap siap produksi | Pisahkan mode, buktikan alur akun dan database nyata; backend dan QA |
| Perubahan role atau akses tiket terlalu luas | Pembatasan field, otorisasi server, serta uji akses database langsung; backend dan reviewer |
| Bukti insiden terbuka | Bucket privat, akses tiket, tautan singkat, serta uji anonim; backend dan QA |
| Perubahan tiket dan riwayat tidak konsisten | Transaksi, idempotensi, konflik versi, serta uji kegagalan; backend |
| Petugas tidak tersedia atau urgensi keliru | Jam layanan, panduan triase, penanggung jawab, serta eskalasi manusia; unit TI |
| Kuota layanan atau biaya tidak memadai | Pantau kapasitas dan susun anggaran nyata sebelum pilot; koordinator proyek dan operator |
| Perubahan kebutuhan selama pengembangan | Catat perubahan dan dampaknya pada P0, jadwal, serta pengujian; koordinator proyek |

### Register keputusan

| ID | Pokok keputusan | Status dan tindakan |
| --- | --- | --- |
| D01 | Penggunaan nyata, satu kampus per pemasangan, 12 minggu | Ditetapkan pengguna |
| D02 | Tiga role, undangan admin, dan tiga status utama | Usulan baseline PRD; ditinjau kelompok pada minggu 1 |
| D03 | Nama kampus, domain aplikasi, kontak layanan, dan zona waktu | Diisi sesuai kampus pengguna sebelum pilot; default waktu tampilan Asia/Jakarta diusulkan |
| D04 | Petugas boleh membaca semua tiket kampus | Usulan baseline; konfirmasi kebutuhan kerahasiaan sebelum menerima data nyata |
| D05 | Retensi tiket, lampiran, audit, dan cadangan | Ditetapkan kampus dan operator sebelum rilis; tidak ada pemusnahan otomatis sebelum aturan disetujui |
| D06 | Kapasitas, paket hosting, lokasi data, dan anggaran operasi | Diukur serta diputuskan minggu 1–2; biaya prototipe tidak menjadi janji biaya produksi |
| D07 | SLA dan eskalasi otomatis | P1; baru diaktifkan setelah jam layanan dan target petugas disepakati |
| D08 | Versi framework dan SDK target | Dipilih pada minggu 1 dari versi yang sesuai dukungan vendor dan hasil kompatibilitas; versi repo adalah titik awal |

Ketergantungan utama: akses proyek Supabase, domain, layanan email autentikasi, akun hosting, perwakilan unit TI, serta perangkat uji. Koordinator mencatat pemilik dan tenggat setiap ketergantungan. Ketergantungan yang belum siap tidak disamarkan dengan penggunaan data demo pada rilis produksi.

Perubahan kebutuhan dicatat dengan alasan, pihak pengusul, dampak data atau akses, prioritas, dan kriteria penerimaan. Nomor versi PRD dinaikkan bila keputusan produk berubah; backlog dan hasil pengujian harus diperbarui mengikuti versi yang disepakati.

<!-- pagebreak -->

## 24 Referensi dan keterlacakan

### Sumber keputusan produk

Keputusan penggunaan nyata, satu kampus per pemasangan, dan durasi 12 minggu berasal dari arahan pemilik proyek pada 17 Oktober 2026. Judul, tujuan awal, deliverable, dan identitas anggota berasal dari kebutuhan kelompok. PRD ini merupakan pengembangan kebutuhan dari laporan Business Case dan Project Charter sebelumnya.

### Sumber pemeriksaan implementasi

Lokasi proyek: C:/Users/rafi/Documents/semester5/project management/Sistem-Informasi-Tiket-Cyber-Sec.

- package.json: teknologi dan versi dependensi yang tercantum.
- README.md dan TODO.md: deskripsi proyek, pembagian kerja, serta rencana yang ditulis di repositori; klaim lulus pengujian di dokumen ini belum diverifikasi ulang.
- src/types/index.ts: role, status, kategori, dan entitas awal.
- src/lib/supabase/client.ts: pemilihan demo dan helper sesi.
- src/lib/supabase/storage.ts: unggah bukti dan URL publik.
- src/lib/db/queries.ts: query tiket, statistik, dan jumlah notifikasi.
- src/lib/demo/store.ts: penyimpanan demo dalam memori.
- src/app/(auth)/login/page.tsx: tombol login demo.
- src/app/(dashboard)/lapor, it, dan admin: halaman form, antrean, detail, statistik, serta audit yang diperiksa.
- supabase-migrations/schema.sql: skema awal, trigger profil, policy akses, dan konfigurasi bucket.

### Referensi teknis primer

[R1] Supabase — Creating a client for SSR. https://supabase.com/docs/guides/auth/server-side/creating-a-client

[R2] Supabase — Row Level Security. https://supabase.com/docs/guides/database/postgres/row-level-security

[R3] Next.js — How to think about data security. https://nextjs.org/docs/app/guides/data-security

[R4] OWASP — File Upload Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html

[R5] Supabase — Serving assets from Storage. https://supabase.com/docs/guides/storage/serving/downloads

[R6] Supabase — Database Backups. https://supabase.com/docs/guides/platform/backups

Referensi teknis diakses pada 17 Oktober 2026. Rujukan mendukung pola autentikasi, otorisasi, unggah privat, dan pemulihan. Batas ukuran, angka kinerja, kebijakan role, serta urutan pengembangan adalah rancangan produk dalam PRD ini, bukan angka baku yang diklaim berasal dari vendor.
