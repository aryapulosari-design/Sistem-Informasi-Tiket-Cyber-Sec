# Matriks uji Target A

18 Oktober 2026, Asia/Jakarta. Next 16.4.2 build produksi lokal, Supabase development nyata, Chromium, data sintetis. Sesi/token pelapor A/B, TI A/B, admin, nonaktif dan anonim terpisah; kredensial fixture hanya pada direktori ignored.

| ID | Hasil aktual | Bukti / pengujian |
| --- | --- | --- |
| E2E-01 | Lulus: nomor unik, Diterima, gambar privat, login/logout nyata | create/evidence/auth, integrasi database/storage |
| E2E-02 | Lulus: nomor sama ditemukan, claim dan triase | triage.spec.ts |
| E2E-03 | Lulus: mulai, pesan publik/internal, hasil dan waktu selesai | handling.spec.ts; test-database |
| E2E-04 | Lulus: sesi pelapor baru melihat hasil tanpa isi internal | handling/results.spec.ts; RLS |
| E2E-05 | Lulus: B/anonim ditolak pada UI, API, RLS dan Storage | safety/evidence.spec.ts; test-database |
| E2E-06 | Lulus: admin alihkan/buka kembali; riwayat semua siklus utuh | handling.spec.ts; test-database termasuk referensi duplikat |
| E2E-07 | Lulus: proses server dihentikan/dimulai, ketiga role login baru; gambar 200 dan hash DB identik | restart 3 + persistence 1; restart-db-before/after.json |
| SEC-01 | Lulus: metadata/role/payload istimewa dan cookie demo tidak memberi hak | auth/signup, test-database, unit validation |
| SEC-02 | Lulus: sesi yang sudah login ditolak setelah nonaktif, termasuk query langsung | safety.spec.ts dan test-database; fixture dipulihkan |
| SEC-03 | Lulus: TI bukan pemilik ditolak, admin sah dapat mengalihkan | test-database dan triage.spec.ts |
| DATA-01 | Lulus: create bersamaan satu kunci menghasilkan satu tiket/event | test-database |
| DATA-02 | Lulus: claim bersamaan/versi lama menghasilkan satu pemenang dan konflik | test-database |
| DATA-03 | Lulus: fault event membatalkan mutasi tiket | test-database; finalisasi test-evidence |
| FILE-01 | Lulus: decode, batas, reservasi konkuren, upload/finalisasi/retry, akses negatif | 7 kelompok test-evidence, unit image, evidence/safety |
| MSG-01 | Lulus: internal tidak ada di HTML/payload/notifikasi pelapor; skrip teks tidak dieksekusi | handling/results, test-database/test-notifications |
| VIEW-01 | Lulus: lebih dari satu halaman, exact total/filter/order dan statistik | create/triage, 6 kelompok test-queue |
| ENV-01 | Lulus: startup real tanpa konfigurasi publik gagal, demo produksi ditolak tanpa fallback | startup.json, unit config, login produksi |
| UI-01 | Lulus: 360/768/1280 tiga role; keyboard login/skip link/fokus; tanpa overflow halaman | ui.spec.ts dan screenshot fase-10 |
| AUTH-01 | Lulus: undangan/reset inbox nyata, set sandi/login/reuse; expiry/invalid generated links | fase-03 dan 11 browser auth fase-10 |
| RETRY-01 | Lulus: respons action hilang setelah commit, polling/retry tetap satu pesan dan input terjaga | safety.spec.ts |
| ERROR-01 | Lulus: error query berbeda dari nol hasil; Coba lagi pulih setelah fault dicabut | safety.spec.ts |

Sumber hasil: ../evidence/fase-10/suite-summary.json dan laporan per tahap. Total cakupan regresi browser 23 skenario ditambah 4 setelah restart, bukan satu klaim bahwa semua percobaan awal lulus. Kegagalan awal beserta perbaikan/retest disimpan di findings.md dan laporan awal. Integrasi database 10, lampiran 7, antrean 6, notifikasi 5 kelompok lulus; budget login/email diuji terpisah.

Kelulusan Target A tidak berarti seluruh FR/NFR/AT PRD lulus produksi. Lihat RELEASE-GAPS.md. Uji admin terakhir pada test-database bersifat kondisional bila hanya ada satu admin aktif; cabang ini tidak dijalankan pada regresi final karena tersedia admin manusia dan fixture.


19 Oktober — Fase 13: VIEW-02/AT13 lulus. Default20/maks100, filter pelapor, antrean aktif, metrik penuh/drilldown, periode/zona, pengalihan nonaktif dan RLS metadata: 7 kelompok DB, 3 browser antrean; regresi 6 inti+4 safety+2 UI lulus. Lihat phases/FASE-13.md dan evidence/fase-13.


19 Oktober — Fase 14: AT02,AT15 dan kode AT18 lulus development.2 race guard schema terisolasi,5 kelompok login, 8 kelompok kuota/audit/gambar, 8 startup negatif, audit config/backfill dan inventaris retensi lulus.30 skenario browser pada source baru lulus setelah perbaikan selector; lihat e2e-verified.json. AUTH provider keenam400 tetap gap NFR03, bukan kelulusan limit global. Restore/beban tetap belum.
