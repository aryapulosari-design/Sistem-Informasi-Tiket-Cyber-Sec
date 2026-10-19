# Keputusan operasional yang diperlukan

19 Oktober 2026. Daftar persiapan untuk Fase 14/17–19, **belum merupakan persetujuan operasi/produksi**. Fase 15–17 ditunda oleh pengguna. Konfigurasi privat yang ada tidak ditimpa oleh dokumen ini.

| Hal | Kondisi / keputusan yang dibutuhkan |
| --- | --- |
| Identitas kampus | UIN Maulana Malik Ibrahim telah ditetapkan pengguna; nama aplikasi/kontak/jam aktual mengikuti konfigurasi admin dan perlu penerimaan pengelola |
| Zona waktu awal | Asia/Jakarta; perubahan konfigurasi tidak mengubah waktu UTC historis |
| Admin awal | Pemilik sudah mengonfirmasi aktivasi dan menetapkan sandi sendiri; ini tidak otomatis menetapkan operator harian |
| Pemilik layanan/operator | Belum ditetapkan: pihak penanggung jawab, petugas harian, pengganti dan kewenangan pemulihan |
| Kontak/jam/eskalasi | Verifikasi kontak yang benar-benar dapat dihubungi, jam pelayanan dan kanal cadangan saat aplikasi gagal |
| Retensi | Durasi, alasan pengecualian dan kewenangan anonimisasi/penghapusan belum diputuskan |
| Data historis saat ini | Dipertahankan; akun dinonaktifkan. Tidak ada penghapusan otomatis/permanen tiket yang diaktifkan tanpa kebijakan |
| Lokasi/akses backup | Belum diverifikasi; database dan objek harus dicadangkan dan aksesnya dibatasi |
| Sasaran pemulihan | Usulan PRD RPO 24 jam, RTO 4 jam; belum dibuktikan melalui restore |
| Kapasitas/biaya/hosting/domain | Keputusan pengguna; tidak ada pembelian atau deployment yang dilakukan oleh persiapan dokumen |
| Proxy/IP | Header IP dan batas kepercayaan harus mengikuti lingkungan tujuan; header dari client tidak boleh langsung dipercaya |
| Abuse limits | Target rencana: 5 login gagal/15 menit per akun/IP, 10 tiket/jam, 30 pesan/10 menit; status implementasi dibuktikan pada laporan Fase 14 |
| Batas Auth provider | Memerlukan pemeriksaan konfigurasi layanan; limit aplikasi tidak otomatis mengendalikan request Auth langsung |
| Jadwal operasi | Backup, cleanup pending, pemantauan error/kuota/notifikasi, pemulihan dan eskalasi perlu pemilik serta jadwal nyata |
| Pilot dan pembukaan layanan | Peserta, waktu, pengelola penerima dan keputusan pembukaan belum tersedia |

## Prosedur retensi sementara

1. Inventarisasi jumlah/umur/status tiket dan lampiran menggunakan akses operator terpercaya; keluaran laporan tidak memuat isi tiket atau secret.
2. Tampilkan kandidat sebagai dry-run, sertakan pengecualian tiket aktif, ketergantungan duplikat/pesan, objek dan backup.
3. Selama kebijakan belum ditetapkan, tidak mengeksekusi penghapusan/anonimisasi data historis. Cleanup reservasi pending gagal mengikuti prosedur teknis tersendiri pada DATABASE-OPERATIONS.md.
4. Setelah kebijakan disepakati, implementasikan operasi dengan scope tervalidasi, audit, backup, simulasi dan hasil yang dapat ditelusuri. Jangan memakai cascade penghapusan akun untuk menghapus riwayat.

Keputusan diisi berdasarkan hasil diskusi/konfigurasi nyata. Pengujian sintetis dan dokumen ini tidak menggantikan persetujuan pengelola.


Arahan pengguna 19 Oktober 2026: kebijakan retensi, kontak bantuan dan jam layanan belum ditetapkan; pertahankan data dahulu. Seluruh data historis tetap disimpan, inventaris hanya dry-run, tidak mengaktifkan penghapusan atau mengarang kontak/jadwal layanan. Penetapan kebijakan final tetap terbuka.
