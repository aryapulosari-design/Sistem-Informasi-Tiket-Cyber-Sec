# Pemeriksaan langsung dashboard pelapor — Fase 14A

Tanggal: 19 Oktober 2026, Asia/Jakarta. Aplikasi lokal: http://localhost:3000. Hasil otomatis tersedia pada [laporan Fase 14A](phases/FASE-14A.md); pemeriksaan langsung oleh pengguna belum dicatat.

## 1. Pilih akun yang sesuai

Gunakan akun sintetis development. Email/sandi tetap berada di `.test-secrets/fixtures.json`, bukan di dokumen ini. Gunakan `pelaporB` untuk latihan membuat laporan, `petugasA` untuk TI dan `admin` untuk administrator. Keluar sebelum berganti akun, atau gunakan profil browser terpisah agar sesi tidak tertukar.

Manifest `.test-secrets/reporter-dashboard.json` menyediakan akun `empty` untuk melihat keadaan kosong dan `one` untuk melihat satu laporan. **Keduanya digunakan otomatis oleh regresi; gunakan untuk pemeriksaan baca saja.** Jangan mengirim laporan dari akun `empty`, mengubah tiket `one`, atau mengaktifkan `inactiveStaff`. Jika akun kosong terlanjur digunakan, pertahankan datanya; jangan hapus laporan untuk mengosongkannya kembali.

## 2. Periksa sebagai pelapor

| Langkah | Tindakan | Hasil yang diharapkan |
| --- | --- | --- |
| 1 | Login `pelaporB`, buka Laporan saya, lalu Reset filter | Empat kartu status, pencarian/status dan daftar pribadi tampil. Tidak ada grafik ganda, rincian agregat urgensi/kategori atau opsi Perlu pengalihan |
| 2 | Buka Filter lanjutan dengan klik atau keyboard | Urgensi, kategori, nama petugas, tanggal, urutan dan ukuran halaman tetap tersedia. Nama petugas tidak diberi label status akun |
| 3 | Buat laporan menggunakan teks latihan di bawah | Nomor tiket baru muncul; status awal Diterima. Catat nomornya untuk pencarian dan pengujian TI |
| 4 | Kembali ke Laporan saya, cari nomor tiket, lalu terapkan filter | Hanya laporan yang cocok tampil. Angka kartu mengikuti seluruh hasil filter, bukan seluruh kampus |
| 5 | Pilih kategori/tanggal pada Filter lanjutan, tutup panel, lalu ubah pencarian atau status dan terapkan | Nilai lanjutan tidak hilang; panel terbuka kembali jika filter lanjutan aktif |
| 6 | Klik kartu Diterima, lalu gunakan kembali/maju browser | URL, pilihan Status, angka dan daftar tetap cocok. Kartu bernilai nol tidak menjadi tautan |
| 7 | Buka tiket dan kirim pesan latihan | Pesan publik serta riwayat penanganan dapat dibaca; pelapor tidak mendapat kontrol pesan internal, triase atau reopen |
| 8 | Baca Notifikasi dan Pusat bantuan | Pembaruan milik sendiri. Kontak/jam layanan yang belum diisi disebut belum ditetapkan |

Untuk pagination, gunakan `pelaporA` yang memang mempunyai banyak laporan QA. Pilih 20/50/100 dan pindah Berikutnya/Sebelumnya; filter serta total tetap sesuai. Banyaknya riwayat akun QA tidak berarti laporan orang lain dapat dibaca. Akun `empty` harus memperlihatkan empat angka nol dan ajakan membuat laporan pertama, tanpa mengirim laporan dari akun tersebut.

Teks latihan:

**Judul**

```text
UJI MANUAL 14A - Email mencurigakan di akun kampus
```

**Kategori:** `Phishing / Penipuan`. Isi waktu kejadian yang sudah lewat, atau tandai bahwa waktu tidak diketahui. Gambar opsional; gunakan gambar sintetis jika ingin menguji lampiran.

**Deskripsi**

```text
Ini laporan sintetis untuk pengujian aplikasi UIN Maulana Malik Ibrahim. Saya menerima contoh email yang meminta pembaruan sandi akun kampus. Tidak ada tautan yang dibuka dan tidak ada sandi atau OTP yang diberikan. Mohon periksa alur penerimaan dan penanganan laporan uji ini.
```

**Pesan tambahan**

```text
UJI MANUAL 14A: mohon konfirmasi perkembangan penanganan laporan uji ini. Tidak ada sandi atau OTP yang disertakan.
```

## 3. Periksa TI dan admin

Login `petugasA`, cari nomor laporan latihan di antrean TI, lalu buka detailnya. Kontrol mengambil tiket dan triase tetap tersedia sesuai hak akses. Gunakan alasan latihan seperti `UJI MANUAL 14A: memeriksa alur penugasan laporan sintetis.` Jangan mengubah penugasan tiket fixture lain.

Login `admin`, buka antrean dan Ringkasan. Grafik serta rincian operasional tetap tampil. Filter Perlu pengalihan dan label petugas nonaktif tetap tersedia pada area operasional. Halaman Laporan saya milik TI/admin memakai tampilan pribadi yang ringkas dan hanya menampilkan laporan yang dibuat akun itu.

Untuk pemeriksaan penolakan akses, buka URL tiket latihan `pelaporB` dari sesi `pelaporA`. Tiket harus tidak tersedia; jangan menggunakan laporan nyata atau menyalin isinya ke laporan pengujian.

## 4. Catat hasil

Catat tanggal, alias akun, ukuran layar, langkah, hasil yang terlihat dan screenshot bila perlu. Hindari screenshot sandi/token. Laporkan nomor langkah yang bermasalah tanpa mengirim kredensial ke chat. Data latihan dipertahankan; fase ini tidak meminta reset atau penghapusan.

Build yang diuji otomatis: `2G2u5Yrq259wevbCFSicj`. Hasil otomatis tidak menggantikan penerimaan pengguna, pilot, backup/restore, uji beban atau deployment yang masih mengikuti rencana induk.
