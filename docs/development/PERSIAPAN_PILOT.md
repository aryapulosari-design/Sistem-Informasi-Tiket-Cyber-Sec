# Persiapan pilot pengguna

19 Oktober 2026. **Template; pilot belum dilaksanakan.** Prasyarat layanan/pengujian Fase 15–17 ditunda oleh pengguna. Dokumen ini tidak menutup Fase 18 atau menyatakan penerimaan pengelola.

## Lingkungan dan peserta

Gunakan staging/pilot terkontrol dengan data sintetis setelah gerbang teknis lulus. Jangan memberi role admin produksi kepada peserta uji. Simpan kredensial privat; laporan cukup memakai kode peserta dan role.

| Kebutuhan | Target | Aktual |
| --- | --- | --- |
| Peserta nyata dari tiga peran | Minimal 10 | Belum tersedia |
| Tiket uji yang ditangani peserta | Minimal 20 | Belum dijalankan |
| Rata-rata kemudahan penggunaan | Minimal 4/5 | Belum diukur |
| Build, lingkungan dan waktu | Dicatat pada sesi | Belum ditetapkan |
| Pengelola penerima hasil | Nama/jabatan dan keputusan nyata | Belum ditetapkan |

Distribusi yang dapat dipakai: 5 pelapor, 3 TI dan 2 admin pada lingkungan uji. Pengelola dapat menyesuaikannya asalkan ketiga peran dan jumlah minimum terpenuhi. Sepuluh akun bot tidak menggantikan sepuluh peserta.

## Skenario peserta

Gunakan [panduan demo](DEMO.md) sebagai alur dasar dengan judul/keterangan sintetis dan nomor tiket baru per latihan. Jangan menggunakan nomor dari screenshot lama sebagai hasil sesi baru.

1. Pelapor login, membuat laporan valid dengan satu gambar, mencatat nomor, logout/login ulang dan menemukan laporan yang sama.
2. Pelapor memperbaiki input tidak valid dan mengunggah gambar susulan dengan keterangan publik; input gagal tidak dianggap tiket berhasil.
3. TI mencari/memfilter tiket, claim, menetapkan urgensi dan memulai penanganan.
4. TI meninjau visibilitas lalu mengirim pesan publik dan internal; pelapor hanya melihat yang publik.
5. TI menyelesaikan tiket; pelapor melihat hasil dan menambahkan permintaan peninjauan.
6. Admin mengalihkan, membuka kembali dengan alasan, lalu TI tujuan menyelesaikan siklus berikutnya.
7. Pelapor lain/anonim mencoba URL tiket dan berkas; pastikan isi tidak tampil.
8. Admin mencoba filter audit, pengaturan, metrik dan alur penugasan akun nonaktif pada akun uji.

Bagikan minimal 20 tiket di antara peserta. Catat skenario yang gagal atau tidak dicoba; jangan mengisi status berhasil berdasarkan harapan.

## Form catatan per tugas

| Sesi | Kode peserta | Role | Skenario | Nomor tiket uji | Berhasil/tidak | Bantuan yang diperlukan | Temuan/bukti |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Belum diisi | | | | | | | |

Foto/screenshot laporan harus disaring dari sandi, token, email sensitif dan isi insiden nyata. Simpan daftar identitas peserta terpisah dari repository bila diperlukan pengelola.

## Survei setelah tugas

Peserta mengisi sendiri: 1 sangat sulit, 2 sulit, 3 cukup, 4 mudah, 5 sangat mudah.

- Nilai kemudahan menyelesaikan tugas utama secara keseluruhan: __/5.
- Bagian yang membingungkan: __.
- Pesan error atau istilah yang sulit dipahami: __.
- Perbaikan yang paling membantu: __.

Laporkan jumlah respons valid dan rata-rata nilai keseluruhan: jumlah skor valid dibagi jumlah peserta yang menjawab. Respons kosong bukan nol dan tidak boleh diganti skor buatan. Target >=4/5 diperiksa bersama keberhasilan tugas dan temuan akses/data; rata-rata tinggi tidak menutup bug penting.

## Penutupan pilot

- Daftar temuan: ID, dampak, langkah reproduksi, harapan/aktual dan bukti.
- Perbaikan: commit/build, uji teknis dan pengulangan oleh peserta terkait.
- Hasil: jumlah peserta/tiket/respons, rata-rata, skenario belum dicoba dan isu tersisa.
- Penerimaan: pengelola yang benar-benar meninjau, tanggal dan keputusan lanjut/tunda beserta alasan.

Seluruh isian saat ini kosong. Bukti IBM, refleksi pribadi dan kontribusi peserta tidak dibuat oleh pengembang otomatis.
