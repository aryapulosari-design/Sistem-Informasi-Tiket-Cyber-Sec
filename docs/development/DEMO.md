# Panduan demo Target A

Latihan aktual: 18 Oktober 2026 (Asia/Jakarta), build produksi lokal http://localhost:3000, Supabase development nyata dan data sintetis. Tiket yang dipakai sepanjang bukti Fase 11: **INC-2026-0085**, “Dugaan phishing email akun sintetis”, ID 89fb69c8-cc8d-423e-b945-b3a846cb34a4.

Tiket sudah Selesai versi 10 setelah dua siklus. Untuk memperlihatkan hasil yang siap, buka /lapor/tiket/89fb69c8-cc8d-423e-b945-b3a846cb34a4 sebagai pelapor A atau /it/tiket/89fb69c8-cc8d-423e-b945-b3a846cb34a4 sebagai TI/admin. Untuk demo pembuatan dari awal, buat tiket baru dan catat nomor baru; jangan mengklaim screenshot tiket 0085 sebagai tiket baru tersebut.

## Persiapan presenter

Ikuti SETUP.md, gunakan APP_MODE=real, migrasi 0001–0015, fixture dan SMTP siap. Server final berjalan di http://localhost:3000; untuk menjalankan ulang gunakan build yang sudah tersedia dan npm.cmd start setelah port bebas. Tidak perlu mengirim undangan/bootstrap admin lagi hanya untuk demo.

Gunakan tiga browser profile terpisah atau browser berbeda. Tab biasa pada profile yang sama berbagi cookie; beberapa jendela incognito yang sama juga dapat berbagi sesi. Alternatif otomatis menggunakan Playwright browser context terpisah.

| Sesi | Akun privat lokal | Peran |
| --- | --- | --- |
| Pelapor | accounts.pelaporA pada .test-secrets/fixtures.json | Membuat dan membaca tiket sendiri |
| Petugas utama | accounts.petugasA | Claim/triase dan penyelesaian pertama |
| Admin | accounts.admin | Pengalihan dan pembukaan kembali |
| Petugas kedua | accounts.petugasB | Penyelesaian siklus kedua |
| Pengujian negatif | accounts.pelaporB atau browser tanpa login | Membuktikan penolakan akses |

Email/sandi fixture dilihat hanya di file privat lokal, tidak dicantumkan dalam slide/laporan. Admin manusia milik pengguna tetap terpisah dan sandinya tidak dibutuhkan oleh pengujian otomatis. Siapkan satu PNG/JPEG/WebP sintetis tanpa data pribadi (bukti otomatis memakai gambar polos 320×180).

## Urutan manual

1. Perlihatkan halaman login kosong, masuk sebagai pelapor A, buka Buat laporan.
2. Isi judul sintetis, kategori Phishing / Penipuan, pilih waktu Tidak diketahui, deskripsi yang menyatakan simulasi dan satu gambar uji. Kirim dan catat nomor yang diberikan server.
3. Perlihatkan status Diterima, urgensi Belum Ditentukan, event awal dan link berkas privat. Logout; buka kembali URL terlindungi dan tunjukkan halaman login.
4. Pada sesi TI A, cari nomor yang sama. Buka, isi alasan mengambil dan klik Ambil tiket. Pilih urgensi Tinggi dengan alasan yang menjelaskan dampak simulasi.
5. Mulai penanganan dengan catatan. Perlihatkan Diproses dan riwayat publik, lalu kirim tindakan publik serta satu catatan internal dengan visibilitas yang jelas.
6. Pilih hasil Ditangani, isi ringkasan serta catatan penyelesaian, konfirmasi dan tunggu ringkasan sukses terlihat.
7. Login baru/muat ulang sebagai pelapor A. Tunjukkan Selesai, ringkasan, pesan publik dan riwayat; catatan internal tidak ada. Pelapor tetap dapat menambah keterangan sesudah selesai.
8. Pada sesi admin, alihkan dengan alasan ke TI B dan buka kembali dengan alasan. TI B menyelesaikan dengan ringkasan lanjutan; pelapor melihat hasil terbaru dan riwayat penyelesaian sebelumnya.
9. Pelapor B membuka URL tiket A: halaman Tiket tidak tersedia, tanpa judul/isi tiket. Endpoint berkas memberi 404 untuk B dan 403 untuk anonim; browser anonim ke detail diarahkan login. Jangan menilai izin dari status HTTP halaman streaming saja.
10. Hentikan dan mulai proses server tanpa menghapus data. Login baru ketiga role, buka nomor yang sama serta unduh gambar. Cocokkan bukti hash sebelum/sesudah restart. Lihat hasil Fase 10 dan Fase 11.

## Bukti visual Fase 11

| File pada docs/evidence/fase-11/ | Isi |
| --- | --- |
| login.png | Login kosong, tidak merekam sandi |
| new-ticket.png | Tiket 0085 Diterima dengan satu gambar awal |
| private-evidence.png | Gambar awal/susulan, input palsu ditolak pada test |
| triage-assigned.png | Tiket sama, TI A dan urgensi Tinggi |
| processing.png | Status Diproses sebelum pesan/penyelesaian |
| resolved.png | Penyelesaian siklus pertama |
| reporter-result.png | Hasil final siklus kedua dan riwayat publik tanpa internal |
| notifications.png | Daftar dan mark read pelapor |
| restart-*.png / persistent-ticket.png | Hasil yang sama pada sesi baru setelah restart |

resolved.png dan reporter-result.png menunjukkan siklus berbeda pada nomor yang sama; perbedaan ringkasan sesuai urutan buka kembali. Manifest dan timestamp aktual ada di demo-manifest.json serta laporan runner. Bukti negatif UI/API/Storage dari test dan hasilnya tercatat, bukan disimpulkan hanya dari screenshot.

## Mengulang latihan otomatis

Dengan server final aktif dan konfigurasi privat siap:

```powershell
$env:TEST_BASE_URL='http://localhost:3000'
$env:EVIDENCE_PHASE='11'
node scripts/test-e2e.mjs demo-login
node scripts/test-e2e.mjs --core
```

--core menjalankan 6 test berurutan, membuat tiket baru (nomor berubah), dua siklus penanganan dan hasil/polling. Tahap create juga menyiapkan 12 tiket untuk uji pagination; tiket pada screenshot utama berasal dari tahap evidence. Laporan gambar/runner dengan nama sama akan ditimpa oleh latihan baru, sehingga arsipkan bukti lama terlebih dahulu.

Untuk uji restart, capture snapshot, stop/start server, jalankan tahap restart dan compare snapshot. Gunakan EVIDENCE_PHASE=11 agar hasil tidak menimpa fase-10. Tidak perlu menghapus tiket, membuat ulang manifest akun, atau mematikan keamanan agar demo berjalan.

## Cadangan yang telah diuji

Build produksi lokal port 3102 dengan APP_URL dan TEST_BASE_URL http://127.0.0.1:3102 telah lulus regresi Fase 10. Build yang sama pada localhost:3000 dipakai latihan Fase 11. Keduanya memakai Supabase nyata, sehingga tetap membutuhkan jaringan ke backend; bukan cadangan offline dan bukan restore database.

Jika backend tidak tersedia, paket screenshot/JSON dapat ditunjukkan sebagai bukti historis bertanggal, sambil menyatakan gangguan. Mode memori legacy tidak dipakai untuk menggantikan klaim akun/persistensi nyata. Deployment kampus dan latihan restore tetap tugas produksi pada RELEASE-GAPS.md.
