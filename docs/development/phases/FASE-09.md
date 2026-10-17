# Hasil Fase 09

- Status: Selesai
- Tanggal: 18 Oktober 2026
- Pengaturan admin persisten untuk kampus/aplikasi, zona IANA, kontak dan jam layanan, dengan audit. Identitas publik hanya lima field aman lewat campus_identity; update tetap admin saja.
- Metadata, login, navbar/sidebar/footer dan email akun/bootstrap memakai identitas tersimpan. Waktu laporan, pesan, hasil, notifikasi dan audit memakai zona kampus. Nama pelaku tiket diperoleh lewat incident_people yang memeriksa akses dan visibilitas, tanpa membuka email/NIM profil lain.
- Navigasi sesuai role tersedia di mobile dan desktop; tombol keluar terlihat pada 360 px. Kontainer flex/table dapat menggulir tanpa memperlebar halaman. Fokus keyboard dan skip link, label input, pending, konfirmasi selesai dan konflik versi tersedia. Error judul/deskripsi juga ditampilkan di dekat field dengan aria-describedby.
- Perbaikan form: tombol tetap pending ketika redirect; pesan/file dikosongkan hanya setelah sukses; input dipertahankan saat gagal; key retry tetap melewati refresh.
- ui.spec.ts 2 passed (2,8 menit): nama/app/kontak/zona diubah sementara melalui UI, login dan metadata ikut berubah, reporter ditolak update, people lintas tiket ditolak; konfigurasi asli dipulihkan dalam finally.
- Semua route inti diuji pada 360/768/1280 untuk tiga role tanpa overflow halaman; login keyboard, skip link/fokus dan menu role lulus. Sembilan screenshot disimpan dan sampel mobile/desktop diperiksa visual.
- Server dihentikan/dijalankan ulang; persistence.spec.ts 1 passed: tiket yang sama, metadata/footer serta lima field konfigurasi cocok snapshot sebelum restart. Bukti baru pada fase-09, tidak menimpa bukti Fase 04.
- Typecheck/lint exit 0 dan 15 unit passed. Build final diselesaikan/dilaporkan pada verifikasi Fase 10.
- Perbaikan penulisan UTF-8 menghilangkan tanda tanya pengganti rentang angka pada label/laporan.
- Berikutnya Fase 10: uji integrasi keseluruhan pada build produksi lokal dan paket hasil aktual.
