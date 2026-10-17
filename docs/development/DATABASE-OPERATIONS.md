# Database development

Jalankan melalui Node 24 dan konfigurasi privat. Tidak ada secret di argumen CLI/output.

- `node scripts/check-database.mjs`: metadata read-only, TLS dengan verifikasi sertifikat dan hostname. CA publik resmi tersimpan di certs; override melalui DATABASE_CA_CERT untuk provider/project lain.
- `node scripts/test-migrations.mjs`: hanya pada database kosong. Menguji fresh dan upgrade dari fixture schema lama lalu rollback. Tolak database dengan tabel; tidak pernah drop/reset untuk memaksa uji lulus. Sebelum uji ulang gunakan project/database terpisah melalui DATABASE_URL privat.
- `node scripts/migrate.mjs`: seluruh migrasi pending dalam satu transaksi, ledger checksum privat dan advisory transaction lock. Tidak pernah menjalankan 0001 sendiri sehingga policy lama tidak sempat terekspos. Perubahan pada migrasi yang telah diterapkan ditolak; tambahkan migrasi perbaikan maju.
- `node scripts/fixtures.mjs`: enam akun nyata sintetis, password acak hanya di `.test-secrets/fixtures.json` yang diabaikan Git. Key admin hanya setup Auth, koneksi DB hanya seed role; pengujian bisnis memakai token akun biasa.
- `node scripts/test-database.mjs`: akses negatif, transaksi, claim bersamaan, konflik/idempotensi, internal messages, lifecycle akun dan notifikasi. Fault injection menolak event hanya untuk satu tiket fixture; trigger dibersihkan di finally. Tidak dijalankan pada produksi.
- `node scripts/cleanup-test-tickets.mjs --confirm-fixture-tickets`: membersihkan tiket yang pelapornya berasal dari manifest fixture pada project yang sama; akun dipertahankan. Menolak bila ada referensi duplikat dari tiket di luar fixture. Tidak menghapus tiket pengguna lain. Pembersihan objek dan SQL lintas layanan tidak atomik; jalankan saat pengujian berhenti dan ulangi bila salah satu tahap gagal. Tidak dijalankan otomatis pada akhir pengujian agar evidence dapat ditinjau.

## Hak akses

Anonim tidak memiliki grant tabel bisnis. Pengguna aktif membaca data sesuai RLS. Direct write profil/tiket/pesan/event/audit ditolak. Notifikasi hanya mengizinkan kolom is_read untuk penerima. RPC create, handle, message, account, campus memeriksa identitas/keaktifan dan field; mutasi terkait event/notifikasi satu transaksi. Fungsi internal tidak diekspos kepada pengguna.

## Migrasi data lama

Nomor, pemilik dan log dipertahankan. Notes lama disalin menjadi pesan append-only, dipotong menjadi bagian <=3000 karakter tanpa membuang isi, kolom lama disimpan sebagai sumber historis dan tidak lagi menjadi tujuan penulisan setelah UI dipindah. Bukti URL lama tidak dianggap telah termigrasi menjadi privat; inventaris/migrasi objek dan UI dilakukan Fase 05. Pada development pengguna, database awal terbukti kosong sehingga tidak ada objek nyata yang dipindahkan.

## Pemulihan

Migrasi gagal: rollback transaksi, perbaiki file yang belum pernah di-commit ke ledger lalu jalankan ulang. Migrasi sudah committed: jangan edit checksum atau hapus ledger; buat migrasi perbaikan maju. Restore database/objek produksi tetap gap rilis tersendiri, tidak dibuktikan oleh rollback SQL pengujian.
