# Progres dan retrospective teknis

18 Oktober 2026. Ini bahan laporan teknis berdasarkan repository dan hasil uji, bukan refleksi pribadi anggota.

## Dasar perbandingan

Baseline historis Minggu 2 yang terpisah tidak tersedia dalam bukti yang diperiksa. Perbandingan memakai snapshot audit 17 Oktober 2026, commit awal 1a30257, laporan Fase 00. Jangan mengganti tanggal ini menjadi riwayat kontribusi/minggu yang tidak dibuktikan. Periode akademik Minggu 3 pada judul tugas adalah konteks paket laporan, bukan klaim durasi pengerjaan.

| Area | Snapshot audit | Hasil pengembangan yang dibuktikan |
| --- | --- | --- |
| Login | Tombol demo/fallback dan sesi server belum aman | Akun nyata, SSR per request, aktif/role, undangan/reset inbox dan callback aman |
| Data | Direct writes bebas, log terpisah | RPC khusus, RLS/grants, transaksi, versi dan idempotensi |
| Lampiran | Bucket/helper publik | Private bucket, decode/re-encode, metadata/pending/finalize, quotas dan endpoint terautentikasi |
| Operasi | Status/notes bebas, pesan ditimpa | Claim/triase/assign/state machine, append-only public/internal, ringkasan/duplikat/reopen |
| Tampilan | Filter/total belum konsisten, statistik/audit placeholder | Antrean/filter/count nyata, notifikasi atomik, polling, ringkasan/audit aktual terbatas |
| Identitas | Nama dan waktu belum konsisten | Konfigurasi admin persisten, zona kampus dan nama pelaku dibatasi per tiket |
| Pengujian | Type/lint lulus, build gagal fetch font | Build tanpa unduhan font, 15 unit, 28 kelompok integrasi, 23 regresi + 4 restart browser lulus |
| Hasil akhir | Persistensi alur nyata belum dibuktikan | Hash tiket/event/pesan/notifikasi/metadata identik setelah restart; gambar tiga role tetap dapat diunduh |

## Temuan dan pelajaran teknis

Identitas serta kewenangan harus diverifikasi lagi di setiap action dan RPC; menonaktifkan tombol tidak membatasi request langsung. Event/notifikasi dalam transaksi dan kunci unik diuji melalui fault/retry, bukan disimpulkan dari screenshot.

Upload memerlukan reservasi sebelum Storage agar kegagalan lintas layanan tetap terlacak. Row lock membuktikan 11 reservasi konkuren hanya mengizinkan 10 dengan total 50 MiB. Validasi MIME browser saja tidak cukup; decoder server memeriksa isi gambar.

API Next versi terpasang berbeda dari versi awal: async request APIs/proxy, dan retry boundary mengambil ulang server data. Pengujian fault menemukan tombol pemulihan yang sebelumnya hanya reset boundary. Detail penyebab/perbaikan: evidence/fase-10/findings.md.

Test juga perlu membedakan halaman streaming dari data siap. Count nol segera sesudah navigasi bukan bukti tombol/hasil tidak ada. Assertion positif ringkasan pada sesi petugas dipakai sebelum reload sesi pelapor. Hasil awal yang gagal tetap disimpan dan dipisahkan dari retest.

## Tindak lanjut

Prioritas sebelum pilot: rate limit tiket/pesan dan penyesuaian login/IP, filter/metrik/audit sesuai PRD, uji guard admin terakhir terisolasi, backup/restore DB+objek, beban/latensi/error-rate, pengamanan deployment, review dependensi dan operasi. RELEASE-GAPS memetakan semua FR/NFR P0 serta AT01–AT19.

Board internal dan evidence menunjukkan pekerjaan implementasi/pengujian; tidak menunjukkan pembagian kerja aktual setiap anggota. Board eksternal tidak ditemukan sehingga BOARD-SYNC.md menjadi usulan pembaruan yang dapat dipindahkan oleh pemiliknya.

## Bagian yang harus diisi manusia

- Validasi stakeholder: siapa, kapan, skenario yang dilihat, temuan dan keputusan sebenarnya.
- Pengalaman pribadi masing-masing anggota, kesulitan yang dialami dan pembelajaran; belum diisi.
- Kontribusi aktual, waktu kerja dan bukti review kolaborasi; belum dinyatakan.
- Screenshot/sertifikat/progres IBM dari akun sendiri; belum tersedia.
- Hasil uji pengguna/pilot dan penerimaan pengelola; belum dilakukan.

Tidak ada hasil belajar IBM, wawancara, pengalaman pribadi, atau penerimaan manusia yang dibuat oleh AI.
