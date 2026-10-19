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

## Lampiran privat ? Fase 05

- Validasi server memakai sharp 0.35.5: signature, ekstensi/MIME, decode penuh, gambar statis <=25 juta piksel dan <=5 MiB. Re-encode membuang metadata dan payload tambahan. Dokumentasi primer: https://sharp.pixelplumbing.com/api-input/ .
- Server memverifikasi pengguna aktif, lalu validator terbatas menggunakan service role untuk reserve_evidence/finalize_evidence dan Storage.upload. Ini satu pengecualian terukur dari query pengguna: diperlukan agar client tidak dapat melewati validasi isi. Database memeriksa ulang profil/penugasan dan kuota di bawah row lock. Role admin tidak dipakai untuk query daftar/detail/download pengguna.
- Reservasi metadata pending dibuat sebelum upload; path acak dibuat database. Retry dengan uploader/key/digest sama mengembalikan metadata yang sama; isi berbeda konflik. Finalisasi memeriksa keberadaan, ukuran/MIME objek, lalu state dan event dalam satu transaksi. Objek yang belum final tidak dapat diunduh pengguna melalui Storage.
- Pembacaan memakai /api/evidence/UUID, sesi per request, RLS dan Storage.download dengan token pengguna. Cache private no-store, nosniff, CSP sandbox. Tidak membuat signed URL; tidak ada periode akses 60 detik setelah pencabutan sesi. Akses diperiksa pada setiap request; berkas yang sudah diunduh tetap berada pada penerima.
- Batas reservasi pending+finalized: 10 gambar, 50 MiB per tiket; setiap gambar <=5 MiB. Lampiran pada tahap inti selalu publik untuk pihak yang berhak melihat tiket; lampiran internal per pesan belum disediakan.
- node scripts/cleanup-evidence.mjs menginventarisasi tanpa mutasi; --apply memindahkan pending berumur >1 jam ke cleanup, menghapus objek tercatat tersebut, lalu metadata cleanup. Gagal delete tetap tercatat untuk retry. Objek tanpa metadata hanya dilaporkan; jangan menghapus berkas lama pengguna secara otomatis. Jalankan terjadwal oleh operator sebelum pilot; belum ada scheduler deployment pada target lokal.
- Inventaris awal: metadata 0, objek tanpa metadata 0. Tidak ada berkas lama yang dimigrasi/dihapus.


## Fase14

Migrasi0017 menambah policy/budget persisten,0018 audit event/korelasi dan pencarian admin,0019 mengaitkan finalisasi gambar susulan dengan pesan publik. Semua maju dan menjaga data lama. Lihat SECURITY-OPERATIONS.md.

node scripts/test-last-admin.mjs menyalin fungsi terpasang dan tabel kosong ke schema QA acak, menguji race dalam transaksi/SET LOCAL role lalu menghapus schema itu; tidak mengubah admin manusia. node scripts/test-phase14.mjs membuat dua akun sintetis baru dan menyimpan manifest privat limits-fixtures.json; data uji dipertahankan untuk peninjauan. node scripts/test-provider-login-limit.mjs hanya enam sandi salah pada fixture nonaktif. node scripts/retention-inventory.mjs 365 count-only dan menulis audit tanpa menghapus data. Jangan menjalankan tes mutasi ini pada produksi.

Format baris migrasi dikunci melalui .gitattributes: LF untuk migrasi umum, CRLF untuk0001/0003/0006 sesuai byte historis yang sudah tercatat ledger. Jangan menjalankan renormalize pada SQL lama atau mengganti checksum untuk mengatasi perbedaan checkout. Verifikasi19file cocok dengan policy dan migrate ulang menghasilkan applied=[]; lihat evidence/fase-14/migration-portability.json.
