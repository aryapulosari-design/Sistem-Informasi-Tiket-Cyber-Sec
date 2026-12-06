<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Pemakaian skill otomatis

- Untuk setiap tugas yang mengubah kode, tes, skrip, migrasi, atau konfigurasi proyek, mulai dengan `using-superpowers`. Pilih skill yang relevan dari daftar yang tersedia, termasuk skill yang terpasang di `.agents/skills/`. Sebutkan pilihan secara singkat, lalu baca dan ikuti `SKILL.md` masing-masing sebelum perubahan pertama. Lakukan ini otomatis, termasuk untuk perubahan kecil, tanpa menunggu pengguna menyebutkan nama skill.
- Gunakan `ponytail` untuk perubahan kode. Gunakan `brainstorming` untuk fitur atau perubahan perilaku, `systematic-debugging` untuk bug atau tes yang gagal, `writing-plans` untuk pekerjaan bertahap yang memerlukan rencana, dan `test-driven-development` untuk implementasi fitur atau perbaikan bug.
- Untuk HTML, CSS, atau JavaScript di sisi klien, jalankan `modern-web-guidance` sebelum implementasi. Gunakan `ui-ux-pro-max` untuk pekerjaan desain atau antarmuka.
- Jika suatu skill tidak tersedia, lanjutkan dengan skill relevan yang tersedia. Jika cakupan tugas berubah, cek kembali apakah ada skill tambahan yang perlu dipakai. Gunakan `verification-before-completion` sebelum menyatakan pekerjaan selesai.
