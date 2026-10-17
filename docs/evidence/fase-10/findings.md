# Temuan dan retest Fase 10

18 Oktober 2026, produksi lokal dengan Supabase development.

| ID | Reproduksi / aktual | Perbaikan / harapan dan retest |
| --- | --- | --- |
| TEST-10-01 | Server port 3102 memakai APP_URL default 3000; callback berpindah origin sehingga cookie tidak terbawa | APP_URL proses produksi disamakan dengan TEST_BASE_URL; aktivasi/reset/reuse/expiry kemudian lulus. Konfigurasi privat pengguna tidak diubah |
| TEST-10-02 | Locator alert memilih pesan validasi sekaligus route announcer Next | Locator diberi filter teks; retest callback invalid lulus |
| TEST-10-03 | Assertion UI mewajibkan HTTP 404, sementara notFound pada respons streaming produksi berstatus 200 | Dokumentasi Next versi terpasang menyatakan perilaku tersebut. Test memeriksa not-found UI, identitas pelapor B dan ketiadaan data tiket. Endpoint berkas tetap wajib 404/403 dan RLS wajib menolak; status 200 halaman tidak dianggap bukti akses |
| APP-10-01 | Fault injection query antrean menampilkan error dengan benar; setelah fungsi DB dipulihkan, klik Coba lagi tetap menampilkan error | Boundary memakai reset lama yang tidak mengambil ulang server data. Diganti retry sesuai API Next 16.4.2 pada error dashboard/global. Retest terkontrol pada safety.spec.ts memulihkan fungsi sebelum klik dan mewajibkan antrean kosong yang sah |
| APP-10-02 | Review kode menunjukkan petugas nonaktif terhapus dari daftar nama sehingga tiket yang masih assigned berlabel Belum ditugaskan | Baca nama petugas termasuk nonaktif; label eksplisit nonaktif; pilihan penugasan tetap hanya akun aktif. Safety test memeriksa UI, sesi yang sudah aktif, RLS, dan pemulihan akun dalam finally |
| TEST-10-04 | Test penanganan memakai count tombol segera setelah navigasi/refresh streaming; count awal 0 melewati langkah Mulai atau dianggap bukti penyelesaian sebelum respons mutasi selesai. Reporter memuat ulang terlalu awal meskipun DB akhirnya Selesai versi 10 | Cabang mengikuti status tiket database, tunggu tombol visible sebelum klik dan tunggu ringkasan hasil pada sesi petugas sebelum reload pelapor. Tidak mengubah aplikasi atau melonggarkan assertion; retest mulai tahap handling |
| TEST-10-05 | Pencarian exact label Petugas tidak cocok dengan label yang membungkus opsi select; snapshot menunjukkan opsi nonaktif sebenarnya tersedia | Locator memakai role combobox dan accessible name Petugas. Assertion opsi dan penolakan sesi tetap sama; retest safety dan UI |

Rujukan perilaku streaming: node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/not-found.md. Hasil uji akhir dicatat terpisah dari kegagalan awal ini.

Rujukan retry: node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md. APP-10-02 ditemukan melalui review, bukan kegagalan browser sebelum perbaikan. Kelulusan retest ditentukan laporan akhir; tabel ini menjelaskan penyebab dan perubahan.
