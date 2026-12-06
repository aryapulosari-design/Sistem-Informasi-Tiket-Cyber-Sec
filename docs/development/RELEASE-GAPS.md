# Selisih terhadap PRD dan kesiapan rilis

Pembaruan 19 Oktober 2026: Fase 12–13 dan 14A selesai pada development, Fase 14 sebagian. Detail terbaru: [Fase 14A](phases/FASE-14A.md). Fase 15–17 ditunda, Fase 18–19 belum dilaksanakan.

Fase 14A mempertahankan FR06/13 saat menyederhanakan halaman pribadi. Metadata status/kelayakan petugas dan filter kebutuhan pengalihan dibatasi di server untuk pelapor melalui migrasi 0020; `own` bukan sumber izin. Validasi mencakup 41 skenario browser, 23 unit dan 14 kelompok integrasi DB; seluruh baris awal pada tujuh tabel tetap identik. Batas operasional/provider di bawah dan penerimaan manusia tetap terbuka; hasil ini bukan audit keamanan independen seluruh aplikasi.

Riwayat 18 Oktober 2026. Target A Fase 00–11 adalah demo alur inti dengan akun dan database nyata, data sintetis. Checklist produksi pada dokumen fase tetap terbuka sampai bukti di lingkungan tujuan tersedia. Tidak ada deployment publik atau persetujuan pilot yang diklaim.

## Pemetaan fungsi dan keamanan P0

| PRD | Yang tersedia / bukti | Selisih atau batas |
| --- | --- | --- |
| FR01–02 | Login/sesi/logout, undangan/reset inbox nyata; Fase 03/10 | Pengiriman konfigurasi deployment dan callback/domain produksi belum diuji |
| FR03 | Role aman, akun nonaktif/sesi aktif ditolak, audit perubahan; assignment nonaktif tetap terlihat | Filter kebutuhan pengalihan otomatis tersedia sejak Fase 13; penugasan historis dipertahankan. Guard admin terakhir ditutup Fase 14 melalui clone fungsi/tabel terisolasi dan dua race; admin manusia tidak disentuh |
| FR04 | Validasi server/field, waktu unknown/UTC, nomor dan idempotensi; create/DB/unit | Panduan kanal bantuan dan penerimaan pengguna kampus perlu validasi stakeholder |
| FR05 | Decode/re-encode, privat, quotas, pending/finalize/retry; Fase 05/10 | Gambar susulan baru terkait pesan publik sejak0019; missing object, rollback kuota, replay dan RLS teruji. Metadata lama sah tanpa hubungan buatan. Scheduler cleanup/operator deployment tetap terbuka |
| FR06 | Antrean TI/admin: search/filter/order/count/pagination nyata, error/empty terpisah | Ditutup Fase 13: default20/maks100, filter pelapor, antrean aktif default dan semua/Selesai eksplisit; browser/DB lulus |
| FR07–09 | Claim atomik, versi, triase, assign, transisi, ringkasan/duplikat/reopen, respons pertama dari event; browser/DB | Latihan operator dan penerimaan keputusan urgensi belum dilakukan |
| FR10–11 | Pesan append-only, internal terlindungi, teks aman, history semua siklus | Ditutup bagian kode Fase 14: isi/visibilitas dapat diperiksa pada form dengan petunjuk publik/internal; pesan peninjauan setelah Selesai tersedia. Tidak diperlukan layar/tombol status baru |
| FR12 | Notifikasi atomik/dedupe, daftar/read isolation, polling <=60 detik halaman aktif | Belum uji beban/fan-out besar, background/halaman tidak aktif tidak dijanjikan realtime |
| FR13 | Kartu total/status/triase/kritis dan agregasi nyata seluruh data sesuai akses/filter | Ditutup Fase 13: breakdown urgensi/kategori, milik TI aktif, drilldown dan periode/zona; count seluruh hasil serta pagination teruji |
| FR14 | Audit menyeluruh akun/config/event/retensi dry-run, sebelum/sesudah, korelasi, filter/pagination 20–100; RLS/noedit/delete dan browser→DB teruji Fase 14 | Kode/filter/korelasi ditutup Fase 14; penerimaan operator dan kebijakan retensi final tetap menunggu pengelola |
| FR16 | Kampus/app/timezone/contact/hours admin, persisten, metadata/UI/email mengikuti; Fase 09/10 | Identitas/kontak/jam layanan aktual perlu persetujuan pemilik layanan |
| NFR01–02 | Guard per request/action, RLS/grants, private Storage, akses negatif lewat token biasa; Fase 02–10 | Pemeriksaan deployment dan review keamanan independen belum dilakukan |
| NFR03 | Budget login aplikasi5 gagal/15 menit per HMAC email/IP; tiket10/jam, pesan30/10 menit; persisten, race/retry/jendela dan isolasi lulus | Jalur Auth langsung provider belum memenuhi target:6 password salah semuanya400, bukan429 pada keenam. Konfigurasi provider tetap terbuka; tidak menganggap Server Action melindungi endpoint tersebut |
| NFR04 | Data minimum, public campus hanya 5 field, people per tiket, server-only secrets, scan bundle 0 match | Retensi/log monitoring deployment dan review operasional belum disahkan |
| NFR05 | Real, gate public/admin/origin/SMTP/port dan trusted proxy remote; demo produksi ditolak,8 startup negatif lulus Fase 14, readiness koneksi terpisah | Gate kode lengkap ditutup Fase 14; lingkungan hosting/domain/HTTPS/callback/proxy aktual belum diverifikasi |
| NFR06–09 | Chromium desktop + 360/768/1280 dan keyboard diuji | Belum 1.000 akun/10.000 tiket, 50 pengguna, 500 request/P95/error-rate; Firefox/WebKit, pembaca layar dan audit aksesibilitas penuh belum diuji |
| NFR10–11 | Restart server/hash DB serta unduhan gambar tiga role lulus | Restore database+objek ke lingkungan terpisah belum diuji; RPO24h/RTO4h belum dibuktikan |

## Pemetaan AT01–AT19

Lulus berarti skenario terukur pada development, tidak menutup batas FR/NFR di atas.

| AT | Cakupan hasil |
| --- | --- |
| AT01 | Lulus development: inbox undangan/reset, aktivasi/login/logout, reuse/expiry/invalid |
| AT02 | Lulus development Fase 14: sesi nonaktif ditolak; fungsi guard terpasang diuji pada clone schema terisolasi, dua race mempertahankan1 admin aktif |
| AT03 | Lulus akses negatif UI/API/RLS/Storage dan pembatasan nama/profil |
| AT04 | Lulus profil/metadata/payload/cookie demo tidak menaikkan role |
| AT05 | Lulus input valid/invalid dan persistensi setelah restart |
| AT06 | Lulus concurrent idempotency dan retry respons hilang |
| AT07 | Lulus decode, berkas palsu/batas, quota dan akses berkas |
| AT08 | Lulus claim konkuren satu pemenang |
| AT09 | Lulus owner/admin/assign dengan alasan |
| AT10 | Lulus transisi/ringkasan/duplikat/reopen |
| AT11 | Lulus fault rollback dan replay notifikasi dedupe |
| AT12 | Lulus internal tidak bocor di HTML/payload/query/notifikasi pelapor |
| AT13 | Lulus development Fase 13: filter pelapor/TI/admin,20/100, defaultaktif, exact total/agregat/drilldown lintas halaman, pengalihan nonaktif, validasi dan RLS |
| AT14 | Lulus penerima/read isolation/tautan/polling development |
| AT15 | Lulus development Fase 14: data aktual, event unik, audit config/retensi dry-run, korelasi/filter dan tidak dapat diedit/dihapus aplikasi. Penerimaan operator/kebijakan final terpisah |
| AT16 | Sebagian: ukuran layar/keyboard Chromium lulus; beban/latensi/error-rate belum diuji |
| AT17 | Belum diuji: restore DB+Storage |
| AT18 | Lulus kode produksi lokal Fase 14: public/admin/origin/SMTP/port/proxy remote divalidasi,8 startup negatif/demo ditolak; verifikasi hosting tetap Fase 17 |
| AT19 | Lulus development: hanya admin, perubahan/restored config persisten setelah restart dan UI/metadata konsisten; email memakai konfigurasi lewat kode dan pengiriman Fase 03 |

## Gerbang operasi

Sediakan backup DB dan objek beserta drill restore, jadwal cleanup, HTTPS/domain/callback/cookie/secret deployment, logging/monitoring tanpa payload privat, rollback release, retensi serta hak penghapusan, pemilik/eskalasi/jam layanan, pelatihan operator dan persetujuan stakeholder. Pilot 10 peserta/20 tiket nyata belum dilakukan; tiket sintetis otomatis bukan pengganti peserta.

Audit runtime final 0 kerentanan. Audit tooling baseline masih 9 temuan (2 moderate/7 high), peer declaration ESLint 10 belum seragam, React 18 deprecated oleh Next 16. Tinjau/migrasikan dengan uji sebelum produksi; tidak menjalankan audit fix --force. Mode demo memori lama tidak dijamin bekerja untuk semua alur baru dan tidak dipakai sebagai bukti atau fallback.

FR15/P1/P2: grafik, ekspor, email pembaruan, realtime/WebSocket, MFA lanjutan, SSO, SIEM, AI, mobile/multikampus ditunda. Email aktivasi/reset sudah termasuk Target A dan bukan fitur yang ditunda.

Bukti IBM, refleksi pribadi, kontribusi manusia dan penerimaan stakeholder harus disediakan manusia. Board eksternal tidak ditemukan/diubah; rencana sinkronisasi tersedia di BOARD-SYNC.md.

Rencana penutupan gap disusun 19 Oktober 2026 pada [RENCANA_PENYELESAIAN_100_PERSEN.md](RENCANA_PENYELESAIAN_100_PERSEN.md). Status pelaksanaan dan penutupan gap terkini mengikuti laporan Fase 12–14; fase operasi/pilot yang belum dibuktikan tetap terbuka.

Pembaruan 19 Oktober 2026: baseline UI terbaru lulus Fase 12 setelah perbaikan encoding metadata. Diagram status sederhana telah tersedia; grafik interaktif/tren lanjutan tetap P1. Fase 15–17 ditunda pengguna dan gap terkait tetap terbuka.


Fase 14 memperbarui pemetaan development menjadi17 AT lulus,1sebagian(16),1belum(17). Ini bukan kelulusan produksi: batas Auth langsung, kebijakan layanan/retensi, tooling, restore/beban/deployment serta pilot/penerimaan masih terbuka. Baseline terbaru mengungguli catatan historis.
