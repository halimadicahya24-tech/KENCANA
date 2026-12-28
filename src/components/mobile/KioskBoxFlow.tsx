"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Bluetooth,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  DoorOpen,
  Flashlight,
  Lock,
  MapPin,
  Navigation,
  Plus,
  QrCode,
  Scale,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { KIOSK_LOCATIONS, KIOSK_SAMPLE_DEPOSITS } from "@/data/mockData";
import { ActivityRecord, KioskLocation, KioskScannedItem } from "@/types/ecoscan";

interface KioskBoxFlowProps {
  userId: string;
  onClose: () => void;
  onCompleteDeposit: (record: ActivityRecord) => void;
}

type KioskStep = "map" | "scan" | "live-sync" | "ai-result";

const KIOSK_FILTERS = ["Semua", "< 1 km", "Buka 24 Jam", "Kompartemen Kosong"] as const;

export function KioskBoxFlow({
  userId,
  onClose,
  onCompleteDeposit,
}: KioskBoxFlowProps) {
  const [step, setStep] = useState<KioskStep>("map");
  const [activeFilter, setActiveFilter] = useState<string>("Semua");
  const [selectedKiosk, setSelectedKiosk] = useState<KioskLocation>(KIOSK_LOCATIONS[0]);
  const [otpDigits, setOtpDigits] = useState<string[]>(["8", "4", "2", "9", "0", "1"]);
  const [flashOn, setFlashOn] = useState(false);
  const [droppedItems, setDroppedItems] = useState<KioskScannedItem[]>([
    KIOSK_SAMPLE_DEPOSITS[0],
    KIOSK_SAMPLE_DEPOSITS[1],
  ]);
  const [analyzing, setAnalyzing] = useState(false);

  const totalGrams = droppedItems.reduce((sum, item) => sum + item.weightGrams, 0);
  const totalKg = (totalGrams / 1000).toFixed(2);
  const totalPoints = droppedItems.reduce((sum, item) => sum + item.points, 0);

  useEffect(() => {
    if (!analyzing) return;
    const t = setTimeout(() => {
      setAnalyzing(false);
      setStep("ai-result");
    }, 1100);
    return () => clearTimeout(t);
  }, [analyzing]);

  const handleDigitChange = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, "").slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[idx] = digit;
      return next;
    });
  };

  const handleToggleItem = (item: KioskScannedItem) => {
    setDroppedItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      if (exists) {
        return prev.length > 1 ? prev.filter((i) => i.id !== item.id) : prev;
      }
      return [...prev, item];
    });
  };

  const handleSaveReceipt = () => {
    const nowId = `KSK-2026-${Math.floor(100 + Math.random() * 899)}`;
    const record: ActivityRecord = {
      id: nowId,
      qrCode: `BOX-04-${nowId}`,
      title:
        droppedItems.length === 1
          ? droppedItems[0].name
          : `${droppedItems[0].name} + ${droppedItems.length - 1} lainnya`,
      category: "box",
      brand: "Grade A E-Waste Logam",
      statusText: "Poin Instan Cair • Terverifikasi Kiosk",
      statusBadge: "done",
      estimatedWeightKg: Number(totalKg),
      actualWeightKg: Number(totalKg),
      pointsEarned: totalPoints,
      createdAt: "Baru saja",
      gpsLocation: selectedKiosk.address,
      facilityName: "Pusat Pemilahan Resmi KLHK",
      certificateId: `CERT-${nowId}`,
      steps: [
        {
          label: "QR & Kode Kiosk Terverifikasi",
          timestamp: "Baru saja",
          detail: `${selectedKiosk.name} • ID ${userId}`,
          status: "done",
        },
        {
          label: "Analisis AI & Timbangan Load Cell",
          timestamp: "Baru saja",
          detail: `${totalKg} kg (${droppedItems.length} item) • +${totalPoints} EcoPoin`,
          status: "done",
        },
        {
          label: "Kompartemen A-02 Terkunci Aman",
          timestamp: "Baru saja",
          detail: "Lolos deteksi bahaya & tersimpan di kaset anti-panas",
          status: "done",
        },
        {
          label: "Siap Diambil Armada Daur Ulang",
          detail: "Terjadwal pengosongan harian oleh mitra resmi",
          status: "active",
        },
      ],
    };
    onCompleteDeposit(record);
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F8F9FA]">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E8EAED] bg-white px-4 py-3">
        <button
          type="button"
          onClick={() => {
            if (step === "map") onClose();
            else if (step === "scan") setStep("map");
            else if (step === "live-sync") setStep("scan");
            else onClose();
          }}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[#191C1B] transition hover:bg-[#F1F3F4]"
          aria-label="Kembali"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <p className="text-[11px] font-bold tracking-wide text-[#1E8E3E] uppercase">
            KENCANA Box
          </p>
          <h1 className="text-sm font-bold text-[#191C1B]">
            {step === "map" && "Lokasi Kios & Rute"}
            {step === "scan" && "Pindai Barcode Kios"}
            {step === "live-sync" && "Loker Terbuka & Timbang"}
            {step === "ai-result" && "Analisis Sensor & Validasi Poin"}
          </h1>
        </div>
        <div className="w-11 text-right text-[11px] font-bold text-[#5F6368]">
          {step === "map" ? "BK_1" : step === "scan" ? "BK_2" : "BK_3"}
        </div>
      </header>

      <div className="flex-1 space-y-4 p-4 pb-10">
        {/* SCREEN 1: Peta Lokasi & Rute Otomatis Kiosk Box */}
        {step === "map" && (
          <>
            {/* Filter Chips */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {KIOSK_FILTERS.map((f) => {
                const active = activeFilter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setActiveFilter(f)}
                    className={`min-h-[36px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#1E8E3E] text-white"
                        : "border border-[#E8EAED] bg-white text-[#5F6368]"
                    }`}
                  >
                    {f}
                  </button>
                );
              })}
            </div>

            {/* Interactive Map Canvas */}
            <div className="relative h-64 overflow-hidden rounded-2xl border border-[#E8EAED] bg-[#E9F1EC]">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                <path d="M 10 25 L 90 25 M 15 60 L 88 60 M 32 5 L 32 95 M 65 5 L 65 95" stroke="#D3E2D8" strokeWidth="1.5" fill="none" />
                {/* Active Route Line */}
                <path d="M 28 74 L 32 60 L 65 60 L 65 38" stroke="#1E8E3E" strokeWidth="2.2" strokeDasharray="3 2" fill="none" />
              </svg>

              <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#191C1B] shadow-xs">
                Jl. M.H. Thamrin • Bundaran HI
              </span>

              {/* User Location Dot */}
              <div className="absolute top-[72%] left-[26%] -translate-x-1/2 -translate-y-1/2">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#191C1B] text-white shadow-md ring-4 ring-white">
                  <Navigation className="h-3 w-3" />
                </div>
              </div>

              {/* Kiosk Pins */}
              {[
                { kiosk: KIOSK_LOCATIONS[0], label: "#04 GI", x: "65%", y: "36%" },
                { kiosk: KIOSK_LOCATIONS[1], label: "#09 MRT", x: "42%", y: "24%" },
                { kiosk: KIOSK_LOCATIONS[2], label: "#12 PS", x: "22%", y: "44%" },
              ].map((pin) => {
                const isSel = selectedKiosk.id === pin.kiosk.id;
                return (
                  <button
                    key={pin.kiosk.id}
                    type="button"
                    onClick={() => setSelectedKiosk(pin.kiosk)}
                    style={{ left: pin.x, top: pin.y }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-md transition ${
                      isSel
                        ? "z-20 scale-110 bg-[#1E8E3E] text-white ring-3 ring-[#CEEAD6]"
                        : "z-10 bg-white text-[#191C1B]"
                    }`}
                  >
                    {pin.label}
                  </button>
                );
              })}

              {/* Route Banner Overlay */}
              <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-xl bg-white/95 px-3 py-2 text-xs shadow-sm backdrop-blur-xs">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#CEEAD6] text-[#0C5223]">
                    <Navigation className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="font-bold text-[#191C1B]">Rute Aktif • 4 mnt (350m)</p>
                    <p className="text-[10px] text-[#5F6368]">Melalui Jl. M.H. Thamrin • Lancar</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#CEEAD6] px-2 py-0.5 text-[10px] font-bold text-[#0C5223]">
                  Tercepat
                </span>
              </div>
            </div>

            {/* Selected Kiosk Bottom Detail Card */}
            <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#CEEAD6] px-2.5 py-0.5 text-[10px] font-bold text-[#0C5223]">
                    <Bluetooth className="h-3 w-3" />
                    KENCANA Smart Kiosk
                  </span>
                  <h2 className="mt-1.5 text-base font-bold text-[#191C1B]">
                    {selectedKiosk.name}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[#5F6368]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1E8E3E]" />
                    <span>{selectedKiosk.address}</span>
                  </p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#F8F9FA] p-2.5 text-xs">
                  <p className="text-[10px] text-[#5F6368]">Kapasitas Slot</p>
                  <p className="mt-0.5 font-bold text-[#1E8E3E]">12 slot kosong</p>
                </div>
                <div className="rounded-xl bg-[#F8F9FA] p-2.5 text-xs">
                  <div className="flex items-center gap-1 text-[10px] text-[#5F6368]">
                    <Clock className="h-3 w-3" />
                    <span>Jam Operasional</span>
                  </div>
                  <p className="mt-0.5 font-bold text-[#191C1B]">10:00 – 22:00 WIB</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {selectedKiosk.availableSlots.map((slot) => (
                  <span
                    key={slot}
                    className="rounded-full border border-[#E8EAED] bg-[#F8F9FA] px-2.5 py-1 text-[11px] font-medium text-[#191C1B]"
                  >
                    {slot}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setStep("scan")}
                className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333] active:scale-[0.98]"
              >
                <QrCode className="h-4 w-4" />
                <span>Pilih Kiosk & Pindai QR</span>
              </button>
            </section>
          </>
        )}

        {/* SCREEN 2: Scan QR / Masukkan Kode Kiosk */}
        {step === "scan" && (
          <>
            {/* Scanner Viewfinder */}
            <section className="overflow-hidden rounded-2xl border border-[#E8EAED] bg-[#191C1B] text-white">
              <div className="relative flex flex-col items-center justify-center px-4 py-6 text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E8E3E]/25 px-3 py-1 text-[11px] font-bold text-[#8FFA9B]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#8FFA9B]" />
                  Terhubung ke {selectedKiosk.name.split("•")[0].trim()}
                </span>
                <p className="mt-2 text-xs text-white/80">
                  Arahkan kamera ke QR dinamis di layar mesin (berganti tiap 30 detik)
                </p>

                <div className="relative mt-4 flex h-44 w-44 items-center justify-center rounded-2xl border-2 border-[#8FFA9B] bg-white p-3">
                  <QrCodeSvg value={`KIOSK-${selectedKiosk.code}-${userId}`} size={136} />
                  <div className="animate-scan-beam absolute right-2 left-2 top-2 h-0.5 bg-[#1E8E3E] shadow-[0_0_8px_#1E8E3E]" />
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFlashOn((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      flashOn ? "bg-[#FEF7E0] text-[#B06000]" : "bg-white/10 text-white"
                    }`}
                  >
                    <Flashlight className="h-3.5 w-3.5" />
                    <span>{flashOn ? "Senter Aktif" : "Senter Sensor"}</span>
                  </button>
                  <span className="rounded-full bg-white/10 px-3 py-1.5 font-mono text-[11px] text-[#8FFA9B]">
                    ID: {userId}
                  </span>
                </div>
              </div>
            </section>

            {/* 6-Digit Alternative Kiosk Code */}
            <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-[#191C1B]">
                  Atau Masukkan 6 Digit Kode Kiosk
                </h2>
                <button
                  type="button"
                  onClick={() => setOtpDigits(["", "", "", "", "", ""])}
                  className="text-[11px] font-semibold text-[#1E8E3E]"
                >
                  Hapus Semua
                </button>
              </div>
              <p className="mt-0.5 text-[11px] text-[#5F6368]">
                Ketik 6 digit kode di sudut kanan atas layar kiosk jika kamera sulit fokus.
              </p>

              <div className="mt-3 grid grid-cols-6 gap-2">
                {otpDigits.map((d, idx) => (
                  <input
                    key={idx}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={d}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    className="h-12 w-full rounded-xl border border-[#E8EAED] bg-[#F8F9FA] text-center font-mono text-lg font-bold text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                  />
                ))}
              </div>

              <div className="mt-3 rounded-xl bg-[#FEF7E0] px-3 py-2 text-[11px] text-[#6D3900]">
                Pastikan lampu indikator pada pintu box kiosk menyala hijau sebelum memasukkan perangkat.
              </div>

              <button
                type="button"
                onClick={() => setStep("live-sync")}
                className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333]"
              >
                <ScanLine className="h-4 w-4" />
                <span>Verifikasi & Buka Kompartemen</span>
              </button>
              <p className="mt-2 flex items-center justify-center gap-1 text-[10px] text-[#5F6368]">
                <Lock className="h-3 w-3" />
                <span>Sesi enkripsi aman via Smart Eco-IoT Protocol</span>
              </p>
            </section>
          </>
        )}

        {/* SCREEN 3: Live Sync & Drop-in */}
        {step === "live-sync" && (
          <section className="md3-elevation-1 rounded-2xl border border-[#1E8E3E]/30 bg-white p-5">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1E8E3E] text-white">
                <DoorOpen className="h-8 w-8" />
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#CEEAD6] px-3 py-1 text-xs font-bold text-[#0C5223]">
                Kompartemen A-02 Terbuka Otomatis
              </span>
              <h2 className="mt-2.5 text-base font-bold text-[#191C1B]">
                Masukkan Perangkat Kecil Anda
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#5F6368]">
                Silakan masukkan perangkat ke dalam loker yang menyala hijau, lalu
                tutup pintu untuk memulai penimbangan &amp; pemindaian AI.
              </p>
            </div>

            <button
              type="button"
              disabled={analyzing}
              onClick={() => setAnalyzing(true)}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333] disabled:opacity-70"
            >
              <Cpu className="h-4 w-4" />
              <span>{analyzing ? "Menganalisis Sensor AI..." : "Tutup Pintu & Lihat Hasil AI"}</span>
            </button>
          </section>
        )}

        {/* SCREEN 4: Kiosk Box - Hasil Analisis AI */}
        {step === "ai-result" && (
          <div className="space-y-4">
            <section className="md3-elevation-1 rounded-2xl border border-[#1E8E3E]/30 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CEEAD6] px-3 py-1 text-xs font-bold text-[#0C5223]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1E8E3E]" />
                  Analisis AI & Penimbangan • Selesai 100%
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5F6368]">
                  <Lock className="h-3.5 w-3.5 text-[#1E8E3E]" />
                  A-02 Terkunci
                </span>
              </div>

              <p className="mt-2 text-xs text-[#5F6368]">{selectedKiosk.name}</p>

              {/* Highlight Metrics */}
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#F8F9FA] p-3">
                  <div className="flex items-center gap-1 text-[11px] text-[#5F6368]">
                    <Scale className="h-3.5 w-3.5 text-[#1E8E3E]" />
                    <span>Total Berat</span>
                  </div>
                  <p className="mt-1 font-display tabular-nums text-xl font-extrabold text-[#191C1B]">
                    {totalKg} kg
                  </p>
                  <p className="text-[10px] text-[#5F6368]">Grade A E-Waste Logam</p>
                </div>
                <div className="rounded-xl bg-[#F2F7F3] p-3">
                  <div className="flex items-center gap-1 text-[11px] text-[#0C5223]">
                    <Sparkles className="h-3.5 w-3.5 text-[#1E8E3E]" />
                    <span>EcoPoin Siap Klaim</span>
                  </div>
                  <p className="mt-1 font-display tabular-nums text-xl font-extrabold text-[#1E8E3E]">
                    +{totalPoints} Poin
                  </p>
                  <p className="text-[10px] text-[#0C5223]">Load Cell Terverifikasi</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F8F9FA] px-3 py-2 text-[11px] text-[#5F6368]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#1E8E3E]" />
                  Vision 60 FPS & Spektrometri NIR
                </span>
                <span className="font-bold text-[#1E8E3E]">Terkalibrasi</span>
              </div>
            </section>

            {/* Rincian Komponen Terdeteksi */}
            <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4">
              <h3 className="text-sm font-bold text-[#191C1B]">
                Rincian Komponen Terdeteksi ({droppedItems.length} Jenis)
              </h3>
              <div className="mt-3 divide-y divide-[#E8EAED]">
                {droppedItems.map((item, idx) => (
                  <div key={item.id} className="flex items-start justify-between py-2.5 text-xs">
                    <div className="pr-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#191C1B]">{item.name}</span>
                        <span className="rounded-full bg-[#CEEAD6] px-2 py-0.5 text-[10px] font-bold text-[#0C5223]">
                          {idx === 0 ? "99.2%" : idx === 1 ? "97.8%" : "96.5%"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#5F6368]">{item.materialNote}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-display tabular-nums font-bold text-[#1E8E3E]">
                        +{item.points} Poin
                      </p>
                      <p className="text-[11px] text-[#5F6368]">{item.weightGrams} g</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <button
              type="button"
              onClick={handleSaveReceipt}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333] active:scale-[0.98]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Klaim +{totalPoints} Poin & Simpan Struk</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
