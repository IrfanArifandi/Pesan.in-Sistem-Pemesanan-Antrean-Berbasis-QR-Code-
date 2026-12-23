# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + Tailwind CSS (client-side interactive web app with real-time cross-tab synchronization via `BroadcastChannel` and `localStorage` persistence).

## Users

1. **Pelanggan Kafe/UMKM (Mobile & Kiosk/PC)**: Memesan makanan/minuman dari meja lewat QR code atau kiosk tanpa mengunduh aplikasi, memilih varian/topping, membayar (QRIS, E-Wallet, atau Tunai di Kasir), memantau antrean real-time, dan mengumpulkan poin loyalitas.
2. **Kasir (Tablet/Laptop)**: Memverifikasi pesanan masuk & pembayaran tunai, meneruskan ke dapur, mencetak/melihat struk, dan mengelola status pembayaran.
3. **Barista / Dapur (KDS — Tablet/Monitor)**: Melihat antrean pesanan FIFO dengan timer peringatan (>10 menit kuning, >15 menit merah) serta catatan khusus, lalu menandai pesanan mulai diproses hingga siap diambil.
4. **Pemilik / Admin UMKM (Laptop/HP)**: Mengelola katalog menu & stok cepat, membuat meja & QR code siap unduh/cetak, mengatur promo/poin, melihat laporan penjualan, dan mengatur profil toko.

## Product Purpose

Mengatasi antrean panjang, kesalahan pencatatan pesanan manual, dan keterbatasan staf pada UMKM (kafe, warung, kedai kopi, toko roti) dengan alur pemesanan mandiri berbasis QR code yang cepat (≤ 90 detik), transparan dari status *Pending → Diproses → Siap → Selesai*, dan mudah dioperasikan staf non-teknis.

## Positioning

Satu aplikasi web ringan tanpa instalasi yang menyatukan pengalaman pemesanan pelanggan (responsif mobile-first hingga layout kiosk/desktop 2-panel + rail) dengan operasional kasir, layar dapur (KDS), dan manajemen admin dalam alur yang langsung tersinkronisasi secara real-time.

## Operating Context

- Pelanggan memindai QR meja (URL parameter `?meja=07`) atau memilih meja manual, menjelajah menu, mengatur varian (ukuran, suhu, level gula/es, catatan), meninjau keranjang, memilih pembayaran (QRIS, DANA/GoPay/OVO/ShopeePay, atau Bayar di Kasir), dan memantau nomor antrean (`#46`) secara langsung.
- Staf mengoperasikan mode Kasir, Dapur (KDS), dan Admin pada perangkat tablet, laptop, atau HP dengan pembaruan status pesanan langsung antar peran (lintas tab via `BroadcastChannel` dan `localStorage`).
- Bahasa antarmuka: Bahasa Indonesia dengan format harga Rupiah tanpa desimal (`Rp 28.000`) dan format waktu WIB.

## Capabilities and Constraints

- Responsif penuh: Mobile (`<768px` grid 2 kolom, floating cart bar, bottom sheet), Tablet (`768–1023px` grid 3 kolom + drawer), dan Desktop/Kiosk (`≥1024px` layout 2 panel + rail ikon vertikal kanan sesuai spesifikasi DESIGN.md).
- Semua status pesanan memiliki warna, ikon, dan label teks (*Belum Dibayar*, *Pending*, *Diproses*, *Siap Diambil*, *Selesai*, *Dibatalkan*).
- Aksesibilitas: kontras ≥4.5:1, target sentuh minimal 44×44px, `aria-live="polite"` pada pembaruan antrean, dan penghormatan `prefers-reduced-motion`.
- Batasan tahap ini: simulasi data & pembayaran berjalan di browser (tanpa backend eksternal), namun struktur state & generator QR mendukung URL query parameter meja secara nyata.

## Brand Commitments

- Nama brand: **Pesan.in** (contoh toko demo kedai kopi & roti seperti acuan *Hiddenfolk Coffee & Toast* di DESIGN.md).
- Visual world & design tokens dikunci oleh `C:\Users\Irfan\Downloads\DESIGN.md`.

## Evidence on Hand

- Spesifikasi lengkap UI/UX, token warna, tipografi, komponen, microcopy, dan alur pengguna tersedia di `C:\Users\Irfan\Downloads\DESIGN.md`.

## Product Principles

1. **Cepat Tanpa Hambatan**: Dari buka halaman hingga pesanan terkirim harus terasa instan, jelas, dan tanpa perlu unduh aplikasi.
2. **Transparansi Antrean Real-Time**: Pelanggan selalu tahu posisi antrean, estimasi waktu, dan status pesanan saat ini.
3. **Ramah Sentuhan & Responsif**: Nyaman dipakai satu tangan di HP maupun layar lebar di kasir, dapur, dan tablet kiosk.
4. **Operasional Staf Satu Ketukan**: Kasir dan dapur memproses pesanan dengan aksi minimal dan peringatan visual yang tegas.
