PHOTO OVERLAY EDITOR - PWA

Isi:
- index.html, style.css, app.js: aplikasi web.
- manifest.webmanifest dan sw.js: identitas PWA dan cache offline.
- icon-192.png dan icon-512.png: ikon aplikasi.

CARA MENJALANKAN / MEMASANG
1. Upload seluruh isi folder ini ke hosting statis yang menyediakan HTTPS (misalnya GitHub Pages, Netlify, atau Vercel).
2. Buka URL HTTPS hasil hosting dari Android atau iPhone.
3. Android (Chrome): menu ⋮ > Install app / Add to Home screen.
4. iPhone (Safari): tombol Share > Add to Home Screen.
5. Buka ikon Photo Overlay Editor dari layar utama.

CATATAN
- Foto diproses di browser perangkat, tidak diunggah ke server.
- Pengunduhan semua foto menjadi ZIP menggunakan JSZip dari CDN; fitur ZIP memerlukan koneksi internet saat library belum tersedia.
- Untuk pemasangan PWA, hosting HTTPS wajib. Membuka index.html langsung dari file manager tidak cukup untuk instalasi PWA.
- Aplikasi ini adalah versi awal. Uji di Android dan iPhone sebelum dipakai rutin.
