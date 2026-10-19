# Hasil Fase 13

- Status: Selesai
- Tanggal: 19 Oktober 2026, Asia/Jakarta
- Baseline: 11131a8; migrasi maju 0016, tidak mengubah checksum migrasi sebelumnya.
- Lingkungan: build produksi localhost:3000, Supabase development, akun sintetis dan sesi pengguna biasa.

Daftar pelapor dan antrean berbagi filter tervalidasi, default 20/maksimal 100, urutan stabil, URL filter tetap saat pagination. Antrean TI/admin membuka tiket aktif; semua/Selesai tersedia. Metadata petugas untuk pelapor dibatasi pada tiket miliknya, tanpa email/NIM.

Agregasi seluruh hasil (bukan halaman saja) meliputi status, urgensi, kategori, belum ditugaskan, penugasan TI aktif dan kebutuhan pengalihan. Kartu bernilai positif membuka filter dengan cakupan yang sama; nol tidak membuka cakupan lain. Periode pembuatan dan zona waktu kampus terlihat. Penugasan nonaktif/tidak lagi TI masuk filter pengalihan tanpa mengubah data historis.

Lint, build produksi/TypeScript dan 19 unit lulus. Integrasi database tujuh kelompok lulus: default aktif, ukuran/urutan/pagination, kombinasi filter dan agregat exact, injeksi literal, validasi server, isolasi pemilik/metadata, serta pengalihan nonaktif. Alur inti browser enam lulus. Tiga uji antrean browser, empat akses negatif/retry/fault dan dua UI/keyboard/responsif lulus: total 15 browser pada build ini. Screenshot pelapor 360 piksel diperiksa visual.

Temuan harness: assertion URL pelapor dibaca sebelum navigasi Link selesai; diperbaiki dengan assertion URL yang menunggu page=2. Produk tidak diubah untuk mengakomodasi test. Satu build awal menemukan pelebaran tipe string pada daftar kartu; diperbaiki dengan tipe update eksplisit. Build perbaikan lulus.

Fixture lintas halaman: 20 tiket sintetis dengan judul khusus, waktu dua jam sebelumnya serta event awal, melalui script berpenjaga project/email sintetis. Satu tiket tambahan tetap dibuat melalui form nyata. Akun manusia/konfigurasi privat tidak diubah.

Bukti: docs/evidence/fase-13/queue-integration.json, e2e-core.json, e2e-queue.json dan laporan regresi terkait. Fase 15–17 tetap ditunda pengguna; tidak ada klaim beban, restore atau kelulusan produksi.
