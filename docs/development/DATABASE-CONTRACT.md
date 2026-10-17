# Kontrak database target

Persiapan dari hasil audit; bukan bukti migrasi telah terpasang.

## Model yang dipertahankan

profiles, tickets, ticket_logs (sebagai event), notifications. Tabel lama tetap dipetakan agar migrasi dapat mempertahankan nomor, pemilik, riwayat dan relasi.

## Perubahan yang harus dibuktikan Fase 02

- Profil: is_active; default role pelapor tanpa membaca role metadata. Mutasi role/status hanya operasi admin tervalidasi dan audit; admin aktif terakhir dilindungi.
- Tiket: incident_time nullable dengan flag unknown, version, resolution_type/summary, duplicate_of, first_response_at, resolved_at. Foreign key riwayat tidak dihapus cascade karena akun dinonaktifkan.
- Pesan append-only public/internal; event memiliki visibilitas. RLS internal menolak pelapor pada server dan akses database langsung.
- ticket_attachments menyimpan path privat, ukuran, MIME, uploader serta status pending/finalized/cleanup. Signed URL bukan sumber data permanen.
- Request idempotency unik per actor/operation/key dan hash payload. Status/triase/penugasan memeriksa versi terkini di bawah row lock.
- Notifikasi unik event/penerima, dibuat dalam transaksi yang sama. Update pengguna hanya is_read pada penerima sendiri.
- Konfigurasi singleton kampus, perubahan admin dan audit. Zona waktu awal Asia/Jakarta.

## Batas akses

Anonim tidak membaca data. Pelapor membaca tiket sendiri dan event/pesan publik. Tim TI/admin membaca antrean kampus; hanya pemilik penugasan/admin bermutasi. Direct INSERT/UPDATE/DELETE ke tiket/event/pesan ditolak; RPC melakukan validasi field, actor auth.uid(), keaktifan dan transaksi. Key admin hanya setup/admin Auth, bukan cara memintas RLS query pengguna.

Fungsi SECURITY DEFINER memakai search_path terkunci, nama objek berkualifikasi, dan EXECUTE terbatas. Helper internal tidak diberi EXECUTE untuk pengguna. Table grants tidak menggantikan RLS.

## Bukti wajib

Migrasi dari kosong dan schema lama berisi fixture; akses user biasa, pemalsuan role/profil, transaksi gagal event, claim bersamaan, versi usang, deduplikasi dan storage privat. Verifikasi melalui backend nyata; SQL statis saja tidak cukup.

## Pemulihan

Runner migrasi memakai transaksi dan ledger checksum. Gagal berarti rollback migrasi, tanpa reset database. Sesudah commit gunakan perbaikan maju; jangan menganggap mengganti kode mengembalikan data yang sudah dimigrasikan.
