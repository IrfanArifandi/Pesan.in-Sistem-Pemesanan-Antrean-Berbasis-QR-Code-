<div align="center">
  <img src="public/images/pesanin-logo.png" alt="Pesan.in — Sistem Pemesanan & Antrean Berbasis QR" width="260" />

  <h1>Pesan.in — Sistem Pemesanan &amp; Antrean UMKM Berbasis QR Code</h1>

  <p>
    Aplikasi web pemesanan mandiri berbasis QR Code, antrean real-time, kasir, layar dapur (KDS),
    dan dashboard admin multi-usaha dalam satu antarmuka responsif tanpa instalasi.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19.1-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-6.3-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/QR_Code-Generator-0A0A0A?style=flat-square" alt="QR Code" />
    <img src="https://img.shields.io/badge/Sync-BroadcastChannel-16A34A?style=flat-square" alt="BroadcastChannel" />
  </p>

  <p>
    <a href="https://pesanin-app.vercel.app/">
      <img src="https://img.shields.io/badge/Live_Demo-pesanin--app.vercel.app-0A0A0A?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo di Vercel" />
    </a>
  </p>
</div>

---

## Live Demo

Coba langsung aplikasi yang sudah di-deploy: **[https://pesanin-app.vercel.app/](https://pesanin-app.vercel.app/)**

- Pemilih Jenis Usaha: [`/`](https://pesanin-app.vercel.app/)
- Menu Pelanggan Cafe (Meja 07): [`/?venue=cafe&meja=07`](https://pesanin-app.vercel.app/?venue=cafe&meja=07)
- Menu Pelanggan Coffee Shop: [`/?venue=coffee-shop&meja=02`](https://pesanin-app.vercel.app/?venue=coffee-shop&meja=02)
- Menu Pelanggan Restoran: [`/?venue=restoran&meja=04`](https://pesanin-app.vercel.app/?venue=restoran&meja=04)
- Portal Staf Cafe: [`/?venue=cafe&role=admin`](https://pesanin-app.vercel.app/?venue=cafe&role=admin)

---

## Tangkapan Layar Proyek

Seluruh tangkapan layar di bawah diambil langsung dari deployment produksi di [pesanin-app.vercel.app](https://pesanin-app.vercel.app/).

### 1. Halaman Utama — Pemilih Jenis Usaha (Multi-Venue)

![Halaman Pemilih Jenis Usaha Pesan.in](docs/screenshots/venue-selector.png)

### 2. Tampilan Pelanggan — Desktop & Mobile

| Desktop (2 Panel + Invoice Aktif) | Mobile (QR Table Order) |
| :---: | :---: |
| <img src="docs/screenshots/customer-cafe-desktop.png" alt="Menu Pelanggan Cafe Desktop" width="100%" /> | <img src="docs/screenshots/customer-cafe-mobile.png" alt="Menu Pelanggan Cafe Mobile" width="220" /> |

### 3. Variasi Mode Usaha — Coffee Shop & Restoran

| Coffee Shop — Kopi Senja | Restoran — Dapur Nusantara |
| :---: | :---: |
| ![Mode Coffee Shop Kopi Senja](docs/screenshots/venue-coffee-shop.png) | ![Mode Restoran Dapur Nusantara](docs/screenshots/venue-restoran.png) |

### 4. Operasional Staf — Kasir, Dapur (KDS) & Layar Antrean TV

| Portal Kasir (Verifikasi & Struk) | Layar Bar & Kitchen (KDS · FIFO & SLA) |
| :---: | :---: |
| ![Layar Kasir Pesan.in](docs/screenshots/staff-kasir.png) | ![Layar Bar & Kitchen KDS](docs/screenshots/staff-dapur-kds.png) |

| Layar Antrean TV (Ruang Tunggu) | Gerbang Login Portal Staf |
| :---: | :---: |
| ![Layar Antrean TV](docs/screenshots/staff-layar-antrean.png) | ![Halaman Login Staf](docs/screenshots/staff-login.png) |

### 5. Dashboard Admin & Generator QR Code Meja

| Manajemen Menu & Stok | Meja, Work Corner & QR Code Siap Unduh |
| :---: | :---: |
| ![Dashboard Admin Menu dan Stok](docs/screenshots/staff-admin.png) | ![Generator QR Code Meja](docs/screenshots/staff-qr-meja.png) |

---

## Tentang Proyek

**Pesan.in** membantu pelaku UMKM (coffee shop, restoran keluarga, dan cafe) mengurangi antrean panjang serta kesalahan pencatatan pesanan manual. Pelanggan cukup memindai QR Code di meja untuk menjelajah menu, mengatur varian, membayar, mengumpulkan poin loyalitas, dan memantau nomor antrean secara langsung — sementara **Kasir**, **Dapur/Barista (KDS)**, **Layar Antrean TV**, dan **Admin** tersinkronisasi secara instan antar tab browser.

> **Catatan:** Pada tahap ini seluruh data, pembayaran, dan autentikasi staf disimulasikan di sisi klien (*browser-only*) menggunakan `localStorage` dan `BroadcastChannel` sehingga dapat langsung dijalankan dan didemokan tanpa setup backend maupun database.

---

## Mode Multi-Usaha (Venue)

Satu aplikasi mendukung **3 jenis usaha** dengan tema warna, terminologi, katalog menu, meja, akun staf, dan tab admin khusus masing-masing:

| Mode Usaha | Brand Demo | Route | Isi Awal | Modul Admin Khusus |
| :--- | :--- | :--- | :--- | :--- |
| **Coffee Shop** | Kopi Senja — *Roastery & Espresso Bar* | `/coffee-shop` | 7 menu · 6 meja | Roasting & Biji Kopi, Meja & QR Counter |
| **Restoran** | Dapur Nusantara — *Restoran Keluarga & Dine-In* | `/restoran` | 6 menu · 7 meja | Denah Meja & Reservasi, Bahan Dapur |
| **Cafe** | Pesan.in Cafe — *All-Day Coffee & Toast* | `/cafe` | 8 menu · 8 meja | Meja & Work Corner, Event & Bundling |

---

## Fitur Utama

### Pelanggan (QR Table & Kiosk Mode)
- Pemesanan mandiri langsung lewat URL QR meja (`/{venue}?meja=07`) atau pemilihan meja manual.
- Kustomisasi varian produk dinamis (penyajian Es/Panas, ukuran, level gula, pilihan biji kopi, jenis susu, tingkat panggang, level pedas, dan topping tambahan) serta catatan khusus.
- Pembayaran interaktif: **QRIS** (dengan timer kedaluwarsa 10 menit dan referensi transaksi), **E-Wallet** (GoPay, DANA, OVO, ShopeePay), atau **Bayar di Kasir (Tunai)**.
- Pemantauan status pesanan real-time (*Belum Dibayar → Pending → Diproses → Siap Diambil → Selesai*), riwayat pesanan, favorit, voucher promo, dan poin loyalitas.
- Toggle **Kiosk Mode** dan desain responsif penuh (*mobile-first*, tablet drawer, hingga desktop 2 panel).

### Kasir
- Verifikasi pesanan masuk & pembayaran tunai di kasir.
- Cetak / pratinjau struk pesanan (`PrintableReceiptModal`).
- Badge notifikasi jumlah pesanan yang belum dibayar langsung di bilah navigasi.

### Dapur / Barista (KDS)
- Antrean pesanan berbasis FIFO dengan filter stasiun (untuk venue yang mendukung stasiun, misalnya Bar Minuman).
- Indikator SLA waktu tunggu otomatis (peringatan kuning & merah berdasarkan batas waktu tiap venue).
- Notifikasi suara (*Web Audio chime*) yang dapat diaktifkan/dinonaktifkan.
- Pembaruan status satu ketukan dari *Pending → Diproses → Siap Diambil*.

### Layar Antrean (TV Display)
- Tampilan layar penuh khusus monitor/TV ruang tunggu yang menampilkan daftar pesanan yang sedang diproses dan siap diambil secara real-time.

### Admin Dashboard
- Gerbang login staf berbasis peran (*Role-Based Access Control* untuk Kasir, Dapur/Barista, dan Admin).
- Manajemen katalog **Menu & Stok**, **Meja & QR Code** siap pratinjau per meja (`qrcode`), **Promo & Poin Loyalitas**, **Laporan Penjualan**, dan **Pengaturan Profil Toko**.
- Modul operasional spesifik per jenis usaha (Roasting & Biji Kopi, Denah Meja & Reservasi, Bahan Dapur, Event & Bundling).

---

## Alur & Sinkronisasi Real-Time

Setiap perubahan pesanan di satu tab langsung disiarkan ke tab lain pada *venue* yang sama menggunakan `BroadcastChannel` (`pesanin_realtime_v2_{venueId}`) dan disimpan persisten di `localStorage`.

```mermaid
flowchart LR
    A["Pelanggan (QR / Kiosk)"] -->|Buat Pesanan & Bayar| B[("StoreContext\nlocalStorage + BroadcastChannel")]
    B <--> C["Kasir\nVerifikasi & Struk"]
    B <--> D["Dapur / Barista (KDS)\nProses Pesanan FIFO"]
    B <--> E["Layar Antrean TV\nStatus Siap Diambil"]
    B <--> F["Admin Dashboard\nMenu, QR, Promo & Laporan"]
```

---

## Daftar Route & Navigasi

| URL | Halaman / Fungsi |
| :--- | :--- |
| `/` atau `/pilih` | Halaman pemilih jenis usaha (*Venue Selector*) |
| `/{venue}` | Menu pelanggan (contoh: `/cafe`, `/coffee-shop`, `/restoran`) |
| `/{venue}?meja=07` | Menu pelanggan langsung terikat ke nomor meja dari QR Code |
| `/{venue}/kasir` | Portal Kasir *(perlu login staf)* |
| `/{venue}/dapur` | Layar Dapur / Barista KDS *(perlu login staf)* |
| `/{venue}/antrean` | Layar Antrean TV *(perlu login staf)* |
| `/{venue}/admin` | Dashboard Admin *(perlu login staf)* |
| `/{venue}/staff` atau `/{venue}/login` | Halaman login Portal Staf |

---

## Akun Demo Portal Staf

Halaman login staf menyediakan tombol **isi otomatis** untuk memudahkan pengujian. Berikut kredensial demo untuk setiap mode usaha:

| Mode Usaha | Peran | Username | Password | Akses Tab |
| :--- | :--- | :--- | :--- | :--- |
| **Coffee Shop** | Owner / Head Roaster | `admin` | `admin123` | Kasir, Dapur, Antrean, Admin |
| **Coffee Shop** | Kasir Counter | `kasir` | `kasir123` | Kasir, Antrean |
| **Coffee Shop** | Head Barista | `barista` | `barista123` | Dapur, Antrean |
| **Restoran** | Manajer Restoran | `admin` | `admin123` | Kasir, Dapur, Antrean, Admin |
| **Restoran** | Kasir & Host | `kasir` | `kasir123` | Kasir, Antrean |
| **Restoran** | Head Chef | `dapur` | `dapur123` | Dapur, Antrean |
| **Cafe** | Pemilik Kafe | `admin` | `admin123` | Kasir, Dapur, Antrean, Admin |
| **Cafe** | Kasir | `kasir` | `kasir123` | Kasir, Antrean |
| **Cafe** | Barista & Kitchen | `dapur` | `dapur123` | Dapur, Antrean |

> **Penting:** Kredensial di atas hanya untuk keperluan simulasi/demo lokal. Jangan gunakan password statis di sisi klien untuk lingkungan produksi.

---

## Tech Stack

- **Framework:** [React 19](https://react.dev/) (`react`, `react-dom`)
- **Build Tool:** [Vite 6](https://vite.dev/) (`@vitejs/plugin-react`)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Icons:** [Lucide React](https://lucide.dev/)
- **QR Code:** [`qrcode`](https://www.npmjs.com/package/qrcode)
- **Typography:** Bricolage Grotesque, Plus Jakarta Sans, dan Instrument Serif (via `@fontsource`)
- **State & Realtime Sync:** React Context API + `localStorage` + `BroadcastChannel` + Web Audio API

---

## Memulai (Instalasi Lokal)

### Prasyarat
- **Node.js** versi 18+ (disarankan versi LTS)
- **npm**

### Langkah Menjalankan

```bash
# 1. Clone repository
git clone https://github.com/IrfanArifandi/Pesan.in-Sistem-Pemesanan-Antrean-Berbasis-QR-Code-.git

# 2. Masuk ke direktori proyek
cd Pesan.in-Sistem-Pemesanan-Antrean-Berbasis-QR-Code-

# 3. Install dependensi
npm install

# 4. Jalankan server development
npm run dev
```

Buka browser di alamat yang ditampilkan oleh Vite (default: `http://localhost:5173`).

> **Tips Mencoba Sinkronisasi Real-Time:** Buka `/cafe?meja=07` di satu tab dan `/cafe/kasir` atau `/cafe/dapur` di tab lain pada browser yang sama. Pesanan baru yang dikirim pelanggan akan langsung muncul di layar Kasir dan Dapur tanpa perlu refresh halaman.

### Script Tersedia

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Vite |
| `npm run build` | Membangun bundle produksi ke folder `dist/` |
| `npm run preview` | Menjalankan pratinjau hasil build produksi secara lokal |

---

## Struktur Direktori

```text
├── docs/
│   └── screenshots/                 # Tangkapan layar bukti proyek dari live demo
├── public/
│   └── images/                      # Logo brand & foto menu produk
├── src/
│   ├── components/
│   │   ├── admin/                   # AdminView (menu, meja/QR, promo, laporan, modul venue)
│   │   ├── auth/                    # StaffLoginView (gerbang login staf per venue)
│   │   ├── cashier/                 # CashierView (verifikasi pesanan & pembayaran)
│   │   ├── common/                  # RoleSwitcherBar, StatusBadge, QRCodeCanvas, PrintableReceiptModal
│   │   ├── customer/                # CustomerView, keranjang, detail produk, pembayaran, status, riwayat/poin
│   │   ├── kitchen/                 # KitchenView (KDS antrean dapur/barista & SLA timer)
│   │   ├── queue/                   # QueueDisplayView (layar antrean TV)
│   │   └── selector/                # VenueSelectorView (pemilih jenis usaha)
│   ├── context/
│   │   └── StoreContext.jsx         # State global, persistensi localStorage & sync BroadcastChannel
│   ├── data/
│   │   ├── venues.js                # Konfigurasi 3 venue, tema, menu, meja, akun staf & seed order
│   │   └── initialData.js           # Data awal & preset varian
│   ├── utils/
│   │   ├── format.js                # Format Rupiah, waktu & durasi antrean
│   │   └── useEscapeKey.js          # Hook penutup modal via tombol Escape
│   ├── App.jsx                      # Routing berbasis pathname & query string
│   ├── index.css                    # Design tokens & Tailwind CSS
│   └── main.jsx                     # Entry point React
├── DESIGN.md                        # Dokumentasi sistem desain & UI/UX
├── PRODUCT.md                       # Ringkasan produk, pengguna & prinsip desain
├── index.html
├── package.json
└── vite.config.js
```

---

## Dokumentasi Tambahan

- [PRODUCT.md](PRODUCT.md) — Profil produk, target pengguna, konteks penggunaan, dan prinsip desain.
- [DESIGN.md](DESIGN.md) — Spesifikasi sistem desain, palet warna, tipografi, komponen, dan pola antarmuka.

---

## Pengembang

Dibuat oleh **[Irfan Arifandi](https://github.com/IrfanArifandi)**.

Jika proyek ini bermanfaat, jangan ragu untuk memberikan bintang pada repository ini atau membuka *issue* untuk saran pengembangan dan perbaikan.
