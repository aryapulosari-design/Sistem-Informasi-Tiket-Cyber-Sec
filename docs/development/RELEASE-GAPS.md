# Selisih kesiapan rilis

Target A tidak sama dengan kelulusan seluruh P0 PRD. Saat baseline, semua fitur backend inti masih perlu implementasi/verifikasi.

Sebelum pengguna nyata: AT01–AT19, pembatasan penyalahgunaan persisten, backup database dan objek serta restore, HTTPS/domain/callback deployment, pemantauan error, kebijakan retensi, operator/jam layanan/eskalasi, uji beban 50 pengguna, aksesibilitas, pilot 10 peserta/20 tiket, dan persetujuan stakeholder.

Email undangan/reset termasuk target A; email pembaruan tiket, grafik, ekspor, realtime/WebSocket, MFA lanjutan, SSO, SIEM dan AI ditunda.

Bukti IBM, refleksi pribadi dan penerimaan manusia tidak dibuat oleh AI. Board eksternal belum ditemukan/diubah. Tidak ada deployment publik yang diklaim selesai.

Saat Fase 03 sebagian, SMTP (535) dan admin awal manusia masih menghambat penerimaan akun. Public signup sudah dinonaktifkan dan uji penolakannya lulus setelah perbaikan pengguna. Sebelas unit, sembilan skenario akun serta empat smoke produksi bukan kelulusan E2E tiket. Audit tooling/peer lint dan deprecation React 18 tetap dicatat pada Fase 01. Batas login provider belum diaudit secara spesifik; rate limiting tiket/pesan serta pengujian penyalahgunaan produksi belum dikerjakan. Batas email 5/15 menit per recipient/IP perlu ditinjau untuk kampus dengan NAT bersama sebelum pilot.
