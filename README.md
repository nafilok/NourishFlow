# NourishFlow

Aplikasi web **PWA mobile-first** berbahasa Indonesia untuk membantu perempuan memilih makanan yang nyaman dan tepat sesuai fase siklus menstruasi, mood, gejala fisik, alergi/pantangan, dan konteks harian. Aplikasi ini dedikasikan untuk perempuan hebat yang membutuhkan kenyamanan pilihan makanan pada kondisi yang beragam.

## Fitur Utama

- **Quick Check-in 3 Langkah (Nyaman Satu Tangan)**:
  1. Pilih fase siklus menstruasi (_Menstruasi, Folikuler, Ovulasi, Luteal_, atau _Lewati / Tidak menghitung_) + input opsional hari siklus.
  2. Pilih mood & gejala fisik (_kram perut, kembung, lemas/capek, stres/cemas, mual, pengen manis, pengen hangat/berkuah, lapar berat_).
  3. Tambahkan konteks bebas (cuaca, budget, selera, pantangan) dan lokasi opsional (Browser Geolocation API atau nama area/kota).
- **Engine Rekomendasi Hybrid (Gemini AI + Rule-Based Lokal)**:
  - Server-side proxy aman (`POST /api/recommend`) menggunakan Google Gemini API (`@google/genai`) dengan _Structured JSON Output_, validasi payload, dan _rate limiting_ ringan.
  - **Graceful Fallback**: Jika `GEMINI_API_KEY` belum diatur, kuota habis, atau sedang offline, otomatis menggunakan katalog lokal `src/lib/nutritionRules.ts` (40+ menu harian dari kuliner lokal Indonesia, Asia/Jepang/Korea, hingga Western/cafe yang mudah ditemukan di sekitar Jabodetabek & kota Indonesia) dengan badge **Mode Cepat (Offline)**.
- **Pencarian Lokasi Gratis via Google Maps**: Tombol **"Cari di Sekitarku"** pada setiap kartu langsung membuka Google Maps Search deep link tanpa memerlukan Google Maps API Key.
- **Privasi Penuh di Perangkat (Tanpa Login & Tanpa Database)**: Riwayat check-in, makanan favorit, dan alergi/pantangan hanya disimpan di `localStorage` browser, lengkap dengan tombol **Hapus Semua Data**.
- **PWA Siap Install di iOS & Android**: Dilengkapi `public/manifest.json`, ikon non-transparan `apple-touch-icon` (180×180, 167×167, 152×152), metadata `apple-mobile-web-app-capable`, safe-area Notch/Home Indicator, Service Worker (`public/sw.js`), dan panduan pemasangan khusus iOS Safari.

---

## Menjalankan Secara Lokal

1. **Install dependensi**:
   ```bash
   npm install
   ```
2. **Salin file environment** _(opsional — aplikasi tetap berjalan penuh dalam Mode Cepat Offline tanpa API key)_:
   ```bash
   cp .env.example .env.local
   ```
   Isi `GEMINI_API_KEY` dari [Google AI Studio](https://aistudio.google.com/apikey) jika ingin mengaktifkan rekomendasi AI.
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
4. _(Opsional)_ Di bagian **Environment Variables**, tambahkan:
   - `GEMINI_API_KEY` = API key Google Gemini kamu _(jangan gunakan prefix `NEXT_PUBLIC_`)\_
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite` _(opsional)_
5. Klik **Deploy**. Setelah live dengan HTTPS, aplikasi siap dipasang ke Home Screen iPhone (Safari → Bagikan → _Tambah ke Layar Utama_) maupun Android (Chrome → _Install App_).

---

> **Catatan Edukatif**: Rekomendasi di NourishFlow bersifat edukatif untuk dukungan kenyamanan harian dan bukan pengganti saran medis profesional maupun penentu utama keputusan kesehatan.
