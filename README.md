# LokaRasa — Modern Heritage Indonesian Culinary Showcase

**LokaRasa** (*"Rempah warisan, disajikan modern"*) adalah konsep aplikasi pemesanan kuliner Indonesia bergaya **Modern Heritage Glassmorphism** — memadukan tipografi editorial **Fraunces**, palet warna **Deep Pandan & Terracotta**, motif **Batik Kawung** halus, animasi fisika **Framer Motion**, dan **2.5D parallax** sebagai *showcase* portofolio UI/UX & Creative Frontend.

## Live Demo
- **GitHub Pages:** https://aryafr.github.io/kuliner-nusantara-ui/

## Identitas & Fitur Unggulan
- **Modern Heritage Design System**: Tipografi *Fraunces + Plus Jakarta Sans*, palet *Deep Pandan* (`#182820`), *Terracotta Kunyit* (`#C86D3B`), *Gula Aren Gold* (`#D99B52`), motif Batik Kawung halus, dan dua suasana latar **Warm Rempah ↔ Malam Pandan**.
- **Signature Nusantara Storytelling**:
  - **Peta Pulau Asal Nusantara**: Siluet kepulauan Indonesia dengan *beacon* Terracotta menyala sesuai pulau asal hidangan (Sumatera, Jawa, Bali, Lombok, Sulawesi).
  - **Flavor DNA Bars**: Indikator sensori animatif (*Gurih · Rempah · Pedas* / *Manis · Aroma · Segar*) yang beradaptasi untuk setiap menu.
- **34 Menu Autentik Indonesia (100% WebP Transparan, Total 2,09 MB)**:
  - Terbagi rapi ke 4 kategori (*Nusantara, Bakaran, Jajanan padat, Minuman & Es*) dengan **paging halus**, *preload*, dan *idle background prefetch*.
- **Pengalaman Mobile Terkunci (`100dvh`)**: Di layar ponsel, antarmuka otomatis masuk mode satu layar penuh tanpa *scroll* dengan *Shared Element Hero Morph*.
- **Interaksi Lengkap (100% Client-Side `localStorage`)**: Add-On adaptif (*Sambal / Topping Kue / Topping Es*), Multi-Alamat & cabang dapur, Dompet Rasa + Voucher, AI Chef dengan tombol tambah langsung ke keranjang, Pre-Order & Rombongan, simulasi QRIS/VA, Lacak Kurir Live, Misi Stempel 5 Daerah, dan Case-Study Design System Drawer.

## Menjalankan di Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:5173/` di browser.

> *Catatan Arsitektur:* Demo *live* berjalan 100% *client-side* (`localStorage`) agar ringan dan instan di GitHub Pages. Folder `server/` (Hono API + SSE) dan `db/` (skema Neon Lakebase Postgres) disertakan sebagai *blueprint full-stack ready*.

## Kontak — Arya Fathul Ramadhan
- **LinkedIn:** https://www.linkedin.com/in/aryafathulramadhan/
- **Email:** aryafr4@gmail.com
- **WhatsApp:** https://wa.me/6282220788248

