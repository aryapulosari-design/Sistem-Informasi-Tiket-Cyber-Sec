# Hasil Fase 04

- Status: Selesai
- Tanggal: 17 Oktober 2026 (Asia/Jakarta)
- Prasyarat: Fase 03 selesai; pengguna mengonfirmasi email diterima dan sandi admin berhasil dibuat.
- Form laporan memakai create_incident dengan identitas auth.uid, input allowlist, request_key, dan transaksi tiket/event/notifikasi. Field identitas dan penanganan tidak diteruskan dari form.
- Waktu datetime-local diinterpretasikan menurut zona kampus (Asia/Jakarta) lalu menjadi UTC; Tidak diketahui menyimpan null dan penanda. Tanggal mustahil dan DST gap ditolak.
- Daftar pemilik: total count exact, 10 per halaman, urutan stabil. Detail memvalidasi UUID dan kepemilikan; error provider tidak menjadi daftar kosong.
- tests/e2e/create.spec.ts: 1 passed. Buat lewat UI, waktu 12:30 WIB tersimpan 05:30 UTC, kondisi awal benar, event tampil, refresh/login ulang, 12 data tambahan melewati halaman pertama, total cocok, pelapor lain mendapat HTTP 404 tanpa judul tiket.
- tests/e2e/persistence.spec.ts: 1 passed setelah server Next workspace dihentikan dan dijalankan ulang; sesi browser baru menemukan nomor dan judul tiket yang sama.
- scripts/test-database.mjs: 10 kelompok lulus, termasuk validasi, create konkuren, konflik payload/key, kegagalan event rollback, direct-write dan isolasi pemilik.
- Lint/typecheck exit 0, 13 unit tests lulus, production build exit 0.
- Bukti: docs/evidence/fase-04/persistent-ticket.png; manifest ID uji tetap privat di .test-secrets/core-ticket.json.
- Tidak ada lampiran di Fase 04; integrasi tersebut dikerjakan berikutnya. Gerbang pilot/produksi tetap di RELEASE-GAPS.md.
- Berikutnya: Fase 05.
