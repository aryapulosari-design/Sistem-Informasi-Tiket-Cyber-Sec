# Hasil Fase 08

- Status: Selesai
- Tanggal: 18 Oktober 2026
- Pelapor melihat hasil, waktu, ringkasan, riwayat seluruh siklus publik dan bukti privat dari database. Login ulang/refresh dan penolakan pelapor B telah diuji pada Fase 04/05/07.
- Notifikasi semua role memiliki daftar berhalaman, tautan tiket, penghitung unread serta tandai satu/semua. Action memeriksa actor saat eksekusi dan memfilter user_id penerima sendiri, selain RLS database.
- Migrasi 0012–0014 membuat notifikasi pada trigger event dalam transaksi yang sama, termasuk lampiran. Snapshot target privat memastikan replay sesudah pengalihan tidak mengirim ke petugas baru. Unique event/user dan ON CONFLICT mencegah duplikasi. Tidak ada outbox terpisah karena event dan notifikasi satu transaksi.
- Pesan publik pelapor memberitahu petugas yang ditugaskan (atau antrean jika belum ada petugas). Notifikasi internal hanya ke petugas berhak, tidak berisi body catatan. Pelaku tidak mendapat notifikasi tindakannya sendiri.
- Polling 60 detik hanya pada halaman data aktif/fokus; kembali fokus melakukan refresh. Form create/settings/users tidak dipolling. Request key form dipertahankan melewati refresh dan kegagalan jaringan untuk menghindari duplikasi retry.
- Dashboard pelapor dan TI/admin memakai agregasi scope/filter sama. Placeholder grafik dan audit dibuang; statistik ringkas dan audit akun/konfigurasi/event tiket nyata. Loading/kosong/not-found/error dibedakan; query error tidak menjadi nol.
- results.spec.ts 1 passed (32 detik): hasil pelapor, internal tidak masuk HTML, tandai satu/semua, reload count 0. polling.spec.ts 1 passed (17,5 detik), waktu browser dimajukan 60.001 ms, pesan dan count baru terlihat tanpa reload manual.
- test-notifications.mjs lulus: pesan reporter ke assignee, replay tetap target semula sesudah pengalihan, body internal tidak masuk notifikasi/penerima reporter, isolasi mark-read dan mark milik sendiri.
- Temuan 42702: alias SQL bertabrakan dengan variabel PL/pgSQL pada target-notification. Transaksi create ditolak seluruhnya, tidak ada sukses palsu. Migrasi maju 0014 memperbaiki, retest lulus.
- Typecheck/lint exit 0. Bukti docs/evidence/fase-08/reporter-result.png dan notifications.png.
- Berikutnya Fase 09.
