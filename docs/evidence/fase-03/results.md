# Hasil aktual Fase 03 — 17 Oktober 2026

Status: Sebagian. Lingkungan: development Supabase dan aplikasi lokal dengan mode real.

| Pemeriksaan | Hasil |
| --- | --- |
| Lint/typecheck | Exit 0 |
| Unit | 4 files, 11 tests passed |
| Build produksi | Exit 0, Next 16.4.2 webpack |
| Login/refresh/logout pelapor, TI, admin | Lulus; juga diulang pada build produksi |
| Login salah dan akun nonaktif | Error umum, lulus |
| Cookie demo palsu pada real mode | Ditolak, lulus |
| Dua browser context | Profil/sesi terpisah, lulus |
| Callback salah dan next eksternal | Tidak keluar origin aplikasi, lulus |
| Penonaktifan akun melalui UI admin | Login berikutnya ditolak; fixture diaktifkan lagi, lulus |
| Invite dan recovery token, set password, reuse, expiry | Lulus; fixture link dibuka langsung tanpa pengiriman SMTP |
| Production smoke port 3102 | 4 passed; public signup acceptance 1 skipped |
| Budget email persisten | 5 allowed, 1 blocked, 15 menit; anonim ditolak |
| SMTP verify terakhir | EAUTH SMTP 535 |
| Public signup setting | disable_signup=false; penerimaan belum terpenuhi |
| Bootstrap admin awal | Berhenti sebelum perubahan akun karena SMTP gagal |
| Email sampai inbox | Belum diuji / terhambat SMTP |

Screenshot login.png merupakan form kosong; accounts.png berisi akun sintetis, tanpa sandi/token. Bukti token memakai trace/video off. Pengujian expiry memundurkan recovery_sent_at hanya pada akun fixture sementara lalu akun dibersihkan. Akun probe dari satu pengujian terinterupsi dibersihkan; enam fixture utama dan tiketnya dipertahankan.

Kegagalan awal: server development restart/cold compile, redirect action ditangkap form, serta guard provisioning 0005 menolak invite. Semuanya dicatat/diperbaiki dan bagian terkait lulus retest. SMTP dan public signup tetap terbuka; tidak dihitung lulus dari screenshot atau pengujian token langsung.

## Pembaruan setelah perbaikan pengguna

- Invite-only settings: true; uji signup API terlarang kini 1 passed. Status skip/public signup aktif pada tabel di atas adalah hasil pemeriksaan sebelumnya dan sudah terselesaikan.
- Supabase HTTP 200; PostgreSQL TLS terverifikasi, 8 tabel public.
- Server dijalankan kembali di 127.0.0.1:3000; GET /login HTTP 200 dengan judul login benar.
- Smoke Chromium login mode nyata: 1 passed; form tampil tanpa akses demo.
- SMTP tetap EAUTH SMTP 535. Host/port, format EMAIL_USER dan bentuk App Password valid; sumber efektif .env.local tanpa override dari .env lain. Tidak mengubah nilai rahasia atau mengirim email.

## Pemeriksaan terbaru setelah koreksi alamat email

- scripts/check-services.mjs: exit 0; supabase-connectivity=true (HTTP 200), invite-only=true, smtp-config=true, smtp-connectivity=true.
- Autentikasi SMTP berhasil setelah pengguna mengoreksi alamat email. Status EAUTH 535 di atas merupakan hasil pemeriksaan sebelumnya dan sudah terselesaikan.
- Tidak ada email dikirim oleh pemeriksaan ini. Bootstrap admin awal serta penerimaan undangan/reset sampai inbox tetap belum diuji.

## Penutupan siklus email nyata

- Bootstrap admin: accountReady=true, emailAccepted=true; inbox Gmail terhubung memiliki email aktivasi admin.
- UI admin mengundang alias sintetis milik inbox pengguna. Pesan aktivasi: label INBOX; complete-invite lulus set sandi, login, reuseDenied=true.
- UI pemulihan mengirim email pada alias yang sama. Pesan pemulihan: label INBOX; complete-reset lulus sandi baru, login, reuseDenied=true.
- scripts/test-login-budget.mjs: 10 allowed, 1 blocked, anonymousDenied=true, windowMinutes=15.
- Tidak merekam isi tautan/sandi pada bukti. Sandi akun manusia tetap dipilih pengguna.
