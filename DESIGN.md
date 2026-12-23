# DESIGN.md — Sistem Pemesanan & Antrean UMKM Berbasis QR Code

> Dokumen UI/UX Design untuk proyek **Sistem Pemesanan & Antrean UMKM Berbasis QR Code**.
> Acuan visual: *Self-Ordering App UI — Hiddenfolk Coffee and Toast* (Artify Studio, 2026).
> Nama produk sementara: **"Pesan.in"** (placeholder, silakan diganti nama brand UMKM).

---

## 1. Ringkasan Proyek

### 1.1 Latar Belakang
UMKM (kafe, warung, toko roti, kedai kopi) sering menghadapi antrean panjang, kesalahan pencatatan pesanan, dan keterbatasan staf. Sistem ini memungkinkan pelanggan **scan QR di meja/kasir → pilih menu → bayar → pantau antrean** tanpa harus mengunduh aplikasi.

### 1.2 Tujuan Desain
| # | Tujuan | Indikator Sukses |
|---|--------|------------------|
| 1 | Pemesanan cepat tanpa instal aplikasi | Waktu dari scan QR → pesanan terkirim ≤ 90 detik |
| 2 | Mengurangi antrean fisik & salah catat | Kesalahan order < 2% |
| 3 | Transparansi status pesanan | Pelanggan tahu status real-time (Pending → Diproses → Siap) |
| 4 | Mudah dioperasikan staf non-teknis | Kasir/dapur bisa dilatih ≤ 15 menit |
| 5 | Menambah loyalitas pelanggan | Poin bonus & riwayat pesanan |

### 1.3 Analisis Gambar Acuan
Elemen yang diadopsi dari referensi Hiddenfolk:

| Aspek | Yang Diamati di Referensi | Penerapan di Proyek |
|-------|---------------------------|---------------------|
| **Gaya visual** | Bersih, dominan putih/abu muda, banyak ruang kosong, kartu dengan sudut sangat membulat | Pendekatan *minimal & clean* dengan kartu `radius 24px` |
| **Tipografi** | Logo sans-serif tebal geometris + aksen serif *italic* untuk tagline | Kombinasi **Sans display (heading)** + **Serif italic (aksen brand)** |
| **Layout menu** | Grid 4 kolom, foto produk di atas, nama tebal, deskripsi kecil, harga + tombol `+` | Product card grid responsif |
| **Kategori** | Chip horizontal (All Coffee, Coffee, Non Coffee, Food…) dengan chip aktif hitam | Category chips sticky di atas |
| **Panel pesanan** | Struk di sisi kanan + kartu *Invoice* melayang dengan badge status | Order summary panel (tablet) / bottom sheet (mobile) |
| **Status** | Badge oranye "Pending" | Sistem status berwarna |
| **Pembayaran** | Total besar, metode pembayaran (DANA), ikon QR | Payment selector e-wallet/QRIS |
| **Loyalitas** | "You'll earn 15 bonus point", avatar + poin 130 | Modul poin loyalitas |
| **Sapaan personal** | "Hi, Arul. Ready for the extraordinary?" | Greeting personal bertone brand |
| **Navigasi** | Rail ikon vertikal di kanan (notifikasi, profil, dompet, home) | Navigasi ikon pada tablet/kiosk |

---

## 2. Pengguna & Skenario

### 2.1 Persona

**1. Arul (24) — Pelanggan Kafe**
- Mahasiswa/pekerja muda, terbiasa e-wallet
- Kebutuhan: pesan cepat dari meja, tidak mau antre, tahu kapan pesanan siap
- Frustrasi: menunggu kasir, aplikasi harus diunduh

**2. Bu Sari (45) — Pemilik Warung/UMKM**
- Kebutuhan: laporan sederhana, kelola menu & stok mudah, bayar sistem terjangkau
- Frustrasi: catatan manual, antrean menumpuk saat jam sibuk

**3. Dimas (22) — Kasir/Pramusaji**
- Kebutuhan: lihat pesanan masuk, konfirmasi pembayaran tunai, cetak struk
- Frustrasi: harus input ulang pesanan

**4. Rina (28) — Barista/Dapur**
- Kebutuhan: daftar pesanan terurut, tandai selesai dengan satu tap
- Frustrasi: nota kertas hilang atau tidak terbaca

### 2.2 Peran Sistem
| Peran | Perangkat | Akses |
|-------|-----------|-------|
| Pelanggan | Smartphone (web, tanpa instal) | Scan QR, menu, keranjang, bayar, status antrean |
| Pelanggan (kiosk) | Tablet landscape di tempat | Layout 2 panel seperti referensi |
| Kasir | Tablet / laptop | Pesanan masuk, konfirmasi bayar tunai, struk |
| Dapur/Barista | Tablet / monitor (KDS) | Antrean pesanan, ubah status |
| Pemilik/Admin | Laptop / HP | Menu, stok, meja & QR, laporan, promo |

---

## 3. User Flow

### 3.1 Flow Pelanggan (Utama)

```
Scan QR di meja
   ↓
Landing (nama toko + nomor meja otomatis terisi)
   ↓
Jelajah menu (kategori / pencarian / favorit)
   ↓
Detail item (varian, level gula/es, topping, catatan)
   ↓
Tambah ke keranjang
   ↓
Review pesanan (ubah qty, catatan, kode promo)
   ↓
Pilih pembayaran ── QRIS / E-Wallet / Bayar di Kasir
   ↓
Konfirmasi → Nomor antrean diterbitkan (#46)
   ↓
Halaman status real-time: Pending → Diproses → Siap → Selesai
   ↓
Notifikasi "Pesanan siap" → Ambil / diantar ke meja
   ↓
Selesai → Poin bonus + rating (opsional)
```

### 3.2 Flow Kasir
```
Pesanan masuk (notifikasi + bunyi) → Verifikasi pembayaran
→ (Tunai: tandai lunas) → Teruskan ke dapur → Cetak/kirim struk
```

### 3.3 Flow Dapur
```
Lihat antrean (FIFO + prioritas) → Mulai proses → Tandai "Siap"
→ Sistem mengirim notifikasi ke pelanggan
```

### 3.4 Flow Admin
```
Login → Kelola menu & stok → Buat meja & cetak QR
→ Atur promo/poin → Lihat laporan penjualan
```

---

## 4. Arsitektur Informasi

```
Aplikasi Pelanggan (Web)
├── Beranda / Menu
│   ├── Sapaan & info meja
│   ├── Pencarian & favorit
│   ├── Chip kategori
│   └── Grid produk
├── Detail Produk (bottom sheet)
├── Keranjang / Pesanan
├── Pembayaran
├── Status & Antrean
├── Riwayat Pesanan
└── Profil & Poin

Dashboard Staf
├── Kasir: Pesanan Masuk · Pembayaran · Struk
├── Dapur (KDS): Antrean · Sedang Diproses · Siap
└── Admin: Menu · Stok · Meja & QR · Promo · Laporan · Pengaturan
```

---

## 5. Desain Sistem Visual

### 5.1 Warna

Palet netral monokrom (seperti referensi) dengan warna aksen fungsional.

| Token | Hex | Penggunaan |
|-------|-----|------------|
| `--color-bg` | `#F4F4F5` | Latar halaman |
| `--color-surface` | `#FFFFFF` | Kartu, panel |
| `--color-surface-alt` | `#EDEDEE` | Chip non-aktif, area gambar produk |
| `--color-ink` | `#0A0A0A` | Teks utama, chip aktif, tombol primer |
| `--color-ink-muted` | `#6B6B70` | Deskripsi, label sekunder |
| `--color-border` | `#E4E4E7` | Garis pemisah |
| `--color-accent` | `#F59E0B` | Badge *Pending*, highlight poin |
| `--color-info` | `#118EEA` | Tombol e-wallet / aksi informatif |
| `--color-success` | `#16A34A` | Status *Siap*, pembayaran berhasil |
| `--color-danger` | `#EF4444` | Favorit (hati), notifikasi, error |
| `--color-processing` | `#3B82F6` | Status *Diproses* |

**Warna status pesanan**

| Status | Warna | Label |
|--------|-------|-------|
| Menunggu pembayaran | Abu `#6B6B70` | Belum Dibayar |
| Pending | Oranye `#F59E0B` | Pending |
| Diproses | Biru `#3B82F6` | Diproses |
| Siap | Hijau `#16A34A` | Siap Diambil |
| Selesai | Hitam `#0A0A0A` | Selesai |
| Dibatalkan | Merah `#EF4444` | Dibatalkan |

> Rasio kontras teks utama terhadap latar minimal **4.5:1** (WCAG AA).

### 5.2 Tipografi

| Peran | Font (disarankan) | Fallback | Catatan |
|-------|-------------------|----------|---------|
| Display / Logo | **Bricolage Grotesque** / **Syne** ExtraBold | `system-ui` | Mirip logo tebal Hiddenfolk |
| UI & Body | **Plus Jakarta Sans** / **Inter** | `sans-serif` | Terbaca baik di layar kecil |
| Aksen brand | **Instrument Serif** *Italic* / **Playfair Display Italic** | `serif` | Untuk "Menu", tagline, sapaan |
| Angka & harga | Plus Jakarta Sans (tabular nums) | — | `font-variant-numeric: tabular-nums` |

**Skala tipografi (mobile → tablet)**

| Token | Ukuran | Weight | Pemakaian |
|-------|--------|--------|-----------|
| `display` | 32 → 44px | 800 | Logo/nama toko |
| `h1` | 24 → 32px | 700 | Judul halaman ("Semua Kopi") |
| `h2` | 18 → 22px | 700 | Judul seksi |
| `body` | 14 → 16px | 400–500 | Teks umum |
| `caption` | 11 → 12px | 400 | Deskripsi produk |
| `price` | 14 → 16px | 600 | Harga item |
| `total` | 28 → 40px | 800 | Total pembayaran |

### 5.3 Spasi, Radius, Elevasi

```css
:root {
  /* spacing (skala 4px) */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-5: 24px; --space-6: 32px; --space-8: 48px;

  /* radius */
  --radius-sm: 8px;
  --radius-md: 16px;
  --radius-lg: 24px;     /* kartu & panel */
  --radius-pill: 999px;  /* chip, badge, tombol */

  /* shadow — halus, melayang seperti kartu Invoice di referensi */
  --shadow-card: 0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.06);
  --shadow-float: 0 12px 40px rgba(0,0,0,.12);
}
```

### 5.4 Ikon & Ilustrasi
- Set ikon: **Lucide** / **Phosphor** (stroke 1.75px, rounded).
- Foto produk: latar netral/transparan, sudut pandang seragam, ditempatkan di atas alas bulat abu muda.
- Empty state: ilustrasi garis sederhana, monokrom.

### 5.5 Motion
| Interaksi | Durasi | Easing |
|-----------|--------|--------|
| Tombol `+` ditekan (scale 0.95) | 120ms | ease-out |
| Item masuk keranjang (terbang ke ikon keranjang) | 350ms | cubic-bezier(.2,.8,.2,1) |
| Bottom sheet naik | 280ms | ease-out |
| Perubahan status (badge morph) | 200ms | ease-in-out |
| Skeleton loading | shimmer 1.2s loop | linear |

Hormati `prefers-reduced-motion`.

---

## 6. Komponen UI

### 6.1 Daftar Komponen

| Komponen | Deskripsi | Varian / State |
|----------|-----------|----------------|
| **Category Chip** | Pil horizontal, scrollable | default, aktif (hitam, teks putih), hover |
| **Product Card** | Foto, nama (bold), deskripsi 2 baris, harga, tombol `+` | default, habis (grayscale + label), favorit (hati merah) |
| **Quantity Stepper** | `−  1  +` pill | min 0 → hapus, max stok |
| **Status Badge** | Pil berwarna + ikon jam | Pending, Diproses, Siap, Selesai, Batal |
| **Order Receipt** | Struk gaya kertas: logo, tanggal, kasir, daftar item, total | live-update |
| **Invoice Card** | Kartu melayang: nomor antrean, tanggal, thumbnail item, total, metode bayar | pending, paid, expired |
| **Payment Method Button** | Logo e-wallet / QRIS / Tunai | terpilih, nonaktif |
| **Bonus Banner** | "Kamu akan dapat 15 poin bonus" | — |
| **Side Rail (tablet)** | Ikon vertikal: notifikasi (dengan titik merah), profil + poin, dompet, home | aktif/nonaktif |
| **Bottom Sheet** | Detail produk & keranjang (mobile) | collapsed, expanded |
| **Toast** | Notifikasi singkat | success, error, info |
| **Queue Ticker** | "Sedang dilayani: #43 · Antrean Anda: #46" | — |

### 6.2 Anatomi Product Card

```
┌──────────────────────┐
│ ♥                    │  ← tombol favorit (kanan atas)
│      [ FOTO ]        │  ← aspect 1:1, alas bulat abu
│                      │
│ Nama Produk (bold)   │  ← 14px / 700, maks 2 baris
│ Deskripsi singkat    │  ← 11px / muted, maks 2 baris
│ [ Rp 28.000 ] [ + ]  │  ← chip harga + tombol tambah (min 44×44px)
└──────────────────────┘
```

### 6.3 Aturan Tombol
- **Primer**: latar `ink`, teks putih, pill, tinggi 48px.
- **Sekunder**: latar putih, border `border`, teks `ink`.
- **Aksi bayar e-wallet**: warna brand penyedia (mis. biru).
- Area sentuh minimal **44 × 44px**.

---

## 7. Spesifikasi Layar

### 7.1 Layar Pelanggan — Mobile (320–480px)

**A. Landing / Scan QR**
- Logo + nama toko (display font + aksen serif italic)
- Chip info: **Meja 07** (otomatis dari QR)
- Sapaan: *"Hai! Siap pesan sesuatu yang istimewa?"*
- CTA: **Mulai Pesan** · Link kecil: *Masuk untuk kumpulkan poin*

**B. Menu**
```
┌────────────────────────────┐
│ NAMATOKO  Menu     [🔍][♥] │
│ Hai, Arul. Siap memesan?   │
│ [Semua][Kopi][Non-Kopi]... │ ← chip sticky
│ Semua Kopi                 │
│ ┌────────┐ ┌────────┐      │
│ │ card   │ │ card   │      │ ← grid 2 kolom
│ └────────┘ └────────┘      │
│ ┌────────┐ ┌────────┐      │
│ └────────┘ └────────┘      │
│ ┌────────────────────────┐ │
│ │ 3 item · Rp 81.000  ›  │ │ ← floating cart bar
│ └────────────────────────┘ │
└────────────────────────────┘
```

**C. Detail Produk (bottom sheet)**
- Foto besar, nama, deskripsi, harga
- Opsi: ukuran, es/panas, gula, topping (radio/checkbox)
- Catatan teks bebas
- Stepper qty + tombol **Tambah • Rp xx.xxx**

**D. Keranjang / Review**
- Daftar item (thumbnail, varian, qty stepper, hapus swipe)
- Input kode promo
- Ringkasan: Subtotal, Pajak/Layanan, Diskon, **Total**
- Banner poin: *"Kamu akan dapat 15 poin bonus"*
- CTA: **Lanjut ke Pembayaran**

**E. Pembayaran**
- Total besar (`total` style)
- Pilihan: **QRIS**, **E-Wallet** (DANA, GoPay, OVO, ShopeePay), **Bayar di Kasir**
- Tampilan QRIS: kode QR, timer kedaluwarsa (mis. 10:00), tombol *Saya sudah bayar*
- Status pembayaran otomatis via webhook

**F. Status Pesanan & Antrean**
```
 Invoice  #46                 [● Pending]
 Sabtu, 07 Nov 2026 · 21.09 WIB · Meja 07

 Antrean Anda:  #46      Sedang dilayani: #43
 Estimasi: ± 8 menit

 ○─────○─────○─────○
 Dibayar  Diproses  Siap  Selesai

 Item (3): [🧋] [☕] [🍞]
 Total  Rp 81.000        Metode  DANA
 ★ Kamu mendapat 15 poin bonus
 [ Lihat Struk ]  [ Hubungi Kasir ]
```
- Stepper progres 4 langkah, update real-time (WebSocket / polling 5 dtk).
- Notifikasi browser/WhatsApp opsional saat status = *Siap*.

**G. Riwayat & Profil**
- Daftar pesanan lalu + tombol **Pesan Lagi**
- Saldo & riwayat poin, tukar reward

### 7.2 Layar Pelanggan — Tablet / Kiosk (landscape ≥ 1024px)

Mengikuti layout referensi secara langsung:

```
┌──────────────────────────────────────────────┬───────────────┬───┐
│ NAMATOKO Menu                                │  STRUK        │ ⏱ │
│ Hai, Arul. Siap memesan?                     │  ───────      │ ⚙ │
│ ┌──────────────────────────────────────────┐ │  Pembayaran   │   │
│ │ [🔍][♥] [Semua][Kopi][Non-Kopi][Susu]... │ │  ORDER        │ 🔔│
│ │ Semua Kopi                               │ │  item ... qty │ 👤│
│ │ [card][card][card][card]                 │ │  item ... qty │130│
│ │ [card][card][card][card]                 │ │  Total        │ 👛│
│ └──────────────────────────────────────────┘ │ ┌───────────┐ │ 🏠│
│                                              │ │ Invoice   │ │   │
│                                              │ │ Total/Bayar│ │   │
│                                              │ └───────────┘ │   │
└──────────────────────────────────────────────┴───────────────┴───┘
```
- **Panel kiri (± 62%)**: menu & grid 4 kolom.
- **Panel tengah/kanan (± 30%)**: struk berjalan + kartu *Invoice* melayang di bawah.
- **Rail kanan (± 8%)**: waktu, koneksi, pengaturan, notifikasi, profil + poin, dompet, home.
- Mode kiosk: layar penuh, auto-reset setelah 60 detik tanpa aktivitas.

### 7.3 Dashboard Kasir (Tablet/Laptop)
- Kolom: **Baru · Menunggu Bayar · Dibayar · Selesai**
- Kartu pesanan: nomor antrean, meja, item, total, waktu tunggu, badge status
- Aksi: **Terima Tunai**, **Teruskan ke Dapur**, **Cetak Struk**, **Batalkan**
- Bunyi + indikator untuk pesanan baru

### 7.4 Kitchen Display System (KDS)
- Kartu besar, teks 20px+, kontras tinggi
- Urutan FIFO; warna peringatan bila > 10 menit (kuning) dan > 15 menit (merah)
- Aksi satu tap: **Mulai** → **Siap**
- Menampilkan catatan khusus (alergi, tanpa gula) dengan ikon peringatan

### 7.5 Dashboard Admin
| Modul | Fitur UI |
|-------|----------|
| Menu | Tabel + form (foto, harga, kategori, varian, status aktif/habis) |
| Stok | Toggle tersedia/habis cepat |
| Meja & QR | Buat meja, **generate & unduh QR** (PNG/PDF siap cetak), pratinjau |
| Promo & Poin | Atur diskon, aturan poin (mis. Rp 5.000 = 1 poin) |
| Laporan | Kartu ringkas (omzet, jumlah pesanan, menu terlaris), grafik harian/mingguan, ekspor CSV |
| Pengaturan | Profil toko, jam buka, pajak, metode pembayaran, printer |

---

## 8. Sistem Antrean

| Aspek | Aturan |
|-------|--------|
| Penomoran | Berurutan harian, reset 00:00 (mis. `#1`–`#999`) |
| Penerbitan | Setelah pembayaran sukses / dikonfirmasi kasir |
| Estimasi waktu | Rata-rata waktu proses × jumlah antrean di depan |
| Prioritas | FIFO; admin dapat menandai prioritas |
| Layar antrean publik | Monitor TV: "Sedang disiapkan" & "Siap diambil" (opsional) |
| Pembatalan | Bisa selama status *Pending*; setelah diproses hanya via kasir |
| Kedaluwarsa | Pesanan belum dibayar otomatis batal setelah 10–15 menit |

---

## 9. Microcopy (Bahasa Indonesia)

| Konteks | Teks |
|---------|------|
| Sapaan | "Hai, Arul. Siap untuk sesuatu yang istimewa?" |
| CTA tambah | "Tambah" / "+" |
| Keranjang kosong | "Keranjangmu masih kosong. Yuk pilih menu favoritmu!" |
| Pending | "Pesanan diterima, menunggu konfirmasi" |
| Diproses | "Pesananmu sedang disiapkan ☕" |
| Siap | "Pesananmu sudah siap! Tunjukkan nomor #46" |
| Poin | "Kamu akan dapat 15 poin bonus" |
| Stok habis | "Habis untuk hari ini" |
| Pembayaran gagal | "Pembayaran belum berhasil. Coba lagi atau bayar di kasir." |
| Koneksi putus | "Koneksi terputus. Kami mencoba menyambungkan kembali…" |

Format harga: **Rp 28.000** (pemisah titik, tanpa desimal).
Format tanggal: **Sabtu, 07 Nov 2026 · 21.09 WIB**.

---

## 10. State & Penanganan Error

| Situasi | Penanganan UI |
|---------|---------------|
| Loading menu | Skeleton card (shimmer) |
| Tanpa internet | Banner atas + keranjang tersimpan lokal |
| Item habis saat checkout | Dialog: hapus item / ganti pilihan |
| QR tidak valid / meja tidak ditemukan | Halaman error + tombol "Pilih meja manual" |
| Toko tutup | Halaman info jam buka, pemesanan dinonaktifkan |
| Pembayaran timeout | Kartu *Expired* + tombol "Buat ulang pembayaran" |
| Dua kali klik bayar | Tombol disabled + spinner (idempotent) |

---

## 11. Responsif & Breakpoint

| Breakpoint | Lebar | Layout |
|------------|-------|--------|
| `xs` | < 480px | 1–2 kolom produk, bottom sheet, cart bar |
| `sm` | 480–767px | 2–3 kolom |
| `md` | 768–1023px | 3 kolom + panel keranjang geser |
| `lg` | ≥ 1024px (landscape) | **Layout 2 panel + rail** seperti referensi, grid 4 kolom |
| Staf | ≥ 768px | Dashboard multi-kolom |

---

## 12. Aksesibilitas

- Kontras teks ≥ 4.5:1; elemen UI ≥ 3:1.
- Status tidak hanya dibedakan warna — selalu disertai **ikon + label teks**.
- Semua gambar produk punya `alt` ("Hidden Aren Latte, es kopi susu aren").
- Fokus keyboard terlihat jelas; urutan tab logis.
- Target sentuh ≥ 44px; jarak antar target ≥ 8px.
- Ukuran teks mengikuti pengaturan sistem (hingga 200%).
- Dukungan screen reader: `aria-live="polite"` untuk update status antrean.
- Opsi mode gelap (fase lanjutan) dengan token warna terbalik.

---

## 13. Performa & Teknis (Catatan untuk Developer)

- **Tanpa instal**: Progressive Web App (PWA), muat awal < 3 detik di 4G.
- Gambar: WebP/AVIF, `srcset`, *lazy-loading*, ukuran thumbnail ≤ 40 KB.
- Real-time status: WebSocket / Server-Sent Events (cadangan: polling).
- QR berisi URL: `https://domain.id/{slug-toko}?meja={id}&token={signed}`.
- Keamanan: token QR bertanda tangan, rate limiting, validasi harga di server (jangan percaya harga dari klien).
- Pembayaran: integrasi payment gateway (QRIS/e-wallet) dengan *webhook* konfirmasi.
- Offline ringan: simpan keranjang di penyimpanan lokal.
- Sarankan stack: Next.js/React + Tailwind (token di atas), backend Node/Laravel, PostgreSQL, Redis (antrean), WebSocket.

### Contoh Token Tailwind
```js
// tailwind.config.js (cuplikan)
theme: {
  extend: {
    colors: {
      bg: '#F4F4F5', surface: '#FFFFFF', ink: '#0A0A0A',
      muted: '#6B6B70', accent: '#F59E0B', info: '#118EEA',
      success: '#16A34A', danger: '#EF4444', processing: '#3B82F6',
    },
    borderRadius: { lg: '24px', md: '16px', pill: '999px' },
    boxShadow: {
      card: '0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.06)',
      float: '0 12px 40px rgba(0,0,0,.12)',
    },
    fontFamily: {
      display: ['Bricolage Grotesque', 'system-ui', 'sans-serif'],
      sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      accent: ['Instrument Serif', 'serif'],
    },
  },
}
```

---

## 14. Model Data Ringkas (Pendukung UI)

| Entitas | Atribut Utama |
|---------|---------------|
| `Toko` | id, nama, logo, jam_buka, pajak, metode_bayar |
| `Meja` | id, toko_id, nomor, qr_token |
| `Kategori` | id, nama, urutan |
| `Menu` | id, kategori_id, nama, deskripsi, harga, foto, stok_aktif |
| `Varian/Opsi` | id, menu_id, nama, tambahan_harga |
| `Pesanan` | id, nomor_antrean, meja_id, status, total, metode_bayar, waktu |
| `ItemPesanan` | pesanan_id, menu_id, qty, opsi, catatan |
| `Pelanggan` | id, nama, kontak, poin |
| `Pembayaran` | id, pesanan_id, provider, status, referensi |

---

## 15. Rencana Pengembangan Desain

| Fase | Deliverable | Estimasi |
|------|-------------|----------|
| 1. Riset | Wawancara 5–8 pemilik UMKM & pelanggan, benchmark | 1 minggu |
| 2. Wireframe | Low-fi semua flow (pelanggan, kasir, dapur, admin) | 1 minggu |
| 3. UI Kit | Token, komponen, library Figma | 1 minggu |
| 4. Hi-fi & Prototype | Layar mobile + tablet + dashboard, prototype interaktif | 2 minggu |
| 5. Usability Test | 5 pengguna per peran, perbaikan | 1 minggu |
| 6. Handoff | Spesifikasi, aset, dokumentasi komponen | 1 minggu |

### Metrik Evaluasi
- **Task success rate** pesan hingga bayar ≥ 90%
- **SUS score** ≥ 75
- Waktu rata-rata memesan ≤ 90 detik
- Rasio pesanan salah < 2%
- Rating kepuasan pelanggan ≥ 4,5/5

---

## 16. Checklist Handoff

- [ ] Library komponen Figma (variants & auto-layout)
- [ ] Design tokens (JSON / CSS variables)
- [ ] Prototype alur utama (pelanggan, kasir, dapur)
- [ ] Aset ikon & ilustrasi (SVG)
- [ ] Template QR meja siap cetak (A6 / tent card)
- [ ] Dokumentasi state & error
- [ ] Panduan aksesibilitas & QA

---

*Dokumen ini adalah titik awal. Sesuaikan nama brand, palet, dan font dengan identitas UMKM yang dilayani.*
