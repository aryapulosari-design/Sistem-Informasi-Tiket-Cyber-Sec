# Temuan Fase 12

19 Oktober 2026, UI redesign pada build produksi lokal, data sintetis.

| ID | Reproduksi dan dampak | Perbaikan dan retest |
| --- | --- | --- |
| UI12-01 | Test pengaturan mengubah nama kampus/aplikasi; title login berisi karakter encoding rusak `â€”` sehingga berbeda dari format yang diharapkan | Pemisah pada generateMetadata di src/app/layout.tsx diperbaiki menjadi em dash UTF-8. Seluruh source TS/TSX/CSS diperiksa untuk pola mojibake sejenis; hanya satu lokasi ditemukan. Test tidak dilonggarkan. Build ulang dan retest dicatat setelah selesai |

Pengaturan kampus dipulihkan oleh finally test. Laporan awal dan retest disimpan terpisah. Metadata gagal tidak dianggap kegagalan penyimpanan konfigurasi atau dibenarkan dengan mengubah harapan menjadi karakter rusak.

Retest UI12-01: e2e-all.json pada build perbaikan seluruh 23 lulus, termasuk title konfigurasi; redesign 5 dan restart 4 lulus. Status: selesai.
