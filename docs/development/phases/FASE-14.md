# Hasil Fase 14

- Status: **Sebagian — implementasi dan uji lokal tersedia; F14-03/F14-09 masih terbuka**
- Tanggal: 19 Oktober 2026, Asia/Jakarta
- Baseline: 8b98ade; migrasi maju 0017–0019 diterapkan dengan ledger checksum, data lama dipertahankan.
- Lingkungan: Next 16.4.2 produksi localhost:3000, Supabase development, Chromium; role/token biasa untuk operasi bisnis. Setup/fault/clone hanya akses tepercaya.

## Implementasi dan pembuktian

| Tugas | Hasil |
| --- | --- |
| F14-01 | Lulus: fungsi terpasang disalin ke schema terisolasi, hanya referensi schema/namespace lock diubah. Dua admin sintetis, race self-nonaktif dan self-demote: masing-masing 1 sukses/1 LAST_ADMIN; admin terakhir tetap aktif dan kedua tindakan selanjutnya ditolak. Hash fungsi asal dicatat, schema dihapus, admin manusia tidak diubah. |
| F14-02 | Lulus untuk aplikasi: policy persisten 5 login gagal/15 menit per HMAC email/IP, 10 tiket/jam, 30 pesan/10 menit. DB lock, jendela bergulir, N/N+1, isolasi dan retry teruji. Login sukses tidak menghabiskan kuota gagal; reservasi terputus tetap konservatif sampai jendela usai. Header IP liar diabaikan; remote wajib trusted proxy. |
| F14-03 | Sebagian: replay create/message/finalisasi tidak menulis atau menghitung dua kali; jalur Auth langsung diuji tetapi target belum terpenuhi. Enam percobaan salah provider HTTP 400 semuanya. Konfigurasi provider/management belum dapat diaudit; tetap terbuka. |
| F14-04 | Lulus: audit event tiket atomik, satu event_id unik, akun/config, metadata sebelum/sesudah, korelasi request, backfill historis tanpa isi pesan. Filter admin/pagination 20–100, RLS/noedit/delete dan korelasi browser→DB teruji. Header korelasi palsu diganti proxy. Perubahan kampus/restorasi mempunyai pasangan sebelum/sesudah yang sesuai. Inventaris retensi juga menulis audit nyata. |
| F14-05 | Lulus: gambar susulan baru terkait pesan publik. Missing object/role biasa ditolak; kuota pesan menggagalkan finalisasi beserta event/audit/notifikasi. Upload nyata kemudian retry menghasilkan satu pesan/hubungan; perubahan body sesudah sukses konflik. Gambar awal/historis tidak diberi hubungan buatan. |
| F14-06 | Lulus: textarea/visibilitas/petunjuk pemeriksaan sebelum kirim, keterangan bukti publik, pesan permintaan peninjauan sesudah Selesai tetap tersedia; admin saja reopen dengan alasan. |
| F14-07 | Lulus kode lokal: server gate URL/publickey, adminkey, APP_URL, SMTP/port dan trusted header remote. Delapan proses startup negatif, unit dan readiness terpisah lulus; build tidak memerlukan koneksi SMTP/DB. DATABASE_URL hanya CLI, bukan gate web. APP_URL lokal ditambahkan karena semula belum terisi; rahasia lama tetap. |
| F14-08 | Review selesai: runtime 0, tooling 9 temuan masih ada; lihat DEPENDENCY-REVIEW.md untuk jangkauan, peer dan deprecation. Recharts tidak terpakai dihapus (34 paket). Tidak menjalankan audit fix --force. |
| F14-09 | Sebagian: panduan enam kategori/kontak terkonfigurasi, inventaris retensi count-only dan audit tersedia. Pengguna menyatakan retensi/kontak/jam belum ditetapkan dan meminta mempertahankan data. Tidak mengaktifkan hapus permanen atau mengarang kebijakan final. |

Batas NFR03 jalur provider dan keputusan operasi tidak disamarkan sebagai kelulusan fase. Tujuh dari sembilan tugas selesai; dua tugas masih sebagian/terbuka. Fase 15–17 ditunda pengguna. Template pilot/serah-terima disiapkan, Fase 18–19 belum dijalankan.

## Pengujian

23 unit lulus; lint dan build/TypeScript lulus. Integrasi baru: 2 skenario guard bersamaan, 5 kelompok budget login, 8 kelompok kuota/audit/gambar, 8 startup negatif, pemeriksaan audit config/backfill dan dry-run retensi. Tiga puluh skenario browser lulus melalui laporan awal dan retest bertahap. Setelah penyesuaian penghitungan login nonaktif, suite autentikasi dan empat kontrol baru diulang pada build perbaikan; detail build/cakupan tercatat pada quality.json. Bukti awal yang gagal karena selector dipertahankan; bukan klaim semua percobaan pertama lulus.

Checkpoint restart dan verifikasi build akhir dicatat pada quality.json, restart-db-before/after.json serta laporan browser terkait. Bukti timestamp UTC; laporan memakai tanggal Asia/Jakarta. Screenshot responsif dibuat oleh uji UI; bukan pengganti audit pembaca layar/multibrowser/beban yang ditunda bersama fase lanjutan.

Bukti: docs/evidence/fase-14/{last-admin,login-budget,business-audit-evidence,provider-login-limit,startup,audit-supplement,retention-dry-run,dependency-audit,services,e2e-verified}.json dan findings.md. Fixture khusus kuota dua akun sintetis dipertahankan pada manifest privat untuk peninjauan; tidak digunakan untuk akun manusia atau klaim pilot.

Panduan: SECURITY-OPERATIONS.md, DEPENDENCY-REVIEW.md, KEPUTUSAN_OPERASIONAL.md, PERSIAPAN_PILOT.md dan PERSIAPAN_SERAH_TERIMA.md.


Verifikasi akhir setelah penyesuaian akun nonaktif: build/TypeScript/lint lulus; 11 autentikasi +4 kontrol Fase14 +4 pembacaan setelah restart lulus pada build akhir. Checkpoint hash sebelumnya identik untuk tiket/pesan/lampiran/event/notifikasi/audit. quality.json membedakan build regresi awal dan build retest akhir; regresi final seluruh AT pada satu kandidat produksi tetap pekerjaan Fase16 yang ditunda.
