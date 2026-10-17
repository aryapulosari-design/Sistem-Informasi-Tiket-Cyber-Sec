# UIN-CSIRT Ticketing System

Sistem Tiket Insiden Keamanan Siber Kampus (UIN Malang)

## Status: BERJALAN ✅

Aplikasi sudah berjalan di **http://localhost:3000** dan bisa langsung didemokan
menggunakan tombol **Demo Login** di halaman login (mode demo dengan data contoh —
tidak memerlukan konfigurasi Supabase untuk mencoba seluruh fitur).

## Cara Menjalankan

Double-click file **`start.bat`** di folder ini, atau lewat terminal:

```bash
cd C:\Users\Arya\uin-csirt-ticketing
npm install      # sekali saja
npm run dev
```

Lalu buka **http://localhost:3000** di browser.

### Login Demo (Mode Presentasi)

| Tombol | Peran | Masuk ke |
|--------|-------|----------|
| Masuk sebagai Pelapor | pelapor | /lapor/dashboard |
| Masuk sebagai Tim IT | tim_it | /it/dashboard |
| Masuk sebagai Admin | admin | /admin/dashboard |

## Mode Operasi

Aplikasi memiliki dua mode otomatis:

1. **Demo Mode (aktif saat ini)** — berjalan tanpa konfigurasi `.env.local`.
   Semua data (tiket, riwayat, notifikasi) berasal dari data contoh yang
   tersimpan di memori server (`src/lib/demo/store.ts`). Cocok untuk presentasi
   dan pengujian tanpa backend.
2. **Supabase Mode** — aktif otomatis begitu `NEXT_PUBLIC_SUPABASE_URL` dan
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` diisi di `.env.local`. Seluruh aplikasi
   langsung memakai backend Supabase asli (database, auth, storage).

## 📋 Overview

Sistem pelaporan & penanganan insiden siber untuk sivitas akademika UIN Malang.

## 🚀 Tech Stack

| Kategori | Teknologi |
|----------|-----------|
| **Frontend** | Next.js 14 (App Router), Tailwind CSS, Lucide Icons |
| **Backend & DB** | Supabase (PostgreSQL, Auth, Storage) / Demo Mode |

## 📂 Project Structure

```
uin-csirt-ticketing/
├── src/app/                    # Next.js App Router pages
│   ├── (auth)/login/           # Halaman login + tombol demo
│   └── (dashboard)/            # Halaman dashboard per peran
│       ├── lapor/              # Pelapor: dashboard, buat laporan, detail tiket
│       ├── it/                 # Tim IT: dashboard, detail + triage tiket
│       └── admin/              # Admin: dashboard, statistik, audit log
├── src/components/             # Komponen UI (Card, Badge, Button, Navbar, Sidebar)
├── src/lib/
│   ├── supabase/               # Supabase client & storage helper
│   ├── demo/                   # Data contoh untuk Demo Mode
│   ├── db/                     # Query database (mendukung 2 mode)
│   ├── design-system.ts        # Konstanta warna, kategori, urgensi, status
│   └── utils.ts                # Utility functions
├── src/types/                  # TypeScript types
├── supabase-migrations/        # SQL schema untuk setup Supabase
├── start.bat                   # Launcher dev server (double-click)
├── .env.local.example          # Contoh konfigurasi Supabase
├── README.md
└── TODO.md
```

## 🎯 Features

### Pelapor
- ✅ Login demo satu klik
- ✅ Dashboard pribadi dengan ringkasan status (total, diproses, selesai)
- ✅ Progress stepper visual per tiket (Diterima → Diproses → Selesai)
- ✅ Form laporan insiden baru + upload lampiran screenshot
- ✅ Halaman detail tiket: deskripsi, bukti, riwayat penanganan
- ✅ Tambah keterangan/informasi susulan
- ✅ Notifikasi (badge jumlah belum dibaca)

### Tim IT
- ✅ Dashboard dengan kartu metrik (total, menunggu triage, diproses, kritis)
- ✅ Tabel tiket dengan filter status & pencarian
- ✅ Halaman triage: set urgensi, tugaskan petugas, update status, catatan tindakan
- ✅ Riwayat penanganan lengkap dengan perubahan status

### Admin
- ✅ Monitoring seluruh tiket kampus
- ✅ Kartu statistik + daftar tiket belum ditangani
- ✅ Halaman statistik & audit log

## 🗄️ Setup Supabase (Opsional — untuk backend asli)

1. Buat project di https://supabase.com
2. Jalankan SQL dari `supabase-migrations/schema.sql` di SQL Editor
3. Buat Storage Bucket bernama `evidence` (public)
4. Copy `.env.local.example` → `.env.local`, isi URL & anon key
5. Restart dev server — aplikasi otomatis beralih ke mode Supabase

## 👥 Team

- **Project Manager & Backend**: Arya Kharisudin Irfani (240605110227)
- **System Analyst & Backend**: Rahmat Rafi Indrayni (240605110157)
- **UI/UX Designer**: Najwarizqa Aryandri (24060511060)
- **Frontend & QA Testing**: Aldza Salwatul Aisy (240605110228)

## 📅 Timeline

**Duration**: 10 Minggu (Periode Akademik 2026)

---

**UIN-CSIRT Ticketing System v1.0.0**
