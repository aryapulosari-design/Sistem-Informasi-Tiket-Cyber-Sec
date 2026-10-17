# Hasil Fase 05

- Status: Selesai
- Tanggal: 17?18 Oktober 2026 (Asia/Jakarta)
- Bucket evidence privat; inventaris awal 0 metadata dan 0 objek tanpa metadata.
- Validator sharp 0.35.5 memeriksa signature, ekstensi/MIME, decode penuh, statis, <=5 MiB dan <=25 megapiksel; re-encode membuang metadata/payload tambahan.
- Migrasi 0008: reservasi pending dengan path acak/digest/kunci uploader; kuota pending+finalized 10/50 MiB terkunci atomik; finalisasi memeriksa objek lalu update state dan event dalam transaksi. RPC validator hanya service_role dan memeriksa ulang aktor aktif/penugasan. Query/read pengguna tetap memakai token pengguna biasa.
- Gambar awal dan susulan terhubung ke UI. Endpoint /api/evidence/UUID memeriksa sesi/RLS, mengunduh memakai token pengguna dan memberi private no-store/nosniff/CSP sandbox. Signed URL tidak digunakan sehingga uji expiry tautan signed tidak berlaku.
- Pending dicatat untuk retry; cleanup-evidence.mjs default inventaris, --apply membersihkan pending >1 jam dan cleanup, tanpa menghapus objek tak terlacak. Prosedur di DATABASE-OPERATIONS.md.
- Unit: 15 passed, termasuk PNG/JPEG/WebP, ekstensi palsu, isi palsu, korup, ukuran dan dimensi berlebih.
- test-evidence.mjs lulus: akses validator ditolak bagi pengguna biasa, payload conflict/retry, objek belum ada, event failure rollback, finalisasi satu event, 11 reservasi konkuren hanya 10 berhasil/50 MiB, bucket privat.
- evidence.spec.ts 1 passed: lampiran awal/susulan, file palsu, baca endpoint pemilik, direct download pemilik, direct upload ditolak, lintas pelapor dan URL publik/anon ditolak. Petugas membaca Storage dengan token biasa juga lulus.
- Typecheck/lint exit 0 setelah ekspor helper lama diperbaiki.
- Temuan/retest: submit sebelum hydration pernah menyebabkan browser memakai GET; tombol kini menunggu hydration dan form method POST. Retest pertama menemukan locator alert juga memilih route announcer, locator diperjelas; retest akhir lulus. Tidak menyembunyikan kegagalan awal.
- Bukti: docs/evidence/fase-05/private-evidence.png; hasil aktual test.
- Berikutnya Fase 06. Scheduler cleanup deployment tetap kebutuhan operasional sebelum pilot.
