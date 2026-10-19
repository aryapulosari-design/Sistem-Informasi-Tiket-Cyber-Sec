# Selisih terhadap PRD dan kesiapan rilis

18 Oktober 2026. Target A Fase 00–11 adalah demo alur inti dengan akun dan database nyata, data sintetis. Checklist produksi pada dokumen fase tetap terbuka sampai bukti di lingkungan tujuan tersedia. Tidak ada deployment publik atau persetujuan pilot yang diklaim.

## Pemetaan fungsi dan keamanan P0

| PRD | Yang tersedia / bukti | Selisih atau batas |
| --- | --- | --- |
| FR01–02 | Login/sesi/logout, undangan/reset inbox nyata; Fase 03/10 | Pengiriman konfigurasi deployment dan callback/domain produksi belum diuji |
| FR03 | Role aman, akun nonaktif/sesi aktif ditolak, audit perubahan; assignment nonaktif tetap terlihat | Filter kebutuhan pengalihan otomatis tersedia sejak Fase 13; penugasan historis dipertahankan. Guard admin terakhir ada di SQL, tetapi cabang runner final dilewati karena multiadmin; perlu uji terisolasi |
| FR04 | Validasi server/field, waktu unknown/UTC, nomor dan idempotensi; create/DB/unit | Panduan kanal bantuan dan penerimaan pengguna kampus perlu validasi stakeholder |
| FR05 | Decode/re-encode, privat, quotas, pending/finalize/retry; Fase 05/10 | Gambar susulan memakai panel lampiran tiket terpisah, belum dikaitkan ke satu pesan publik. Cleanup CLI ada, scheduler/operator deployment belum disiapkan |
| FR06 | Antrean TI/admin: search/filter/order/count/pagination nyata, error/empty terpisah | Ditutup Fase 13: default20/maks100, filter pelapor, antrean aktif default dan semua/Selesai eksplisit; browser/DB lulus |
| FR07–09 | Claim atomik, versi, triase, assign, transisi, ringkasan/duplikat/reopen, respons pertama dari event; browser/DB | Latihan operator dan penerimaan keputusan urgensi belum dilakukan |
| FR10–11 | Pesan append-only, internal terlindungi, teks aman, history semua siklus | Review sebelum kirim berupa textarea dan pilihan visibilitas; belum ada layar preview publik khusus atau tombol permintaan peninjauan tersendiri (pesan setelah Selesai tersedia) |
| FR12 | Notifikasi atomik/dedupe, daftar/read isolation, polling <=60 detik halaman aktif | Belum uji beban/fan-out besar, background/halaman tidak aktif tidak dijanjikan realtime |
| FR13 | Kartu total/status/triase/kritis dan agregasi nyata seluruh data sesuai akses/filter | Ditutup Fase 13: breakdown urgensi/kategori, milik TI aktif, drilldown dan periode/zona; count seluruh hasil serta pagination teruji |
| FR14 | Audit akun/config nyata dan 20 event tiket terbaru, pagination akun; tanpa fitur edit/delete | Filter audit pelaku/objek/tanggal/tindakan belum ada; korelasi request dan kelengkapan audit retensi belum lengkap. Penerimaan audit menyeluruh belum diuji |
| FR16 | Kampus/app/timezone/contact/hours admin, persisten, metadata/UI/email mengikuti; Fase 09/10 | Identitas/kontak/jam layanan aktual perlu persetujuan pemilik layanan |
| NFR01–02 | Guard per request/action, RLS/grants, private Storage, akses negatif lewat token biasa; Fase 02–10 | Pemeriksaan deployment dan review keamanan independen belum dilakukan |
| NFR03 | Budget login persisten 10 semua percobaan/15 menit per HMAC email; email 5/15 per identitas/IP | Belum sama dengan usulan 5 login gagal per akun+IP; tiket 10/jam dan pesan 30/10 menit belum diterapkan. Konfigurasi limit Auth provider belum diaudit admin |
| NFR04 | Data minimum, public campus hanya 5 field, people per tiket, server-only secrets, scan bundle 0 match | Retensi/log monitoring deployment dan review operasional belum disahkan |
| NFR05 | Explicit real, demo produksi ditolak, public config hilang menggagalkan startup, cookie demo tidak berhak | Validasi startup baru konfigurasi publik; rahasia admin/SMTP diperiksa check:services dan error saat pemakaian, belum semuanya menjadi startup gate |
| NFR06–09 | Chromium desktop + 360/768/1280 dan keyboard diuji | Belum 1.000 akun/10.000 tiket, 50 pengguna, 500 request/P95/error-rate; Firefox/WebKit, pembaca layar dan audit aksesibilitas penuh belum diuji |
| NFR10–11 | Restart server/hash DB serta unduhan gambar tiga role lulus | Restore database+objek ke lingkungan terpisah belum diuji; RPO24h/RTO4h belum dibuktikan |

## Pemetaan AT01–AT19

Lulus berarti skenario terukur pada development, tidak menutup batas FR/NFR di atas.

| AT | Cakupan hasil |
| --- | --- |
| AT01 | Lulus development: inbox undangan/reset, aktivasi/login/logout, reuse/expiry/invalid |
| AT02 | Sebagian: sesi nonaktif lulus; cabang admin terakhir belum diretest pada lingkungan terisolasi |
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
| AT15 | Sebagian: audit aktual tersedia; filter/correlation/kegiatan retensi dan penerimaan lengkap belum selesai |
| AT16 | Sebagian: ukuran layar/keyboard Chromium lulus; beban/latensi/error-rate belum diuji |
| AT17 | Belum diuji: restore DB+Storage |
| AT18 | Sebagian: config publik/demo produksi/startup lulus; seluruh konfigurasi server dan deployment belum menjadi startup gate |
| AT19 | Lulus development: hanya admin, perubahan/restored config persisten setelah restart dan UI/metadata konsisten; email memakai konfigurasi lewat kode dan pengiriman Fase 03 |

## Gerbang operasi

Sediakan backup DB dan objek beserta drill restore, jadwal cleanup, HTTPS/domain/callback/cookie/secret deployment, logging/monitoring tanpa payload privat, rollback release, retensi serta hak penghapusan, pemilik/eskalasi/jam layanan, pelatihan operator dan persetujuan stakeholder. Pilot 10 peserta/20 tiket nyata belum dilakukan; tiket sintetis otomatis bukan pengganti peserta.

Audit runtime final 0 kerentanan. Audit tooling baseline masih 9 temuan (2 moderate/7 high), peer declaration ESLint 10 belum seragam, React 18 deprecated oleh Next 16. Tinjau/migrasikan dengan uji sebelum produksi; tidak menjalankan audit fix --force. Mode demo memori lama tidak dijamin bekerja untuk semua alur baru dan tidak dipakai sebagai bukti atau fallback.

FR15/P1/P2: grafik, ekspor, email pembaruan, realtime/WebSocket, MFA lanjutan, SSO, SIEM, AI, mobile/multikampus ditunda. Email aktivasi/reset sudah termasuk Target A dan bukan fitur yang ditunda.

Bukti IBM, refleksi pribadi, kontribusi manusia dan penerimaan stakeholder harus disediakan manusia. Board eksternal tidak ditemukan/diubah; rencana sinkronisasi tersedia di BOARD-SYNC.md.

Rencana penutupan gap disusun 19 Oktober 2026 pada [RENCANA_PENYELESAIAN_100_PERSEN.md](RENCANA_PENYELESAIAN_100_PERSEN.md). Fase 12–19 masih berupa rencana; status gap di atas tidak berubah menjadi selesai.

Pembaruan 19 Oktober 2026: baseline UI terbaru lulus Fase 12 setelah perbaikan encoding metadata. Diagram status sederhana telah tersedia; grafik interaktif/tren lanjutan tetap P1. Fase 15–17 ditunda pengguna dan gap terkait tetap terbuka.


Fase 13 selesai 19 Oktober: AT menjadi 14 lulus, 4 sebagian (02/15/16/18), 1 belum (17) pada development; bukan kelulusan produksi. Baseline terbaru mengungguli baris historis di atas.
