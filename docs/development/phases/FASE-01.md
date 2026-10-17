# Hasil Fase 01

- Status: Selesai
- Tanggal pelaksanaan: 17 Oktober 2026
- Tujuan: fondasi reproducible, mode eksplisit, client request-scoped dan alat uji.
- Baseline Fase 00 telah selesai sebelum implementasi dimulai.
- Pilihan versi: Next 16.4.2, supabase-js 2.118.0 dan SSR 0.12.7. React 18 dipertahankan sesuai peer dependencies Next dan komponen grafik lama. Node 24 memenuhi minimum Next >=20.9.
- Migrasi mayor: cookies/params/searchParams async, proxy.ts, ESLint flat config mengganti next lint. Build menggunakan webpack; font fallback sistem menghilangkan unduhan font saat build.
- Pengujian: npm ci exit 0; ESLint exit 0; tsc --noEmit exit 0; Vitest 2 file/7 uji lulus; Next build --webpack exit 0; Playwright Chromium pada build produksi port 3100 satu smoke login lulus.
- Bukti: docs/evidence/fase-01/results.md. Smoke login hanya membuktikan render tanpa demo; belum membuktikan akun atau tiket nyata.
- File: config, next.config.ts, proxy.ts, helper browser/server/admin/auth, entry point lama kompatibel, adaptasi async params/cookies, ESLint flat config, validators, scripts/check-services, tests, lockfile dan contoh env.
- Error aplikasi: AppError/publicError dengan referensi korelasi, tidak mengembalikan payload provider/SMTP mentah.
- Koneksi Auth HTTP 200. DATABASE_URL dan admin key sudah terdeteksi; koneksi PostgreSQL diuji pada Fase 02. SMTP verify EAUTH dan public signup masih aktif: keduanya menjadi penghambat penerimaan Fase 03, bukan disamarkan sebagai lulus.
- Audit runtime npm --omit=dev: 0 temuan. Audit keseluruhan: 9 temuan tooling (Tailwind 3, glob/braces/PostCSS serta rantai lint). Tidak menjalankan audit fix --force atau downgrade Next yang ditawarkan audit. Risiko pola glob/CSS tidak tepercaya; proyek tidak menerima konfigurasi build pengguna. Tetap menjadi gap review sebelum produksi.
- ESLint 10.13.0 lint aktual lulus; beberapa plugin bawaan eslint-config-next masih menyatakan peer sampai 9 sehingga npm ci memberi warning. Tercatat sebagai gap kompatibilitas tooling, bukan klaim semua peer bersih.
- React 18 masih kompatibel pada Next 16 tetapi deprecated; migrasi React 19 perlu verifikasi grafik/komponen sebelum Next 17. Tidak mengubah mayor React tanpa kebutuhan target saat ini.
- Tidak ada syarat wajib Fase 01 yang belum terpenuhi; lanjut Fase 02 dengan backend development pengguna.

Referensi diperiksa saat implementasi:
- https://nextjs.org/support-policy (16 Active LTS, 15 Maintenance LTS)
- https://nextjs.org/docs/app/guides/upgrading/version-16
- https://supabase.com/docs/guides/auth/server-side/creating-a-client
- Metadata registry npm versi dan peer dependencies paket yang dipilih.
