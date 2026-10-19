# Tinjauan dependensi — 19 Oktober 2026

Next 16.4.2, React/React DOM18.3.1, Node24, ESLint 10.13.0. Recharts tidak digunakan di source/test dan dihapus dari manifest/lockfile (34 paket ikut dihapus); diagram yang ada memakai komponen/CSS proyek.

Audit setelah penghapusan: runtime 0; seluruh paket9 (2 moderate,7 high), semuanya jalur tooling. Bukti: ../evidence/fase-14/dependency-audit.json. Angka ini bukan klaim semua dependensi bebas kerentanan.

| Jalur | Jangkauan aktual dan keputusan |
| --- | --- |
| braces → micromatch/fast-glob/chokidar/Next lint/Tailwind | DoS pola bertingkat. Masukan glob dari konfigurasi repository, tidak berasal dari form tiket/upload. Advisory saat ditinjau belum mencantumkan versi perbaikan yang dapat dipakai; tidak memaksa downgrade lint atau migrasi Tailwind mayor. Jangan menjalankan build source yang tidak dipercaya dengan kredensial/akses layanan. |
| postcss-selector-parser → postcss-nested/Tailwind3 | Kompleksitas kuadratik selector. Perbaikan7.1.6 berada di major berbeda dari requirement6.x kedua parent. CSS aplikasi berasal dari repository; tiket/gambar tidak diparse sebagai CSS. Tidak melakukan override major tanpa migrasi kompatibilitas; review lagi sebelum menerima CSS eksternal atau mengganti toolchain. |
| ESLint 10 dan plugin lint | Lint aktual lulus, tetapi beberapa peer plugin masih membatasi sampai9. Tidak menurunkan ke9 hanya untuk menghilangkan warning:9 sudah EOL6Agustus2026. Pantau pembaruan plugin; jangan menyatakan peer warning sudah hilang. |
| React 18/Next 16 | Build memberi deprecation warning; masih bekerja pada Next 16 yang dipakai. Migrasi React 19 sebelum Next 17 menjadi pekerjaan kompatibilitas tersendiri bila versi framework diganti. Regresi build saat ini tidak membuktikan Next 17 kompatibel. |

Tidak menggunakan audit fix --force. Batas ini tetap di ISSUES/RELEASE-GAPS. Tooling harus diinstal dengan lockfile dan sumber dipercaya; CI untuk kontribusi yang belum dipercaya tidak boleh memiliki rahasia produksi.

Rujukan primer: [advisory parser](https://github.com/postcss/postcss-selector-parser/security/advisories/GHSA-rj75-hqrm-r3gf), [sumber braces yang ditinjau](https://github.com/micromatch/braces/blob/3.0.3/lib/compile.js#L49-L53), [dukungan ESLint](https://eslint.org/version-support/), serta panduan versi lokal node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md dan warning build yang dijalankan.
