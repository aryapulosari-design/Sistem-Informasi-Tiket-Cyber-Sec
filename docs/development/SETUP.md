# Setup development

Target: akun dan database nyata untuk demo dengan data sintetis. Fase yang belum diuji tetap terbuka pada STATUS.md.

1. Gunakan Node 24 LTS (baseline diuji Node 24; alat uji membutuhkan runtime modern). Pada PowerShell gunakan npm.cmd jika npm.ps1 diblokir.
2. Jalankan `npm.cmd ci` dari package-lock; jangan memasang versi latest tanpa peninjauan.
3. Salin `.env.local.example` menjadi `.env.local` dan isi URL serta publishable key. APP_MODE default real. Demo hanya eksplisit APP_MODE=demo pada development; build/produksi menolaknya.
4. Isi DATABASE_URL lengkap dari dialog Connect project development. URL-encode karakter khusus password. ps_db berupa password saja tidak cukup untuk mengetahui host/pooler.
5. Isi SUPABASE_SECRET_KEY atau legacy SUPABASE_SERVICE_ROLE_KEY. Jangan beri prefix NEXT_PUBLIC pada rahasia server.
6. Isi EMAIL_HOST/PORT/USER/PASS/FROM untuk Nodemailer. Gunakan APP_URL dengan origin aplikasi yang terdaftar di redirect allowlist Supabase. Jangan menonaktifkan verifikasi sertifikat TLS.
7. Pada Supabase Auth nonaktifkan public signup sesuai baseline undangan admin. Pengaturan ini tidak diubah diam-diam oleh frontend.
8. `npm.cmd run check:services` memeriksa koneksi Auth dan SMTP tanpa mengirim email atau mencetak rahasia. Status verify SMTP tidak berarti email sudah diterima.
9. `npm.cmd run dev` untuk development. `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build` untuk verifikasi. `npm.cmd start` untuk smoke test produksi lokal. Build tidak mengunduh font eksternal.
10. Browser E2E: `npx.cmd playwright install chromium`, jalankan aplikasi real, lalu `npm.cmd run test:e2e`. Bukti skenario akun/database tambahan dibuat setelah fase terkait selesai.

Migrasi/fixture/bootstrap akan ditambahkan di Fase 02–03. Jangan menjalankan schema.sql lama sebagai pengganti migrasi aman; file tersebut memiliki policy awal yang perlu diperbaiki.

Error service tidak boleh diubah menjadi data demo/kosong. Log hanya tipe error dan ID korelasi; jangan menyalin error mentah SMTP/Auth yang dapat memuat payload sensitif.
