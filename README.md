# Kuliner Nusantara — Interactive Glassmorphism Food App Showcase

Konsep aplikasi pemesanan kuliner Indonesia bergaya **frosted glassmorphism**, animasi fisika **Framer Motion**, kedalaman **2.5D parallax**, serta tampilan mangkuk **3D WebGL interaktif** (*React Three Fiber*) — dirancang khusus sebagai *showcase* portofolio UI/UX & Creative Frontend.

## Live Demo
- **GitHub Pages:** `https://aryafr.github.io/kuliner-nusantara-ui/`

## Sorotan Desain & Interaksi
- **Mesh Gradient & Glassmorphism Overflow**: Kartu kaca buram (`backdrop-filter: blur(24px)`) dengan `overflow-visible` agar piring makanan, daun herba melayang, tombol keranjang asimetris, dan CTA menembus batas kontainer.
- **2 Mode Tampilan**: *Dual Showcase* (layar Home & Product Detail berdampingan) dan *Mode Interaktif* dengan *Shared Element Hero Morph* (`layoutId`).
- **2.5D Antigravity Parallax & 3D WebGL Bowl**: Daun kemangi, bayam, sage, dan timi melayang sinusoidal mengikuti gerak kursor, plus tombol **3D / 2.5D** untuk memutar mangkuk keramik 3D secara langsung (`@react-three/fiber` + `@react-three/drei`).
- **Alur Interaktif Lengkap (100% Static Client-Side)**:
  - Katalog 12 hidangan Nusantara dalam 4 kategori (*Bakaran, Jajanan, Segar, Nusantara*) + Pencarian & filter *Khusus Pedas*.
  - Pemilih *Level Pedas*, *Quantity Stepper*, serta *Add-On Sambal & Topping Ekstra*.
  - *Multi-Alamat & Cabang Dapur Terdekat* dengan kalkulasi ongkir otomatis.
  - *Dompet Rasa* (Top Up instan + Voucher `NUSANTARA20`, `SEHAT10`, `RAJANUSANTARA30`).
  - *AI Chef Nusantara* dengan kartu rekomendasi & tombol **Tambah ke Keranjang** langsung di chat.
  - *Pre-Order*, *Pesanan Rombongan (-10%)*, simulasi *QRIS / Virtual Account*, serta *Lacak Pesanan Live* dengan peta rute beranimasi.
  - *Misi Stempel 5 Daerah Nusantara* & simulasi *Email OTP* persisten di `localStorage`.

## Tech Stack
- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4**
- **Framer Motion** (Spring physics & `layoutId` shared element transitions)
- **Three.js + React Three Fiber + Drei** (Interactive 3D bowl viewer)
- **Lucide React**

## Menjalankan di Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:5173/` di browser.
