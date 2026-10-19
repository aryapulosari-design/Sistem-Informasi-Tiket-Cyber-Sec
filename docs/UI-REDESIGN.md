# UI Redesign — Portal Insiden Siber

Referensi visual: [Dashboard Overview.png](./Dashboard%20Overview.png).

## Tujuan dan batasan

Mengikuti bahasa visual referensi pada seluruh halaman Pelapor, Tim IT, dan Admin: latar putih, navigasi samping, header ringan, kartu pastel, panel abu lembut, ikon garis, serta ruang antarelemen yang lega. Identitas kampus tetap berasal dari pengaturan. URL, otorisasi, Server Actions, validasi, filter, pagination, unggahan, percakapan, dan transisi tiket tetap menggunakan implementasi yang ada.

## Hasil pemeriksaan struktur

- Next.js 16 App Router, React, Tailwind CSS 3, Lucide, dan Supabase.
- `src/app/(dashboard)/layout.tsx` menjadi shell bersama semua role.
- `src/components/layout/` berisi sidebar, header, dan panel notifikasi.
- `src/components/ui/` menyediakan form aksi, tombol, kartu, dan badge.
- Pelapor: laporan saya, buat laporan, detail tiket, notifikasi.
- Tim IT: antrean, filter, detail tiket, triase, penanganan, hasil, bukti, percakapan, riwayat; juga akses membuat dan melihat laporan sendiri.
- Admin: seluruh alur staf, ringkasan, pengguna, pengaturan kampus, dan audit.
- Autentikasi: login, pemulihan sandi, dan penetapan sandi.
- Kondisi khusus: loading, kosong, error, dan tiket tidak tersedia.

## Sistem visual

| Elemen | Pedoman |
| --- | --- |
| Latar | Putih `#ffffff` |
| Panel | Abu lembut `#f7f7f9`, radius 20–24 px |
| Teks | Arang `#1c1c1c`, sekunder `#6b6b76` |
| Aksen | Lavender `#edecfe`, biru `#e5f1ff`, mint `#e3f5ef` |
| Aksi utama | Arang, teks putih; hover abu gelap |
| Border | Tipis `#ededf0`; tanpa bayangan berat |
| Tipografi | Font sistem, judul ringkas, label 12–14 px, angka statistik besar |
| Status | Warna semantik dan label teks tetap membedakan status serta urgensi |
| Grafik | Hanya agregat tiket aktual; tanpa tren, persentase perubahan, atau data contoh yang dibuat-buat |

## Urutan implementasi

1. Satukan token warna, radius, form, tombol, tabel, dan tipografi.
2. Bangun sidebar untuk semua role; pindahkan navigasi mobile ke menu yang dapat dibuka dengan keyboard.
3. Susun header, identitas pengguna, jumlah notifikasi, dan keluar akun.
4. Tambahkan panel kanan dengan notifikasi milik pengguna serta informasi bantuan kampus.
5. Terapkan kartu statistik pastel dan visualisasi distribusi status dari agregat yang sudah tersedia.
6. Samakan permukaan, jarak, dan hierarki pada semua halaman administrasi, detail, serta komponen alur tiket.
7. Selaraskan login, pemulihan, penetapan sandi, dan kondisi khusus.
8. Jalankan lint, TypeScript, unit test, build, serta pemeriksaan browser untuk desktop/mobile dan setiap role.

## Responsif dan aksesibilitas

- Di bawah 1024 px: sidebar diganti menu native `details`; kartu membentuk 1–2 kolom; form satu kolom pada layar kecil.
- Mulai 1024 px: sidebar kiri tetap terlihat.
- Mulai 1536 px: panel notifikasi kanan ditampilkan berdampingan. Pada ukuran lebih kecil, panel tetap tersedia sebagai bagian yang dapat dibuka di bawah konten.
- Tabel boleh digulir di dalam kontainernya; halaman tidak boleh melebar melampaui viewport.
- Label form, indikator fokus, skip link, nama tombol, status submit, dan pesan error dipertahankan.
- Diagram dilengkapi label dan nilai teks; informasi tidak bergantung pada warna saja.
- Hormati preferensi reduced motion.

## Checklist verifikasi

- [x] Lint, typecheck, unit test, dan build.
- [x] Login dan navigasi seluruh role.
- [x] Dashboard, form laporan, detail, notifikasi, serta halaman admin.
- [x] Viewport 360, 768, 1280, dan desktop lebar.
- [x] Tidak ada overflow halaman; menu mobile, keyboard, dan tautan utama berfungsi.
- [x] Data dan hak akses tetap dibatasi oleh backend yang ada.

## Hasil implementasi dan verifikasi — 18 Oktober 2026

- Shell bersama menggunakan sidebar semua role, header, menu mobile, dan panel kanan yang dapat dilipat. Panel menggunakan lima notifikasi terbaru milik pengguna yang sedang masuk, bukan log internal tiket atau aktivitas pengguna lain.
- Dashboard dan ringkasan menggunakan `StatCards` serta `OverviewCharts`. Diagram batang dan donat memakai agregat dari `search_incidents` yang sudah ada; filter antrean tetap menentukan angka statistik. Kondisi nol tiket ditampilkan tanpa pembagian nol.
- Halaman laporan, detail tiket, percakapan, bukti, riwayat, triase, penanganan, hasil, pengguna, pengaturan, audit, dan notifikasi menggunakan palet serta permukaan yang seragam.
- Login, pemulihan, penetapan sandi, loading, error, dan tiket tidak tersedia mengikuti gaya yang sama.
- Server Actions, aturan otorisasi, skema database, validasi bisnis, dan URL tidak diubah. Tambahan pembacaan notifikasi menggunakan session client dan filter `user_id`.

| Pemeriksaan | Hasil |
| --- | --- |
| `npm.cmd run lint` | Lulus |
| `npm.cmd run typecheck` | Lulus |
| `npm.cmd test` | 6 file, 15 test lulus |
| `npm.cmd run build` | Build produksi berhasil |
| `tests/e2e/redesign.spec.ts` | 5 test browser lulus, dijalankan dalam kelompok 4 + 1 |
| Responsif | Semua role diuji pada 360, 768, 1280, dan 1920 px; tanpa overflow halaman |
| Navigasi | Login, skip link, menu mobile, penutupan menu setelah navigasi, dan pemisahan menu role lulus |
| Interaksi antrean | Filter GET, reset, hasil kosong, diagram nol, dan pagination lulus |
| Form | Field wajib laporan tetap memblokir submit kosong |
| Tinjauan visual | Screenshot dashboard mobile dan desktop setiap role serta autentikasi diperiksa |

Pengujian browser menggunakan akun sintetis yang sudah disiapkan proyek dan hanya membaca data aplikasi; tidak membuat tiket, mengubah konfigurasi, atau mengirim undangan. Rangkaian pengujian transaksi bisnis penuh tidak dijalankan ulang pada perubahan tampilan ini.

Untuk menjalankan kembali pemeriksaan UI dengan server lokal aktif:

```powershell
npx.cmd playwright test tests/e2e/redesign.spec.ts --workers=1
```

Fixture lokal `.test-secrets/fixtures.json` dan `.test-secrets/core-ticket.json` diperlukan sebagaimana pengujian E2E proyek lainnya. Screenshot hasil pengujian dibuat di `test-results/ui-redesign/` dan termasuk artefak lokal yang tidak dilacak Git.
