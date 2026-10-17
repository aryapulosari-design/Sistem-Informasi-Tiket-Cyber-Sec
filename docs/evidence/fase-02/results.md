# Bukti Fase 02 — 17 Oktober 2026

- PostgreSQL TLS verified, server 170011, tabel public awal 0.
- Migration tests 0001/0002: empty-migration=true, legacy-preservation-upgrade=true; keduanya rollback, metadata role admin tidak menaikkan profil awal.
- Applied: 0001_baseline.sql, 0002_access_and_transactions.sql, kemudian perbaikan maju 0003_http_conflicts.sql.
- Re-run integrasi sesudah 0003: 10 kelompok lulus (rincian database-tests.json).
- Konflik HTTP setelah fix: 409, code PT409, 273 ms pada pengukuran tunggal; bukan hasil uji beban/P95.
- Fault injection dibatasi pada ID tiket fixture, trigger/fungsi dibersihkan. Perubahan tiket tidak lolos bila event gagal.
- Bucket evidence privat; uji upload/decode/akses objek nyata menunggu Fase 05.
- Akun/tiket sintetis dipertahankan untuk peninjauan; password dan token tidak ada pada evidence.
- Belum membuktikan UI penanganan, pengiriman email, restore produksi atau keseluruhan alur demo.
