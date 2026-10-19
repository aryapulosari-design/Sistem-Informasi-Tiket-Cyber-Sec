# Temuan dan batas Fase14

19 Oktober2026, development Supabase + produksi lokal Chromium. Tidak menimpa bukti Fase00–13.

| ID | Temuan | Penanganan / hasil |
| --- | --- | --- |
| QA14-01 | Percobaan pertama clone guard memakai SET ROLE sesi; session pooler dapat mempertahankan role ke sesi berikutnya, sehingga cleanup ditolak. | Diganti transaksi/SET LOCAL role+JWT claim; rollback/commit sebelum menutup koneksi. Schema QA sisa dibersihkan secara tervalidasi; sesi pool dikembalikan. Retest dua race lulus, schema dibuang; akun manusia tidak diubah. |
| QA14-02 | Tiga selector uji terlalu luas: role alert juga memilih announcer Next; teks gambar ada di pesan dan riwayat. | Selector dipersempit ke alert berisi pesan dan section percakapan. Assertion tetap mengharuskan tepat satu pesan/gambar terkait. Empat skenario Fase14 lulus ulang. Laporan awal e2e-initial.json dipertahankan. |
| ENV14-01 | Gate baru menemukan APP_URL belum ada dalam konfigurasi privat. | Ditambah hanya APP_URL=http://localhost:3000. Kredensial lama tidak diubah. Startup normal dan8uji konfigurasi negatif lulus. |
| DATA14-01 |22 pagination fixture lama dibuat pada jendela lalu dan akan dihitung sebagai traffic baru oleh kuota. | Hanya tiket prefix Pagination sintetis milik pelapor fixture @example.invalid pada project yang sama dipersiapkan dua jam sebelumnya. Tidak mematikan limit atau mengubah data/akun manusia. Bukti fixture-history-preparation.json; laporan baru tetap melalui UI nyata. |
| AUTH14-OPEN | Enam password salah ke endpoint Auth langsung semuanya400 invalid_credentials; target5gagal/15menit belum berlaku di jalur tersebut. | Limit aplikasi lulus; konfigurasi Dashboard/Management provider belum tersedia. Tetap gap NFR03/F14-03; tidak menganggap service key sebagai access token Management, tidak membeli paket atau mengubah PRD. |
| OPS14-OPEN | Retensi/kontak/jam layanan belum ditetapkan pengguna. | Pengguna mengarahkan mempertahankan data. Inventaris count-only dengan audit tersedia; penghapusan tidak diaktifkan. F14-09/kebijakan final tetap terbuka. |
| TOOL14-OPEN | Runtime audit0, tooling9(2moderate/7high); peer lint dan React18 deprecation masih ada. | Review jangkauan ada di DEPENDENCY-REVIEW.md. Recharts tak dipakai dihapus. Tidak memaksa override mayor/downgrade ESLint9 yang EOL. |

AUTH14-01: peninjauan akhir memindahkan penyelesaian slot login setelah pemeriksaan profil agar penolakan akun nonaktif juga dihitung gagal. Retest mencakup satu sandi benar akun nonaktif, empat sandi salah, lalu penolakan percobaan keenam dari identitas lain pada IP sama. Suite autentikasi dan kontrol baru diulang pada build perbaikan; alur tiket tidak diubah.

DATA14-02: Git autocrlf dapat mengubah byte file SQL pada checkout berikutnya dan menggagalkan checksum. .gitattributes mengunci format sesuai19file saat ini (termasuk tiga CRLF historis), tanpa mengubah SQL/ledger lama. Verifikasi atribut dan migrasi idempoten lulus, applied=[].
