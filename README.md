# Didi's Portfolio Patisserie

Website portfolio bertema toko kue bergaya buku cerita anak. Statis (HTML, CSS, JS), tanpa build step.

## Struktur
- `orders.js` – **data semua pesanan oven** (edit di sini: teks, angka, topi, foto, link)
- `assets/designs/` – foto hasil desain per pesanan (ganti dengan file asli, nama file sama)
- `index.html` – empat layar (+ oven `#oven`): depan toko (`#front`), ruang toko/About Me (`#shop`), dapur (`#kitchen`), SVG inline
- `style.css` – gaya, hover pintu, transisi
- `script.js` – buka pintu + zoom masuk, pintu dapur, tombol kembali, rute `#depan` / `#toko` / `#dapur`
- Layar kasir (`#kasir`): struk kontak. Taruh CV di `assets/CV-Diandra-Paramita-Chairunisa.pdf` agar tombol Download CV aktif
- `assets/storefront.svg`, `assets/shop.svg`, `assets/kitchen.svg` – ilustrasi sumber (1920×1080)

## Elemen penting di SVG (jangan ganti id-nya)
- `#door`, `#doorPanel` – pintu yang bisa diklik
- **Foto Didi**: taruh `assets/didi.jpg` (portrait, wajah di tengah). Otomatis tampil di jendela depan toko (`#didiPortrait`) dan bingkai ruang toko (`#bakerPhoto`)
- Kucing asisten **Jola**: `#catGreeter` (depan), `#catHost` (ruang toko), stiker dapur, `#catBye` (kasir); simbol `#catNormal`, `#catHappy`, `#catHead`
- `#bakerPhoto` – bingkai foto asli di ruang toko; `#bakerBoard` – papan Meet the Baker; `#kitchenDoor` – pintu ke dapur
- `#menuSign`, `#whisk`, `#ovenNote` – papan menu, whisk, sticky note ke oven

## Deploy ke Vercel
1. Push folder ini ke repo GitHub baru.
2. vercel.com → Add New → Project → pilih repo → Framework Preset: Other → Deploy.

## Versi HP
Di layar sempit (≤900px atau potret), teks ruang toko dan dapur tampil di panel `.mobilePanel` di `index.html`. Kalau mengubah bio, skill, atau sertifikat, ubah juga di panel ini (dan di SVG versi desktop).

## Poster juara (ruang toko)
- Infografis juara 4 SDGs Infographic Pitching Competition (Impact Circle 13.0, 2026) dipajang di dinding ruang toko (`#awardPoster`) dan di panel HP (`#mAward`). Diklik → terbuka besar.
- Gambar: `assets/awards/sdg-infographic.jpg` (besar) dan `assets/awards/sdg-infographic-thumb.jpg` (kecil). Ganti dua file itu dengan nama sama untuk menukar poster.
- Teks keterangan ada di `script.js`, baris `const AWARD = [...]`.

## Menu cepat & link langsung
- Tombol **Menu cepat** di depan toko membuka `#menu`: ringkasan 1 menit (foto, bio, semua pesanan, poster juara, kontak, CV). Isinya otomatis dari `orders.js`.
- Oven dibagi dua lini: **Kue · Marketing & Desain** dan **Roti · Tech & Product** (pesanan dengan `hatSet: 'tech'` otomatis masuk Roti).
- Link langsung untuk CV/email lamaran:
  - `#menu` (ringkasan), `#kue` (lini marketing & desain), `#roti` (lini tech)
  - `#oven-<id>` untuk satu pesanan, misalnya `#oven-ytxja`, `#oven-ysf`, `#oven-berita-acara`, `#oven-alurin`, `#oven-loci`
