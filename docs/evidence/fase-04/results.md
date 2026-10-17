# Bukti Fase 04

17 Oktober 2026, Supabase development nyata dan akun sintetis.

| Pemeriksaan | Hasil |
| --- | --- |
| Create UI, kondisi awal, UTC, event | 1 passed pada create.spec.ts |
| Pagination lintas halaman dan total | Lulus, count exact sesuai database |
| Pelapor lain membaca tiket | HTTP 404, judul tidak masuk HTML |
| Restart proses dan sesi baru | persistence.spec.ts 1 passed |
| Kontrak database termasuk rollback/konkurensi | 10 kelompok passed |
| Lint/typecheck/unit/build | Exit 0; 13 unit passed |

Screenshot persistent-ticket.png diambil setelah restart, data sintetis; bukan bukti backend tunggal.
