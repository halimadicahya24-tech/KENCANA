# Technical Stack Architecture: ECO-SCAN Hub (v2.2)

- **Target Product:** ECO-SCAN Hub PWA
- **Engineering Philosophy:** Google Production Standard (Lightweight, Offline-First, Accessible, High Performance)
- **Document Version:** 1.0 (Aligned with PRD v2.2)

---

## 1. High-Level Architecture Overview

ECO-SCAN Hub dirancang dengan arsitektur **Hybrid PWA + IoT Companion + Responsive Logistics Portal**:
1. **Core Client (PWA - Mobile First):** Berfungsi layaknya native mobile app di Android (via TWA/WebAPK) dan iOS (Safari Standalone PWA).
2. **Offline-First Persistence Layer:** Menyimpan transaksi, sesi penjemputan draft, QR label, dan riwayat aktivitas secara lokal saat koneksi internet terputus.
3. **Hardware & Web API Integrations:** Mengakses kamera perangkat untuk panduan foto, canvas untuk rendering QR label instan, Web Share API, dan Vibration API untuk umpan balik taktil (*haptic*).
4. **Partner Logistics View:** Menggunakan antarmuka responsif berbasis desktop yang mengonsumsi data kluster titik penjemputan dan analitik material.

```
+---------------------------------------------------------------+
|                    ECO-SCAN Hub Client                        |
|                                                               |
|  [ Warga Mobile PWA ]    [ Courier Mode ]    [ Partner Dash ] |
+---------------------------------------------------------------+
|                      UI / Presentation                        |
|  - Next.js (App Router, Client Components for interactivity)  |
|  - Tailwind CSS v4 (Material Design 3 tokens & layout)        |
|  - Lucide Icons (Universal Material Symbol alternatives)      |
+---------------------------------------------------------------+
|                     Client State & Offline                    |
|  - React 19 Context / Hooks + LocalStorage & IndexedDB        |
|  - Optimistic UI updates with queueing for background sync    |
+---------------------------------------------------------------+
|                     Hardware & Browser APIs                   |
|  - MediaDevices (Camera Viewfinder for Large Pickup Step 1)   |
|  - Canvas 2D (Dynamic QR Code generation & receipt rendering) |
|  - Web Share API (Bagikan Label QR / Bukti Penyetoran)       |
|  - Navigator Vibration (Haptic feedback on scan/success)      |
+---------------------------------------------------------------+
|                    PWA Service Worker Engine                  |
|  - App Shell Caching (HTML/CSS/JS)                            |
|  - Stale-While-Revalidate for cached educational assets       |
|  - Custom Install Prompt & Offline Fallback                   |
+---------------------------------------------------------------+
```

---

## 2. Core Technology Stack

### A. Frontend Framework & Runtime
* **Framework:** **Next.js 16 (App Router)** + **React 19**
  * *Mengapa pilihan ini:* Next.js App Router memberikan arsitektur modern dengan optimasi aset otomatis, layouting modular, dan dukungan rendering fleksibel.
  * *Rendering Strategy:* Client-Side Interactive Components (`"use client"`) untuk alur stepper 3 langkah, kamera simulator, animasi kiosk pairing, dan state switching instan.
* **Language:** **TypeScript 5.7+ (Strict Mode)**
  * Menjamin type-safety di seluruh domain data (akun warga, kurir, mitra, model e-waste, status timeline rantai lacak, sertifikat daur ulang).

### B. Styling & Design System
* **Styling Engine:** **Tailwind CSS v4** (`@tailwindcss/postcss`)
  * Konfigurasi warna berlandaskan Google Material Design 3 (Forest Green `#1E8E3E`, Surface `#F8F9FA`, Amber Warning `#FEF7E0`).
  * Menggunakan utility-first classes untuk memastikan target sentuh minimal `48x48 dp`, safe-area insets (`env(safe-area-inset-bottom)`), dan styling glassmorphism/pill-button.
* **Iconography:** **Lucide React**
  * Memberikan ikon vektor ringan, konsisten, dan mudah diatur skalanya (mendukung standar 24px/20px Material iconography).

### C. Offline Storage & State Management
* **Active State:** React State + Custom Hooks
* **Local Persistence:** `localStorage` & `IndexedDB` (untuk menyimpan histori aktivitas penyetoran, akun tersimpan, draf foto penjemputan, dan voucher).
* **Sync Strategy:**
  * Penyetoran atau pembuatan jadwal saat offline akan ditandai dengan flag `syncStatus: "pending"`.
  * Saat `navigator.onLine === true`, worker/listener mengeksekusi sinkronisasi data ke mock server secara otomatis.

### D. Media & PWA Hardware Integrations
1. **Camera Stream & Guided Viewfinder (Alur Pickup Langkah 1):**
   * Menggunakan `navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })` dengan fallback ke file picker (`<input type="file" accept="image/*" capture="environment">`) jika browser menolak izin akses kamera.
2. **Instant QR Code Generation (Alur Pickup Langkah 3 & Box Pairing):**
   * Generator QR SVG vektor dinamis (`QrCodeSvg.tsx`) berbasis algoritma matriks QR standar tanpa library eksternal yang berat, menjaga ukuran bundle tetap di bawah 15KB.
3. **Haptic Taktil:**
   * Memanggil `navigator.vibrate([40, 60, 40])` saat QR berhasil dipindai atau saat penimbangan barang di kiosk selesai.

---

## 3. Directory & Module Organization

```text
src/
├── app/
│   ├── layout.tsx         # Root layout, Google Fonts (Plus Jakarta Sans & Roboto Flex), PWA meta
│   ├── page.tsx           # Main application router (Role switching, Tab navigation, Active Flow)
│   ├── globals.css        # Tailwind v4 directives, safe-area utilities, touch animations
│   └── manifest.json      # PWA Web App Manifest configuration
├── components/
│   ├── mobile/
│   │   ├── HomeTab.tsx           # Layar Beranda: Wallet Card, Dual Action Cards (Box vs Pickup)
│   │   ├── KioskBoxFlow.tsx      # Alur 1: Pairing QR Kiosk, Live Sync kompartemen, Instant AI & receipt
│   │   ├── PickupFlow.tsx         # Alur 2: 3-Step Guided Pickup (Camera -> AI Safety -> Schedule & QR)
│   │   ├── AktivitasTab.tsx      # Tab Aktivitas: Visual Timeline Stepper & Sertifikat Digital
│   │   ├── EdukasiTab.tsx        # Tab Edukasi: Tips bahaya limbah & panduan pemilahan
│   │   ├── AkunTab.tsx           # Profil pengguna, Poin ECO-SCAN, dan penukaran voucher
│   │   ├── CourierModeView.tsx   # Mode Khusus Kurir untuk validasi QR fisik di rumah warga
│   │   ├── AuthScreen.tsx        # Login & Switch akun (Warga, Kurir, Mitra)
│   │   └── BottomNav.tsx         # 4-Tab Bottom Navigation Bar dengan 48dp touch target
│   ├── partner/
│   │   └── PartnerDashboardView.tsx # Dashboard Mitra: Peta Sebaran, Klaster Rute, Recovery Insights
│   └── QrCodeSvg.tsx             # Zero-dependency SVG QR Matrix Renderer
├── data/
│   └── mockData.ts        # Database mock realistis (titik kiosk, jadwal pickup, katalog barang)
└── types/
    └── ecoscan.ts         # TypeScript schema definitions (User, Activity, Pickup, Kiosk, SafetyAlert)
```

---

## 4. Performance & Quality Budgets

* **First Contentful Paint (FCP):** `< 1.2s` pada jaringan 4G simulasi.
* **Time to Interactive (TTI):** `< 2.5s` pada perangkat low-end Android.
* **Total JavaScript Bundle Size:** `< 180 KB` (gzipped).
* **Lighthouse PWA Score:** `100/100` (Installable, Valid Manifest, Service Worker registered, Offline Fallback configured).
* **Accessibility (WCAG 2.1 AA):**
  * Rasio kontras teks minimum `4.5:1` untuk Forest Green (`#1E8E3E`) dan Amber Warning (`#B06000`).
  * Target sentuh minimal `48x48 dp` untuk semua tombol navigasi dan aksi utama.
