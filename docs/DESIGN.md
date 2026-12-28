# Design System & UI Specification: ECO-SCAN Hub (v2.2)

- **Philosophy:** Google Material Design 3 (M3) — Minimalist, Effortless, Adaptive
- **Tone & Mood:** Bersih, Menenangkan, Terpercaya, Ramah Lingkungan (*Eco-Modern Tech*)
- **Target Platform:** Mobile-First Progressive Web App (PWA) & Responsive Desktop Partner Portal
- **Document Version:** 2.2 (Aligned with PRD v2.2)

---

## 1. Design Philosophy & Principles

### A. One App, Two Seamless Paths
Pengguna tidak boleh dibebani oleh struktur menu yang rumit. Begitu aplikasi dibuka, mata pengguna langsung diarahkan pada 2 pilihan jelas:
1. **Setor Barang Kecil (ECO-SCAN Box)**: Untuk HP, charger, kabel, baterai, earphone di mesin kiosk fisik.
2. **Jemput Barang Besar (ECO-SCAN Pickup)**: Untuk TV, kulkas, mesin cuci, AC yang dijemput dari rumah.

### B. Zero Cognitive Load & Familiar Metaphors
* Menghilangkan jargon teknis limbah industri (seperti *"Poliklorinasi Bifenil"* atau *"Komponen WEEE"*). Menggantinya dengan bahasa sehari-hari: *"Komponen Berisiko"*, *"Jemput ke Rumah"*, *"Poin Daur Ulang"*.
* Pemindaian dan interaksi QR diselaraskan dengan kebiasaan pembayaran digital (QRIS), sehingga tidak memerlukan kurva belajar baru bagi lansia maupun pengguna awam.

### C. Safety by Design (Edukasi Visual Tanpa Menakuti)
Peringatan bahaya komponen limbah disajikan dalam warna **Soft Amber Container** yang elegan dengan ikon perhatian tegas, bukan warna merah mencolok yang memicu kepanikan. Edukasi diberikan tepat pada momen krusial: *"Jangan dibongkar sendiri, serahkan pada teknisi bersertifikat"*.

---

## 2. Color Palette & Tonal System (Google Material Design 3)

| Token Name | Hex Code | Contoh Penggunaan | Karakter Visual |
| :--- | :--- | :--- | :--- |
| **Primary (Forest Green)** | `#1E8E3E` | Tombol CTA utama, badge poin, ikon aktif, brand mark | Hijau daun teduh khas Google Sustainability, ramah & kredibel. |
| **Primary Container** | `#CEEAD6` | Background badge status selesai, chip aktif, kartu wallet | Hijau pastel lembut dengan keterbacaan tinggi untuk teks gelap. |
| **On-Primary Container** | `#0C5223` | Teks di dalam Primary Container | Kontras tinggi (memenuhi rasio WCAG 7:1). |
| **Surface (Clean White)** | `#FFFFFF` | Background kartu utama, dialog, sheet modal | Memberikan kesan bersih (*crisp*) dan ruang nafas lega. |
| **Surface Container** | `#F8F9FA` | Latar belakang layar aplikasi (canvas background) | Abu-abu netral sangat lembut, mengurangi kelelahan mata (*eye-strain*). |
| **Surface Variant** | `#E8EAED` | Garis pemisah (*divider*), border kartu, viewfinder grid | Halus, tidak mengganggu hierarki konten visual utama. |
| **Safety Warning Container** | `#FEF7E0` | Background Banner Peringatan Bahaya (Alur Pickup Langkah 2) | Kuning gandum lembut (*Soft Amber*), menonjolkan pesan keselamatan. |
| **On-Safety Warning** | `#B06000` | Teks & Ikon Peringatan Bahaya Keselamatan | Oranye-cokelat tegas, mudah dibaca dan memberi sinyal kewaspadaan. |
| **Text Primary (On-Surface)**| `#191C1B` | Judul, angka nominal poin, teks navigasi aktif | Hitam arang lembut (*Charcoal*), lebih ramah mata dibanding `#000000` pekat. |
| **Text Secondary** | `#5F6368` | Deskripsi pelengkap, stempel waktu, petunjuk foto | Abu-abu medium dengan kontras standar teks sekunder. |

---

## 3. Typography Hierarchy

Mengombinasikan **Plus Jakarta Sans / Google Sans** untuk display tegas dan **Roboto Flex** untuk keterbacaan instruksi:

* **Display / Brand Title:** `Plus Jakarta Sans`, 22px / 28px, Bold (700)
  * Digunakan pada: Header sapaan, Judul Kartu Hero, Angka Poin Wallet.
* **Section Title:** `Plus Jakarta Sans`, 16px / 22px, Semi-Bold (600)
  * Digunakan pada: Judul Langkah Stepper, Header Tab, Judul Riwayat.
* **Body Regular:** `Roboto Flex`, 14px / 20px, Regular (400)
  * Digunakan pada: Paragraf petunjuk, alamat penjemputan, deskripsi edukasi.
* **Caption & Metadata:** `Roboto Flex`, 12px / 16px, Medium (500)
  * Digunakan pada: Stempel waktu status kurir, label chip kondisi barang, ID transaksi.

---

## 4. Spacing, Shapes, & Elevation

* **Grid Base:** Kelipatan `4px` dan `8px` (misal padding: `16px`, `24px`).
* **Corner Radius (Border Radius):**
  * Kartu Utama / Hero Cards: `20px` (rounded-2xl)
  * Container / Input Fields: `12px` (rounded-xl)
  * Action Buttons (Pill-shape): `9999px` (rounded-full)
  * Dialog / Bottom Sheet: `24px` di sudut atas
* **Elevation / Shadows:**
  * Minimalist Flat with Subtle Border: Dominan menggunakan `border border-[#E8EAED]` dengan soft shadow `0 2px 8px rgba(0,0,0,0.04)` agar terasa ringan (*clean sheet feel*).

---

## 5. Touch Target & Ergonomics (Mobile Usability)

* **Thumb Zone Architecture:**
  * Tombol aksi krusial (*Primary CTA*) selalu diposisikan di 35% area bawah layar (*Bottom Floating Dock*).
  * Ukuran target sentuh interaktif: **Minimal 48 x 48 dp**.
  * Spasi antar opsi pilihan cepat (*chips*): Minimal `8px` untuk mencegah salah sentuh (*mis-click*).
* **Safe Area Support:**
  * Padding bawah `pb-[calc(env(safe-area-inset-bottom)+72px)]` memastikan tombol atau konten paling bawah tidak tertutup oleh Bottom Navigation Bar atau gesture bar iOS.

---

## 6. Detailed Screen & Flow Anatomy

### A. Layar Beranda (Home Screen)
1. **Top Bar & Greeting:**
   * Foto profil mini, sapaan hangat (*"Halo, Budi Santoso"*), dan role badge (*"Akun Warga"*).
2. **Eco-Points Wallet Card:**
   * Kartu hijau bergradien lembut menampilkan total poin (misal: `1.450 Poin`) dan tombol cepat *"Tukar Voucher"*.
3. **Dual Action Cards (Hero Section):**
   * **Kartu Kiri (ECO-SCAN Box):**
     * Visual: Ikon smartphone & kabel berputar, aksen hijau segar.
     * Teks: *"Setor Barang Kecil (Box)"* + deskripsi singkat *"HP, charger, kabel, baterai di kiosk terdekat"*.
     * Tombol: *"Scan di Kiosk Box"* (Pill button hijau).
   * **Kartu Kanan (ECO-SCAN Pickup):**
     * Visual: Ikon kulkas & smart TV, aksen netral berwibawa.
     * Teks: *"Jemput Barang Besar (Pickup)"* + deskripsi singkat *"TV, AC, mesin cuci dijemput kurir ke rumah"*.
     * Tombol: *"Jemput Barang Besar"* (Pill button putih/border).
4. **Active Tracker Card (Floating Status):**
   * Muncul otomatis di atas navigasi bawah jika ada penjemputan aktif:
     `[Ikon Truk Bergerak] Kurir sedang menuju lokasimu (Estimasi tiba: 14:15) -> [Lihat Lacak]`.

---

### B. Alur 1: ECO-SCAN Box (Interaksi Kiosk Fisik)
* **Screen 1: Instant QR Account & Scanner View:**
  * Menampilkan QR Code profil pengguna berukuran besar dan tajam, dilengkapi ID teks tebal (`USR-8829`) untuk dipindai mesin kiosk.
  * Opsi tombol kamera: *"Atau Pindai QR di Layar Mesin"*.
* **Screen 2: Live Sync Screen (Connected State):**
  * Animasi berdenyut: *"Terhubung ke Kiosk Box #04 (Mall Kelapa Gading)"*.
  * Ilustrasi kompartemen terbuka: *"Silakan masukkan perangkat kecil Anda ke dalam kotak."*
* **Screen 3: Instant AI & Weight Feedback:**
  * Progress sensor: *"Menganalisis jenis limbah & menimbang..."* (Animasi loader bulat Material 3).
  * Output instan: `Smartphone Bekas (0.22 kg) & Charger Kabel (0.08 kg)`.
* **Screen 4: Digital Receipt & Poin:**
  * Konfeti visual lembut, rincian bobot total `0.30 kg`, penambahan `+350 Poin ECO-SCAN`, dan tombol *"Selesai & Simpan Struk"*.

---

### C. Alur 2: ECO-SCAN Pickup (Alur 3 Langkah Barang Besar)
* **Langkah 1 dari 3: Guided Camera Viewfinder & Quick Input:**
  * Tampilan kamera dengan garis panduan (*viewfinder frame*) dan tips singkat: *"Arahkan kamera ke seluruh bodi barang dengan cahaya cukup."*
  * Pilihan cepat (Chips) kondisi: `[Menyala]`, `[Rusak Ringan]`, `[Mati Total]`.
  * Input cepat estimasi merek/tipe.
* **Langkah 2 dari 3: AI Classification & Safety Alert Card:**
  * Kartu hasil scan kamera menampilkan gambar barang, nama terdeteksi (contoh: *Televisi Tabung / CRT 24 Inch*), estimasi berat `14 - 18 kg`, dan potensi `+850 Poin`.
  * **Safety Alert Banner (Soft Amber `#FEF7E0`):**
    * Ikon: Segitiga peringatan oranye-cokelat tegas (`#B06000`).
    * Pesan: *"Peringatan Keselamatan: Tabung CRT mengandung timbal dan kaca bertekanan tinggi. Jangan dibongkar sendiri! Serahkan utuh pada kurir bersertifikat."*
* **Langkah 3 dari 3: Fulfillment Schedule & Auto-Generated QR Label:**
  * Kartu pilihan metode: `[Jemput ke Rumah (Rekomendasi)]`, `[Antar ke Drop Point]`.
  * Pilihan slot tanggal & jam penjemputan (Pagi 09:00 - 12:00, Siang 13:00 - 16:00).
  * **Auto-Generated QR Label View:**
    * QR Code unik khusus barang tersebut (contoh: `ECO-PKP-2026-9041`).
    * Petunjuk ramah: *"Unduh label ini untuk dicetak, atau tulis kode di atas pada secarik kertas dan tempelkan pada barang sebelum kurir tiba."*

---

### D. Tab Aktivitas: Unified QR Traceability
* **Visual Timeline (Stepper):**
  1. `[v] QR Dibuat & Ditempel` (Waktu: 28 Nov, 10:30 WIB)
  2. `[v] Dipindai & Dijemput Kurir` (Kurir: Ahmad Fauzi - B 4921 TAZ)
  3. `[o] Tiba di Fasilitas Resmi` (PT Daur Resik Nusantara)
  4. `[ ] Selesai Didaur Ulang & Sertifikat Diterbitkan`
* **Chain-of-Custody Metadata Card:**
  * Koordinat GPS saat penjemputan, foto serah terima barang, dan bobot aktual timbangan kurir.
* **Digital Recycling Certificate:**
  * Tombol unduh sertifikat PDF/PNG resmi berstempel digital yang mencatat jejak pengurangan emisi karbon (*CO2 equivalent saved*).

---

## 7. Bottom Navigation Architecture

Bilah navigasi bawah tetap terpasang dengan 4 tab:
1. **Beranda**: Akses cepat dual action cards & ringkasan saldo poin.
2. **Aktivitas**: Pelacakan status barang, riwayat setor kiosk, dan sertifikat daur ulang.
3. **Edukasi**: Panduan keselamatan limbah B3, tips daur ulang, dan daftar barang yang diterima.
4. **Akun**: Profil pengguna, pengaturan alamat, riwayat voucher, dan mode berganti peran (Warga / Kurir / Mitra).

Semua ikon memiliki label teks deskriptif dengan indikator kapsul (*pill container*) di tab aktif sesuai kaidah Google Material Design 3.
