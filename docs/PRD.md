# Product Requirement Document (PRD): ECO-SCAN Hub (v2.2)

- **Role:** Senior UI/UX Designer & Full-Stack Engineer (Google Material Design 3 Philosophy)
- **Product Name:** ECO-SCAN Hub
- **Document Status:** Final v2.2 (Unified Mobile Experience & Complete 3-Step Flow)
- **Platform Scope:** Unified Mobile App (PWA - iOS/Android), IoT Kiosk Companion, & Partner Web Dashboard

---

## 1. Product Overview & Design Philosophy

### Product Vision
Menyatukan seluruh pengalaman pembuangan limbah elektronik (*e-waste*)—baik perangkat kecil maupun peralatan rumah tangga besar—ke dalam satu aplikasi mobile yang intuitif. Pengguna tidak perlu bingung membedakan sistem; aplikasi memandu mereka secara otomatis berdasarkan jenis barang yang mereka miliki.

### Core UI/UX Principles (Google Minimalist & Effortless Usability)
1. **One App, Two Seamless Paths**: Pengguna disambut layar beranda yang sangat bersih dengan dua kartu aksi utama yang kontras dan mudah dipahami: *"Setor Barang Kecil (Box)"* dan *"Jemput Barang Besar (Pickup)"*.
2. **Zero Cognitive Load**: Menggunakan bahasa sehari-hari yang ramah, ikonografi standar universal (Material Symbols / Lucide Icons), serta menghilangkan istilah teknis yang rumit.
3. **Guided AI Experience**: Pemindaian kamera dan pembuatan kode QR dirancang semudah mengambil foto biasa atau membayar dengan QRIS, sehingga ramah untuk pengguna dari segala usia.
4. **Safety by Design**: Peringatan bahaya ditampilkan secara visual yang jelas namun tidak menakutkan, memberikan edukasi instan pada momen yang tepat.

---

## 2. Target Users (Personas)

| Persona | Peran | Kebutuhan Utama | Antarmuka Utama |
| :--- | :--- | :--- | :--- |
| **Warga / Konsumen** | Pengguna aplikasi utama | Satu aplikasi praktis untuk menyetor HP/kabel di drop-box terdekat atau memanggil kurir untuk menjemput kulkas/TV lama tanpa ribet. | Unified Mobile App (PWA) |
| **Petugas Logistik** | Kurir penjemputan barang besar | Memindai QR pada barang di rumah warga dengan cepat untuk validasi dan pencatatan rute otomatis. | Mobile App (Mode Petugas / Kurir) |
| **Mitra Pengelola** | Pengelola resmi, bank sampah, ritel | Memantau sebaran titik penjemputan, volume material terkumpul, dan menerbitkan sertifikat daur ulang. | Partner Web Dashboard |

---

## 3. Unified Mobile App Architecture & Core Features

### A. Home Screen (Pusat Kendali Minimalis)
Layar utama dirancang dengan ruang kosong (*whitespace*) yang lega agar mata pengguna langsung tertuju pada fungsi utama:
- **Header & Wallet Card**: Menampilkan sapaan personal singkat, total Poin ECO-SCAN, dan akses cepat ke riwayat penukaran voucher.
- **Dual Action Cards (Hero Section)**:
  - **Kartu 1 – E-Waste Kecil (ECO-SCAN Box)**: Ikon HP/kabel dengan tombol *"Scan di Kiosk Box"*. Digunakan saat pengguna berada di depan mesin kiosk untuk menyetor HP, charger, kabel, baterai, atau earphone.
  - **Kartu 2 – E-Waste Besar (ECO-SCAN Pickup)**: Ikon TV/mesin cuci dengan tombol *"Jemput Barang Besar"*. Digunakan dari rumah untuk TV, kulkas, mesin cuci, AC, komputer, atau printer.
- **Active Tracker Card**: Jika ada penjemputan yang sedang berlangsung, muncul kartu status melayang di bagian bawah layar untuk memantau perjalanan barang dan jarak kurir secara real-time.

### B. Alur 1: ECO-SCAN Box (Terintegrasi di Aplikasi Mobile)
Interaksi antara ponsel pengguna dan layar mesin fisik berlangsung dalam hitungan detik:
1. **Instant QR Account & Scanner**: Pengguna menekan kartu "Setor Kecil". Layar menampilkan QR Code Akun Unik (beserta kode ID pengguna seperti `USR-8829`) untuk dipindai oleh pemindai mesin kiosk (atau opsi memindai QR layar mesin), memastikan otentikasi akun tanpa perlu login manual di mesin fisik.
2. **Live Sync Screen**: Layar ponsel berubah menjadi tampilan status aktif (*"Terhubung ke Mesin #04"*). Kompartemen mesin terbuka otomatis dan pengguna cukup memasukkan barang.
3. **Instant AI & Weight Feedback**: Saat AI mesin memindai jenis barang dan menimbangnya secara otomatis, layar ponsel menampilkan animasi proses secara langsung.
4. **Digital Receipt & Points**: Begitu kompartemen mengunci kembali, layar ponsel menampilkan rincian barang yang disetor, total berat, dan penambahan poin instan dengan efek visual yang memuaskan.

### C. Alur 2: ECO-SCAN Pickup — Alur 3 Langkah (Terintegrasi di Aplikasi Mobile)
Dirancang dengan indikator progres (*Langkah 1 dari 3* hingga *Langkah 3 dari 3*) untuk menghilangkan kerumitan mengurus barang elektronik besar:
1. **Langkah 1 dari 3 – Guided Camera Viewfinder & Quick Input**:
   - Pengguna dipandu mengambil 2–3 foto barang dari berbagai sudut melalui bingkai panduan (*viewfinder*) di layar dengan tips pencahayaan ringkas.
   - Pengguna cukup mengetuk pilihan cepat (*chips*) untuk kondisi barang (*Menyala, Rusak Ringan, Mati Total*) dan perkiraan merek tanpa mengetik panjang.
2. **Langkah 2 dari 3 – AI Classification & Safety Alert Card**:
   - Menampilkan foto barang beserta hasil identifikasi AI (contoh: Televisi Tabung / CRT atau Kulkas 2 Pintu), estimasi dimensi/berat, dan potensi poin.
   - **High-Contrast Safety Banner**: Jika barang mengandung komponen berisiko (refrigeran freon, timbal tabung CRT, baterai Li-ion besar), muncul kotak peringatan kuning lembut dengan ikon tegas: *"Peringatan Keselamatan: Mengandung komponen berisiko. Jangan dibongkar sendiri!"*
3. **Langkah 3 dari 3 – Fulfillment Schedule & Auto-Generated QR Label**:
   - **Metode Penyerahan**: Penjemputan ke Rumah, Antar ke Drop Point Besar, atau Tukar Tambah / Donasi.
   - **Jadwal & Alamat**: Memilih slot tanggal, jam penjemputan, serta mengonfirmasi titik alamat rumah.
   - **Auto-Generated QR Label**: Setelah konfirmasi, sistem langsung membuat QR Code unik di layar aplikasi. Pengguna dapat mengunduh label siap cetak atau menyalin kode uniknya pada kertas untuk ditempelkan pada fisik barang sebelum dipindai kurir saat penjemputan.

### D. Unified QR Traceability (Lacak Perjalanan Barang)
Satu tab khusus (**"Aktivitas"**) di navigasi bawah yang mencatat seluruh riwayat penyetoran kecil maupun penjemputan besar:
- **Visual Timeline (Stepper)**: Menampilkan status perjalanan barang besar layaknya melacak paket ekspedisi (*QR Dibuat & Ditempel -> Dipindai & Dijemput Kurir -> Tiba di Fasilitas Resmi -> Selesai Didaur Ulang*).
- **Chain-of-Custody Metadata & Sertifikat Digital**: Mencatat stempel waktu, lokasi GPS, berat aktual saat dipindai petugas, serta menyediakan tombol unduh **Sertifikat Daur Ulang Digital** setelah barang selesai diproses.

---

## 4. Partner & Logistics Web Dashboard (Supporting Ecosystem)
- **Live Pickup Map**: Peta interaktif yang menampilkan permintaan penjemputan barang besar beserta estimasi volume dan berat untuk penentuan kapasitas kendaraan angkut.
- **Smart Route Clustering**: Pengelompokan titik penjemputan otomatis dalam satu area agar satu armada truk dapat mengambil beberapa barang sekaligus secara efisien.
- **Material Recovery Insights**: Laporan analitik jenis e-waste terbanyak dan estimasi material berharga (tembaga, plastik, logam) yang berhasil diselamatkan dari jalur informal.

---

## 5. UI Design System & Accessibility Standards
- **Navigation Pattern**: Bottom Navigation Bar dengan maksimal 4 tab utama (*Beranda, Aktivitas, Edukasi, Akun/Poin*) agar tidak membingungkan pengguna awam.
- **Touch Target & Thumb-Friendly CTA**: Seluruh tombol interaktif memiliki ukuran minimal `48x48 dp`, dengan tombol aksi utama (*Primary CTA*) berbentuk pill-shape di area bawah layar agar mudah dijangkau ibu jari.
- **Color System**:
  - *Primary Action*: Forest Green (`#1E8E3E`) – Memberikan kesan ramah lingkungan yang tenang dan terpercaya.
  - *Background*: Clean White (`#FFFFFF`) & Soft Surface (`#F8F9FA`) dengan sudut kartu membulat (16px) untuk keterbacaan maksimal.
  - *Safety Warning*: Soft Amber Container (`#FEF7E0`) dengan teks gelap (`#B06000`) untuk peringatan penanganan barang berbahaya.
- **Typography**: Google Sans / Plus Jakarta Sans untuk judul dan angka poin, dipadukan dengan Roboto Flex untuk teks deskripsi agar mudah dibaca di berbagai ukuran layar ponsel.

---

## 6. Success Metrics (Usability & Adoption KPIs)
- **First-Time Usability**: Pengguna baru mampu membedakan dan memilih jalur barang kecil vs. barang besar di layar utama dalam waktu `< 5 detik`.
- **End-to-End Pickup Completion**: `> 92%` pengguna berhasil menyelesaikan alur 3 langkah tanpa drop-off.
- **Kiosk Pairing Speed**: Proses koneksi aplikasi mobile ke mesin ECO-SCAN Box melalui pemindaian QR selesai dalam waktu `< 10 detik` (total transaksi `< 45 detik`).
- **Safety Awareness Recognition**: `100%` pengguna mengenali instruksi *"Jangan dibongkar sendiri"* pada kartu hasil deteksi perangkat berbahaya.
- **Logistics Route Efficiency**: Pengelompokan rute pada dashboard mitra menggabungkan minimal `3–5 titik` penjemputan dalam satu klaster rute.
