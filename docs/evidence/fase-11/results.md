# Bukti latihan demo final

18 Oktober 2026 (Asia/Jakarta). Timestamp JSON menggunakan UTC. Next build produksi final pada http://localhost:3000, Supabase development nyata, data sintetis.

- e2e-core.json: 6 browser test lulus berurutan; nomor utama INC-2026-0085.
- e2e-restart.json: 4 test lulus sesudah proses server stop/start, termasuk fresh login tiga role, unduhan gambar dan konfigurasi kampus.
- e2e-demo-login.json: 1 test lulus; screenshot login kosong tanpa sandi.
- restart-db-before/after.json: Selesai versi 10, event 16, pesan 4, lampiran 2, notifikasi 31; hash identik.
- demo-manifest.json: nomor/ID/judul/build ID dan daftar bukti tanpa sandi/token/path Storage.
- Login, new-ticket, private-evidence, triage-assigned, processing, resolved, reporter-result, notifications dan screenshot restart berasal dari latihan aktual. Screenshot inti diperiksa visual.
- secret-scan.json dan documentation-check.json: pemeriksaan paket final.

resolved.png menunjukkan hasil siklus pertama. reporter-result.png menunjukkan hasil siklus kedua setelah pengalihan/admin reopen. Keduanya tiket yang sama dan tidak mencampur nomor dari run lain. Teks script pada pesan publik sengaja merupakan teks uji, tidak dieksekusi. Catatan internal hanya tersedia pada tampilan petugas yang berwenang.

Panduan: docs/development/DEMO.md. Gap terhadap PRD dan produksi: docs/development/RELEASE-GAPS.md. Paket ini tidak membuktikan beban, restore, deployment, pengalaman pribadi atau progres belajar manusia.
