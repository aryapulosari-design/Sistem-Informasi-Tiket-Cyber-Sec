# Matriks uji

Tanggal baseline: 17 Oktober 2026. Skenario alur tiket di bawah tetap **Belum diuji end-to-end** sampai laporan bukti menyatakan sebaliknya. Kontrak database terkait sudah diuji pada Fase 02; itu tidak menggantikan E2E UI. AUTH-01 sebagian terbukti pada Fase 03 melalui token langsung, tetapi pengiriman/penerimaan email masih terhambat. Kredensial fixture hanya konfigurasi privat.

Identitas: pelapor A/B, tim TI A/B, admin, akun nonaktif, anonim. Browser context dan token masing-masing terpisah; service role hanya untuk setup fixture.

| ID | Skenario | Lapisan |
| --- | --- | --- |
| E2E-01 | Pelapor login, buat laporan + gambar, logout | Browser, database, storage |
| E2E-02 | Petugas temukan tiket sama, claim dan triase | Browser, RPC |
| E2E-03 | Proses, pesan publik/internal, selesaikan | Browser, transaksi |
| E2E-04 | Pelapor login ulang dan melihat hasil tanpa isi internal | Browser, payload |
| E2E-05 | Pelapor B dan anonim ditolak pada tiket/berkas A | UI, API, RLS, storage |
| E2E-06 | Admin alihkan dan buka kembali; riwayat siklus dipertahankan | Browser, database |
| E2E-07 | Restart aplikasi; ketiga role menemukan data sebelumnya | Build produksi, database |
| SEC-01 | Payload role/status/petugas palsu dan cookie demo ditolak | API, database |
| SEC-02 | Nonaktifkan akun saat sesi masih aktif | API, database |
| SEC-03 | Petugas B tidak mengubah tiket A | RPC |
| DATA-01 | Dua create dengan kunci sama menghasilkan satu tiket/event | Konkurensi database |
| DATA-02 | Dua claim/edit versi sama menghasilkan satu pemenang | Konkurensi database |
| DATA-03 | Event gagal membatalkan mutasi terkait | Fault injection database |
| FILE-01 | Validasi file, kuota, retry, finalisasi dan akses privat | Server, storage |
| MSG-01 | Isi internal tidak ada di respons/notifikasi pelapor | API, database |
| VIEW-01 | Total/filter/urutan/pagination dan statistik lintas halaman | Database, UI |
| ENV-01 | Mode nyata tanpa konfigurasi gagal jelas; produksi menolak demo | Unit, build |
| UI-01 | Layar 360/768/1280, keyboard dan fokus | Browser |
| AUTH-01 | Undangan, aktivasi, reset, logout, link invalid/kedaluwarsa | Auth, SMTP, browser |

PRD AT01–AT19 tetap menjadi referensi penerimaan produksi, termasuk beban/restore yang tidak boleh dianggap lulus berdasarkan alur demo.
