# HSSE Control Center: Sistem Monitoring & Pengawasan Pekerjaan Berbasis CCTV Online (prototype v2)

Website statis: HTML + CSS + JavaScript, tanpa build dan tanpa backend. Versi 2 menyesuaikan alur dengan paparan HCC UID Banten dan HCC UID Jawa Barat (BPM HSSE): tiket deteksi AI, validasi operator dengan severity, teguran radio, Stop Work Authority berbatas waktu, jadwal piket, register CCTV, dan laporan/rekap.

## Struktur
- index.html        halaman utama
- css/style.css     seluruh gaya tampilan (mode gelap otomatis, cetak)
- js/core.js        helper, data contoh Jawa Tengah, animasi kamera, logika tiket & SWA
- js/pages.js       shell, grafik SVG, dan semua halaman
- img/logo-pln.png  logo PLN
- lib/leaflet/      Leaflet 1.9.4 (peta), disertakan agar tidak bergantung CDN

## Menjalankan di komputer
`python3 -m http.server 8080` di dalam folder, lalu buka http://localhost:8080
(Jangan klik dua kali index.html: tile OpenStreetMap butuh http/https.)

## Akun demo
andi/andi123 (Operator HCC), sari/sari123 (Admin), budi/budi123 (Pengawas Lapangan, regu Harsus Semarang 1 & Yandal Semarang Timur 51), citra/citra123 (Petugas Lapangan, regu Harsus Semarang 1), tamu/tamu123 (Tamu)

## Alur yang bisa dicoba
1. citra: buka WP Harsus Semarang (Direncanakan) → checklist APD & alat + foto → "Catat regu siap kerja".
2. budi: safety briefing → "Konfirmasi regu & mulai kerja" (CCTV menyala).
3. andi: cek tampilan CCTV → "Simulasi deteksi AI" → validasi tiket (Ringan = teguran radio, Berat = SWA, Fatal = tanggap darurat).
4. SWA: petugas/pengawas mengakui & menghentikan kerja → pengawas kirim bukti foto → operator verifikasi CCTV → cabut SWA.

## Catatan
- Semua data hanya di memori browser dan hilang saat halaman dimuat ulang.
- Login hanya simulasi di browser (password ada di js/core.js).
- CCTV dan deteksi AI adalah animasi dummy. Untuk produksi: hub streaming (RTSP/EZVIZ/Glenz → HLS/WebRTC) + AI engine yang mengirim tiket ke backend.
