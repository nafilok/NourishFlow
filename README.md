# NourishFlow

Aplikasi web **PWA mobile-first** berbahasa Indonesia yang bekerja sebagai perekomendasi saat bingung mau makan apa, agar selalu mendapat pilihan makanan yang pas dengan kondisi tubuh, aktivitas, mood, gejala fisik, selera, budget, serta tidak membosankan dari hari ke hari.

NourishFlow menyediakan **pilihan profil di awal** antara **Mode Umum (Semua Gender)** yang menyembunyikan penuh fitur siklus dan berfokus pada situasi harian, serta **Mode Siklus Menstruasi** opsional bagi pengguna yang ingin menyertakan fase siklus dalam rekomendasi dan panduan nutrisinya.

---

## Fitur Utama

- **Universal Gender dengan Pilihan Profil (Mode Umum vs Mode Siklus)**:
  - **Mode Umum (Semua Gender)**: Cocok untuk laki-laki maupun siapa saja yang bingung memilih makanan, sedang padat aktivitas/kerja, kurang fit/pemulihan, habis olahraga, atau butuh comfort food. Tampilan siklus disembunyikan penuh termasuk di halaman Panduan.
  - **Mode Siklus**: Opsional bagi pengguna yang ingin menyesuaikan makanan dengan fase siklus menstruasi (*Menstruasi, Folikuler, Ovulasi, Luteal*) beserta hari siklus dan panduan nutrisi per fase.
  - Profil dapat diganti kapan saja lewat tombol di header maupun tab **Riwayat**.
- **Quick Check-in 3 Langkah (Nyaman Satu Tangan)**:
  1. Pilih situasi harian (Mode Umum) atau fase siklus (Mode Siklus).
  2. Pilih mood & gejala fisik **plus tulis gejala custom sendiri** (mis. *radang tenggorokan, asam lambung, masuk angin, pegal habis gym, sariawan*) yang langsung menjadi parameter penentu rekomendasi.
  3. Tambahkan konteks bebas (budget, cuaca, selera, kebutuhan parkir mobil, alergi/pantangan) dan lokasi opsional (Browser Geolocation API atau nama area/kota).
- **Memori Adaptif & Jeda Anti-Bosan (Cooldown)**:
  - Belajar secara adaptif dari **riwayat prompt**, **menu favorit**, dan tombol **"Pilih Menu Ini"** pada setiap kartu rekomendasi.
  - Melacak berapa hari lalu suatu makanan terakhir dipilih dan otomatis menghindarinya dari rekomendasi utama selama masa jeda (default **14 hari / 2 minggu**, dapat diubah ke **7, 14, atau 30 hari** di halaman Riwayat).
  - Menampilkan keterangan jelas pada kartu apabila menu pernah dipilih beberapa hari sebelumnya, serta tombol **"Tampilkan 3 Alternatif Lainnya"** untuk memunculkan variasi menu segar jika pilihan teratas baru saja dimakan.
- **Integrasi Lokasi Nyata, Range Harga & Parkir Mobil Friendly**:
  - Koordinat GPS (*Lokasiku*) maupun area manual otomatis diterjemahkan ke nama kecamatan/kota (via **OpenStreetMap Nominatim**) dan dipadukan dengan daftar tempat makan nyata dalam radius ~3 km (via **Overpass API**, gratis tanpa API Key).
  - Hasil Gemini AI diverifikasi ketat terhadap daftar tempat nyata sekitar lokasi pengguna agar tidak mengarang restoran atau merekomendasikan tempat di kota lain, lengkap dengan jarak (`~km`), alamat singkat, estimasi **range harga**, dan **kondisi parkir mobil** (*Ramah Mobil, Parkir Terbatas, Kurang Ramah Mobil*).
  - Secara default menggunakan **Gemini Generative AI (Structured JSON Output)** secara langsung agar respons cepat dan hemat kuota Free Tier Google AI Studio (fitur **Google Search Grounding** tetap tersedia opsional via `GEMINI_ENABLE_GROUNDING=true`). Tetap dilengkapi fallback katalog lokal 40+ menu saat offline.
- **Indikator Status Real-Time (AI Ready vs Offline) + Kontrol API**:
  - Menampilkan status koneksi dan kesiapan API secara langsung (*AI Ready*, *Mode Offline*, *AI Nonaktif*, atau *API Belum Siap*) sebelum pengguna mengisi prompt.
  - Dilengkapi endpoint `GET /api/status` (`?probe=1`), tombol **Refresh API** untuk cek ulang koneksi server Gemini, dan saklar **Nyalakan / Matikan AI** untuk beralih cepat antara mode AI dan Mode Cepat lokal.
- **Pencarian Lokasi Gratis via Google Maps**: Tombol **"Buka di Google Maps / Cari di Sekitarku"** langsung mengarahkan ke Google Maps Search (memprioritaskan nama restoran spesifik jika ditemukan) tanpa Google Maps API Key.
- **Privasi Penuh di Perangkat (Tanpa Login & Tanpa Database)**: Seluruh riwayat check-in, log pilihan makanan, favorit, mode profil, dan alergi hanya disimpan di `localStorage` browser, lengkap dengan tombol **Hapus Semua Data**.
- **PWA Siap Install di iOS & Android**: Dilengkapi `public/manifest.json`, ikon non-transparan `apple-touch-icon`, safe-area Notch/Home Indicator, Service Worker (`public/sw.js`), dan panduan pemasangan khusus iOS Safari.

---

## Menjalankan Secara Lokal

1. **Install dependensi**:
   ```bash
   npm install
   ```
2. **Salin file environment** *(opsional — aplikasi tetap berjalan penuh dalam Mode Cepat Offline tanpa API key)*:
   ```bash
   cp .env.example .env.local
   ```
   Isi `GEMINI_API_KEY` dari [Google AI Studio](https://aistudio.google.com/apikey) jika ingin mengaktifkan rekomendasi AI beserta Google Search Grounding.
3. **Jalankan server pengembangan**:
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000).

---

## Panduan Deploy Gratis ke Vercel

1. Push repositori ini ke GitHub/GitLab/Bitbucket.
2. Buka [vercel.com/new](https://vercel.com/new) dan import repositori **NourishFlow**.
3. Framework preset akan terdeteksi otomatis sebagai **Next.js**.
4. *(Opsional)* Di bagian **Environment Variables**, tambahkan:
   - `GEMINI_API_KEY` = API key Google Gemini kamu *(jangan gunakan prefix `NEXT_PUBLIC_`)*
   - `GEMINI_MODEL` = `gemini-2.5-flash` *(opsional; bisa juga `gemini-2.5-flash-lite` untuk kuota Free Tier paling lega)*
   - `GEMINI_ENABLE_GROUNDING` = `true` *(opsional, default `false` — aktifkan hanya jika ingin pencarian restoran live Google Search)*
5. Klik **Deploy**. Setelah live dengan HTTPS, aplikasi siap dipasang ke Home Screen iPhone (Safari → Bagikan → *Tambah ke Layar Utama*) maupun Android (Chrome → *Install App*).

---

> **Catatan Edukatif**: Rekomendasi di NourishFlow bersifat edukatif untuk dukungan kenyamanan harian dan bukan pengganti saran medis profesional maupun penentu utama keputusan kesehatan.
