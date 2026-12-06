# Laporan Review Kesesuaian Project dengan PRD

Tanggal pemeriksaan: 17 Oktober 2026  
Dokumen acuan: [PRD Sistem Tiket Insiden Siber Kampus](PRD_Sistem_Tiket_Insiden_Siber_Kampus.md) versi 1.0  
Metode: pemeriksaan kode sumber, skema SQL, TypeScript, dan lint pada repository lokal.

## 1. Kesimpulan

Project masih berupa prototipe demo dan belum memenuhi kebutuhan P0 untuk penggunaan nyata. Sebagian besar selisih implementasi sudah dijelaskan dengan tepat pada bagian 2 dan 19 PRD.

Masalah utama mencakup pembatasan akses database, lampiran publik, autentikasi yang belum lengkap, mode produksi, serta konsistensi perubahan tiket dan riwayat. Kelulusan TypeScript dan lint tidak membuktikan bahwa aturan produk maupun hak akses sudah terpenuhi.

Prioritas temuan dalam laporan ini menunjukkan tingkat urgensi perbaikan. Istilah Kritis, Tinggi, dan Sedang bukan pengganti kategori P0/P1/P2 dalam PRD dan bukan nilai urgensi tiket aplikasi. Temuan Sedang yang mengacu pada kebutuhan P0 tetap wajib diselesaikan sebelum rilis pengguna nyata.

## 2. Temuan dan Perbaikan

### T01 — Perubahan role pengguna belum dibatasi

- **Prioritas:** Kritis.
- **Acuan PRD:** FR03, NFR01; AT04.
- **Bukti:** [policy pembaruan profil](../supabase-migrations/schema.sql#L180) mengizinkan pengguna memperbarui profil sendiri tanpa pembatasan kolom `role`. [Trigger pembuatan profil](../supabase-migrations/schema.sql#L34) juga mengambil role dari metadata pengguna.
- **Dampak:** aturan yang tertulis membuka kemungkinan perubahan kewenangan melalui permintaan langsung. Kondisi aktual pada server Supabase belum diuji.
- **Perbaikan:** batasi field profil yang boleh diperbarui pengguna; ubah role hanya melalui jalur admin yang terotorisasi dan tercatat dalam audit. Jangan percaya role dari metadata yang dapat dikirim pengguna.
- **Verifikasi:** perubahan role melalui profil, metadata, dan payload tambahan ditolak; perubahan melalui admin yang berwenang berhasil dan menghasilkan audit.

### T02 — Hak pembaruan tiket terlalu luas

- **Prioritas:** Kritis.
- **Acuan PRD:** FR08–09, NFR01; AT03, AT09.
- **Bukti:** [policy pembaruan tiket](../supabase-migrations/schema.sql#L196) mengizinkan pelapor memperbarui baris tiketnya tanpa pembatasan kolom penanganan. Petugas juga belum dibatasi pada tiket yang ditugaskan kepadanya.
- **Dampak:** pelapor berpotensi mengubah status, urgensi, atau penugasan melalui database langsung. Petugas lain dapat mengubah penanganan di luar penugasannya.
- **Perbaikan:** pisahkan operasi pelapor, petugas, dan admin. Periksa identitas, status akun, role, kepemilikan, serta field yang diizinkan di server dan database.
- **Verifikasi:** pelapor tidak dapat mengubah atribut penanganan; petugas yang bukan penanggung jawab ditolak; admin dapat melakukan pengalihan sesuai aturan.

### T03 — Lampiran bukti menggunakan akses publik

- **Prioritas:** Kritis.
- **Acuan PRD:** FR05, NFR02; AT07.
- **Bukti:** [konfigurasi bucket evidence](../supabase-migrations/schema.sql#L231) menetapkan bucket publik. [Helper unggah](../src/lib/supabase/storage.ts) menghasilkan URL publik dan baru memeriksa ukuran serta MIME yang diberikan berkas.
- **Dampak:** bukti insiden dapat diakses lewat URL publik tanpa pemeriksaan kewenangan terhadap tiket. Pemeriksaan isi gambar belum memenuhi PRD.
- **Perbaikan:** gunakan bucket privat, simpan path objek, periksa akses tiket sebelum mengambil berkas, dan gunakan tautan sementara maksimal 60 detik atau pengiriman melalui server terautentikasi. Tambahkan pemeriksaan ekstensi, tanda berkas, kemampuan decode, dimensi, kuota per tiket, serta pelacakan objek yatim.
- **Verifikasi:** pengguna anonim dan pengguna lain tidak dapat membaca bukti; gambar palsu atau melebihi batas ditolak.

### T04 — Alur autentikasi nyata belum tersedia

- **Prioritas:** Tinggi.
- **Acuan PRD:** FR01–03; AT01–02.
- **Bukti:** [halaman login](../src/app/(auth)/login/page.tsx#L64) hanya menyediakan tombol demo. [Client Supabase](../src/lib/supabase/client.ts) memakai instance tingkat modul dan belum menerapkan client server per permintaan dengan integrasi sesi SSR yang diminta PRD. Skema profil belum memiliki status akun aktif.
- **Dampak:** pengguna nyata belum memiliki alur login email/sandi, undangan, aktivasi, pemulihan sandi, dan penonaktifan akun yang lengkap.
- **Perbaikan:** implementasikan autentikasi nyata, sesi SSR per permintaan, pemeriksaan akun aktif, undangan admin, aktivasi, reset sandi, logout, serta perlindungan admin terakhir.
- **Verifikasi:** seluruh alur akun berhasil dengan akun nyata; akun nonaktif ditolak pada permintaan berikutnya; sesi antar pengguna tidak tertukar.

### T05 — Konfigurasi hilang otomatis mengaktifkan demo

- **Prioritas:** Tinggi.
- **Acuan PRD:** NFR05; AT18.
- **Bukti:** [pemilihan mode aplikasi](../src/lib/supabase/client.ts#L17) mengaktifkan demo ketika URL atau anon key Supabase kosong. Tombol demo pada halaman login juga belum dibatasi berdasarkan mode.
- **Dampak:** kesalahan konfigurasi produksi dapat membuat aplikasi memakai data contoh dan penyimpanan memori, alih-alih menghentikan startup.
- **Perbaikan:** tentukan mode secara eksplisit; validasi konfigurasi wajib; hentikan startup produksi jika konfigurasi tidak lengkap. Nonaktifkan tindakan, tombol, dan penyimpanan demo pada produksi.
- **Verifikasi:** konfigurasi produksi yang hilang menyebabkan startup gagal dengan pesan operator; login demo tidak tersedia pada produksi.

### T06 — Aturan transisi dan penyelesaian tiket belum ditegakkan

- **Prioritas:** Tinggi.
- **Acuan PRD:** FR07–09; AT09–10.
- **Bukti:** [tindakan pembaruan tiket petugas](../src/app/(dashboard)/it/tiket/[id]/page.tsx#L25) menerima perubahan status, urgensi, dan penugasan tanpa pemeriksaan aturan transisi PRD. Form belum memuat jenis hasil dan ringkasan penyelesaian yang terstruktur.
- **Dampak:** tiket dapat melompati tahapan atau selesai tanpa prasyarat penanganan. Pembukaan kembali belum dibatasi pada admin dengan alasan.
- **Perbaikan:** tegakkan transisi Diterima → Diproses → Selesai; pembukaan kembali hanya Selesai → Diproses oleh admin. Periksa petugas aktif, urgensi, panjang catatan, hasil penyelesaian, dan referensi duplikat. Periksa ulang kewenangan ketika tindakan dijalankan.
- **Verifikasi:** transisi ilegal dan penyelesaian tanpa data wajib ditolak oleh server serta database; riwayat siklus tetap tersimpan saat dibuka kembali.

### T07 — Mutasi tiket dan riwayat belum atomik

- **Prioritas:** Tinggi.
- **Acuan PRD:** FR04, FR08–11, bagian 14; AT06, AT08, AT11.
- **Bukti:** [pembuatan laporan](../src/app/(dashboard)/lapor/buat/page.tsx#L31) menyimpan tiket lalu riwayat melalui operasi terpisah. Pola serupa terdapat pada pembaruan tiket dan penambahan keterangan. Belum ada kunci idempotensi atau kolom versi untuk konflik pembaruan.
- **Dampak:** tiket dapat berubah meskipun riwayat gagal disimpan; pengiriman ulang dapat menghasilkan tiket ganda; pembaruan bersamaan dapat menimpa pekerjaan petugas lain.
- **Perbaikan:** gunakan transaksi database untuk mutasi dan event, sertakan notifikasi secara atomik atau melalui outbox, tambahkan idempotensi serta pemeriksaan versi. Pengambilan tiket harus atomik.
- **Verifikasi:** kegagalan event membatalkan mutasi; dua pengiriman dengan kunci sama menghasilkan satu tiket; dua petugas yang mengambil tiket bersamaan menghasilkan satu pemenang dan satu konflik.

### T08 — Pencarian, filter, dan pagination belum lengkap

- **Prioritas:** Sedang.
- **Acuan PRD:** FR06; AT13.
- **Bukti:** [kontrol dashboard tim TI](../src/app/(dashboard)/it/dashboard/page.tsx#L33) belum memiliki mekanisme pengiriman parameter. [Query daftar tiket](../src/lib/db/queries.ts#L75) baru mendukung status dan pencarian, tanpa pagination serta urutan prioritas sesuai PRD.
- **Dampak:** kontrol yang terlihat belum mengubah hasil; daftar belum memenuhi kebutuhan penelusuran dan skala data.
- **Perbaikan:** hubungkan kontrol dengan query, tambahkan filter kategori, urgensi, petugas, tanggal, pagination default 20 dan maksimal 100, serta total hasil penuh. Pertahankan parameter saat berpindah halaman dan terapkan urutan triase.
- **Verifikasi:** pencarian dan seluruh filter mengubah hasil dengan benar pada data lebih dari satu halaman; total tidak hanya menghitung baris halaman aktif.

### T09 — Statistik pelapor hanya mencakup 10 tiket terakhir

- **Prioritas:** Sedang.
- **Acuan PRD:** FR06, FR13; AT13.
- **Bukti:** [dashboard pelapor](../src/app/(dashboard)/lapor/dashboard/page.tsx#L13) mengambil maksimal 10 tiket kemudian menghitung total dan jumlah per status dari hasil tersebut.
- **Dampak:** pengguna dengan lebih dari 10 tiket memperoleh angka ringkasan yang tidak mencakup seluruh laporannya; tiket lama belum memiliki jalur pagination.
- **Perbaikan:** pisahkan agregasi seluruh tiket milik pengguna dari query daftar yang dipaginasi. Bedakan kegagalan query dari kondisi tidak ada data.
- **Verifikasi:** ringkasan cocok dengan seluruh dataset pengguna meskipun daftar menampilkan satu halaman saja.

### T10 — Audit dan halaman statistik belum memakai data aktual

- **Prioritas:** Sedang.
- **Acuan PRD:** FR13–15; AT13, AT15.
- **Bukti:** [halaman audit](../src/app/(dashboard)/admin/audit-log/page.tsx#L11) berisi array contoh. [Halaman statistik](../src/app/(dashboard)/admin/statistik/page.tsx#L24) menampilkan blok warna tanpa agregasi data.
- **Dampak:** admin belum dapat menelusuri perubahan sistem aktual atau memakai halaman tersebut sebagai dasar pemantauan.
- **Perbaikan:** simpan audit dari tindakan nyata, sediakan filter, dan cegah edit/hapus oleh pengguna aplikasi. Tampilkan ringkasan atau tabel agregasi aktual sebagai kebutuhan P0. Grafik interaktif dapat ditunda sesuai P1.
- **Verifikasi:** tindakan nyata menghasilkan audit yang sesuai; angka ringkasan cocok dengan data serta periode yang dipilih.

## 3. Kebutuhan Lain yang Belum Lengkap

| Area | Selisih terhadap PRD | Acuan |
| --- | --- | --- |
| Validasi laporan | Server baru memeriksa keberadaan field; panjang judul/deskripsi dan pilihan waktu kejadian Tidak diketahui belum lengkap | FR04 |
| Pesan dan catatan | Belum ada pemisahan pesan publik/internal; kolom keterangan tambahan ditimpa saat diperbarui, walaupun salinan catatan juga dimasukkan ke riwayat melalui operasi terpisah | FR10–11 |
| Tindak lanjut tiket selesai | Form keterangan disembunyikan saat tiket Selesai; permintaan peninjauan dan lampiran susulan belum tersedia | FR05, FR10 |
| Notifikasi | Baru ada penghitung belum dibaca dan data contoh; belum ada pembuatan otomatis, daftar, serta tandai dibaca | FR12 |
| Identitas kampus | Nama kampus masih tertanam di antarmuka; belum ada pengaturan kampus persisten oleh admin | FR16 |
| Pembatasan penyalahgunaan | Belum ditemukan implementasi pembatasan tiket dan pesan lintas proses; konfigurasi pembatasan penyedia autentikasi belum diverifikasi | NFR03 |
| Retensi historis | Beberapa foreign key menggunakan penghapusan berantai dari profil ke tiket atau riwayat; perlu disesuaikan agar penghapusan akun tidak menghilangkan sejarah insiden | Bagian 14 dan 19 |
| Operasional | Belum ada bukti verifikasi backup, restore, pemantauan, dan kesiapan deployment dalam pemeriksaan ini | NFR11, bagian 18 dan 22 |

## 4. Penyesuaian Dokumen PRD

### 4.1 Sahkan keputusan baseline

D02 tentang tiga role, undangan admin, dan tiga status utama, serta D04 tentang akses petugas ke seluruh tiket kampus masih berstatus usulan. Keduanya sudah menjadi dasar matriks akses dan pengujian wajib. Tim perlu mengesahkannya atau merevisi aturan terkait sebelum implementasi dan pengujian penerimaan.

### 4.2 Pisahkan aturan format dokumen dari kebutuhan produk

FR16 mencantumkan ketentuan tipografi hitam Times New Roman untuk dokumen PRD. Ketentuan tersebut sebaiknya dipindahkan ke aturan format dokumen karena tidak mengatur perilaku aplikasi atau konfigurasi kampus.

## 5. Hasil Verifikasi dan Batas Pemeriksaan

| Pemeriksaan | Hasil |
| --- | --- |
| TypeScript: `node node_modules/typescript/bin/tsc --noEmit --incremental false` | Lulus tanpa error |
| Lint: `npm.cmd run lint` | Selesai dengan dua peringatan penggunaan elemen `<img>` pada detail tiket pelapor dan petugas |
| Kesesuaian kode terhadap PRD | Ditemukan selisih sebagaimana dicatat pada bagian 2–3 laporan ini |
| RLS dan Storage pada Supabase terpasang | Belum diuji; temuan berdasarkan skema SQL dan kode lokal |
| Autentikasi produksi, email, konkurensi, beban, backup, dan restore | Belum diuji dalam pemeriksaan ini |

Temuan pada skema lokal tidak membuktikan bahwa konfigurasi yang sama sudah diterapkan pada layanan Supabase. Pengujian langsung dengan akun berbeda tetap diperlukan untuk membuktikan hak akses efektif. Laporan ini juga tidak menyatakan bahwa seluruh AT01–AT19 sudah dijalankan.

Tidak ada kode aplikasi atau skema database yang diubah sebagai bagian dari review ini. Dokumen ini mencatat temuan dan usulan perbaikan, bukan bukti bahwa perbaikan telah diterapkan.

## 6. Urutan Pengerjaan

1. Sahkan keputusan baseline, siapkan staging, dan tetapkan autentikasi serta mode produksi.
2. Perbaiki pembatasan profil, role, dan kewenangan tiket pada server serta database.
3. Terapkan lampiran privat beserta validasi dan kontrol aksesnya.
4. Selesaikan transaksi, idempotensi, konflik versi, penugasan, dan siklus status tiket.
5. Lengkapi pesan, antrean, pencarian, pagination, notifikasi, audit, dan pengaturan kampus.
6. Jalankan matriks uji penerimaan, uji pemulihan, dan pilot terbatas sebelum rilis pengguna nyata.

Seluruh kebutuhan P0 tetap menjadi syarat rilis. Urutan ini mengatur pengerjaan dan tidak menghapus kebutuhan lain dalam PRD.
