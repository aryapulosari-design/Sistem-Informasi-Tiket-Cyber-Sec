# Keputusan

17 Oktober 2026, berdasarkan persetujuan pengguna dalam percakapan:

- Target A: kerjakan Fase 00–11 berurutan; catat hasil setiap fase sebelum lanjut. Instruksi ini menggantikan contoh prompt Fase 00 saja di dokumen induk.
- Database development dinyatakan kosong oleh pengguna; tidak ada izin menghapus data di luar fixture milik pengujian.
- Kampus: UIN Maulana Malik Ibrahim. Zona waktu awal: Asia/Jakarta.
- Admin awal: Admin Kampus, email sesuai konfigurasi privat dan arahan pengguna. Tidak ada sandi dalam dokumentasi.
- Baseline PRD disetujui: undangan admin, tiga role/status, TI membaca semua tiket, hanya pemilik penugasan/admin mengubah penanganan.
- Email aplikasi memakai Nodemailer dengan konfigurasi EMAIL_* yang sudah tersedia. Link undangan/reset tetap dibuat melalui Supabase Auth, bukan OTP buatan pengganti Auth.
- Perubahan kode/dependensi, migrasi development, fixture sintetis, pengujian dan dokumentasi diizinkan tanpa konfirmasi tiap fase.
- Identitas kampus wajib dapat dikonfigurasi. Produksi/pilot, retensi dan layanan operasional di luar target A tetap dicatat sebagai gap.
- Pertahankan App Router, Tailwind dan komponen yang ada. Refactor helper sesi, query dan mutasi yang tidak aman; tidak menulis ulang aplikasi.
- Konfigurasi Supabase mendukung publishable key serta anon key lama. Key administratif hanya server, tidak pernah dipakai untuk query pengguna biasa.
