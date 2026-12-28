# Progressive Web App (PWA) Specification: ECO-SCAN Hub (v2.2)

- **Standard:** W3C Web App Manifest & Service Workers Specification
- **Engine:** Google Chromium PWA Standards / Apple Safari iOS Standalone Support
- **Document Version:** 1.0 (Aligned with PRD v2.2)

---

## 1. Web App Manifest (`manifest.json` / `manifest.webmanifest`)

File manifest wajib diletakkan di `public/manifest.json` dan direferensikan pada `<head>` di `layout.tsx`.

```json
{
  "name": "ECO-SCAN Hub — Daur Ulang E-Waste Terpadu",
  "short_name": "ECO-SCAN",
  "description": "Satu aplikasi praktis untuk menyetor limbah elektronik kecil di kiosk box dan jemput barang elektronik besar ke rumah.",
  "start_url": "/",
  "id": "/?source=pwa",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait-primary",
  "theme_color": "#1E8E3E",
  "background_color": "#F8F9FA",
  "categories": ["utilities", "productivity", "sustainability"],
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-maskable-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-maskable-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    }
  ],
  "shortcuts": [
    {
      "name": "Setor di Kiosk Box",
      "short_name": "Setor Kecil",
      "description": "Buka QR akun untuk pairing dengan mesin kiosk box terdekat",
      "url": "/?flow=kiosk",
      "icons": [{ "src": "/icons/shortcut-box.png", "sizes": "96x96" }]
    },
    {
      "name": "Jemput Barang Besar",
      "short_name": "Jemput Besar",
      "description": "Mulai alur 3 langkah penjemputan kulkas, TV, atau AC",
      "url": "/?flow=pickup",
      "icons": [{ "src": "/icons/shortcut-pickup.png", "sizes": "96x96" }]
    }
  ]
}
```

---

## 2. Service Worker & Caching Architecture

### A. Lifecycle & Activation
1. **Registration:** Didaftarkan saat `window.onload` untuk menghindari persaingan bandwidth selama loading awal halaman (*critical rendering path*).
2. **Immediate Activation:** Service worker baru memanggil `self.skipWaiting()` dan `clients.claim()` saat update tersedia, lalu memicu event ke UI untuk menampilkan snackbar: *"Pembaruan sistem tersedia. [Muat Ulang]"*.

### B. Caching Strategy Matrix

| Tipe Resource | Pola URL / Aset | Strategi Caching | Penjelasan & Alasan |
| :--- | :--- | :--- | :--- |
| **App Shell** | `/`, `/index.html`, Next.js static JS/CSS bundles | **Stale-While-Revalidate** | Aplikasi langsung terbuka dalam hitungan milidetik secara offline dari cache lokal, lalu memperbarui konten di background. |
| **Google Fonts** | `fonts.googleapis.com`, `fonts.gstatic.com` | **Cache-First (TTL: 1 tahun)** | Font tidak sering berubah; menghemat kuota dan mempercepat *First Contentful Paint*. |
| **Ikon & Gambar Statis** | `/icons/*.png`, SVG assets | **Cache-First (TTL: 30 hari)** | Aset grafis inti selalu tersedia secara offline. |
| **Data Transaksi / Aktivitas** | State data (Local / IndexedDB) | **Network-First + Local Sync** | Saat online, ambil data status pelacakan kurir terbaru; saat offline, fallback ke snapshot riwayat lokal. |
| **Offline Fallback Page** | `/offline.html` | **Cache-Only Fallback** | Ditampilkan jika pengguna membuka tautan eksternal baru saat internet padam total. |

---

## 3. Offline-First User Experience (UX Patterns)

Di PRD v2.2, pengguna harus tetap dapat melakukan tindakan penting meskipun koneksi seluler tidak stabil:

1. **Offline Status Pill:**
   * Jika `navigator.onLine === false`, muncul indikator halus di bagian atas layar:
     `[Ikon Sinyal Putus] Mode Offline — Data dan label QR tersimpan di perangkat.`
2. **Offline QR Code Generation (Alur Pickup Langkah 3):**
   * Generator QR berjalan sepenuhnya di sisi client (`Canvas/SVG`), sehingga kode unik (misal: `ECO-PKP-2026-9041`) dan label QR dapat diunduh tanpa sambungan server.
   * Jadwal penjemputan disimpan dalam antrean sinkronisasi lokal (*sync queue*) dan otomatis diunggah saat koneksi pulih.
3. **Kiosk Authentication Fallback:**
   * QR Akun Unik pengguna (`USR-8829`) di-generate dari token lokal yang disimpan terenkripsi, sehingga pengguna tetap bisa menunjukkan QR ke scanner mesin fisik kiosk meskipun ponsel sedang kehilangan sinyal di dalam basement/gedung.

---

## 4. Installability & Add to Home Screen (A2HS)

1. **Android / Desktop Chrome:**
   * Menangkap event `beforeinstallprompt` browser dan menahan eksekusi default.
   * Menampilkan custom bottom sheet atau kartu ajakan install ramah pengguna:
     *"Pasang ECO-SCAN Hub di layar utama untuk akses instan dan notifikasi penjemputan barang."*
2. **iOS Safari:**
   * Mendeteksi jika pengguna membuka web dari Safari di iPhone/iPad dan belum dalam mode standalone (`navigator.standalone !== true`).
   * Menampilkan panduan visual 2 langkah:
     1. Ketuk tombol **Bagikan (Share)** `[↑]` di bilah bawah Safari.
     2. Gulir dan pilih **"Tambahkan ke Layar Utama" (Add to Home Screen)**.

---

## 5. Mobile Hardware & Viewport Integration

* **Viewport Meta:**
  ```html
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />
  ```
* **Safe Area Inset Handling:**
  Menggunakan CSS variable `env(safe-area-inset-top)` dan `env(safe-area-inset-bottom)` agar Bottom Navigation Bar tidak terpotong oleh bilah navigasi gesture iPhone atau Android.
* **Haptic Feedback:**
  Memanggil `window.navigator.vibrate([30])` saat menekan tombol aksi dan `[50, 50, 50]` saat berhasil menyelesaikan penjemputan atau penyetoran di kiosk.
