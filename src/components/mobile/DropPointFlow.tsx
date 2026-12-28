"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Leaf,
  MapPin,
  Navigation,
  QrCode,
  Scale,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
} from "lucide-react";
import { ActivityRecord, LargeAppliancePreset } from "@/types/ecoscan";

interface DropPointFlowProps {
  preset: LargeAppliancePreset;
  brand: string;
  currentPoints: number;
  onBack: () => void;
  onComplete: (record: ActivityRecord) => void;
}

const DROP_POINTS = [
  {
    id: "dp-08",
    code: "#08-TBT",
    name: "Kiosk Drop Point #08 - Tebet Eco-Center",
    address: "Jl. Tebet Barat Dalam Raya No. 14, Jakarta Selatan",
    distance: "320 m",
    eta: "3 mnt",
    hours: "08:00 - 18:00 WIB",
    x: "64%",
    y: "44%",
  },
  {
    id: "dp-02",
    code: "#02-FXS",
    name: "Drop Point #02 - Hub FX Sudirman",
    address: "Jl. Jend. Sudirman, Senayan, Jakarta Pusat",
    distance: "1,8 km",
    eta: "9 mnt",
    hours: "10:00 - 21:00 WIB",
    x: "28%",
    y: "62%",
  },
];

export function DropPointFlow({
  preset,
  brand,
  currentPoints,
  onBack,
  onComplete,
}: DropPointFlowProps) {
  const [step, setStep] = useState<"map" | "scan" | "done">("map");
  const [selectedDp, setSelectedDp] = useState(DROP_POINTS[0]);
  const [filter, setFilter] = useState("Semua");

  const earnedPoints = preset.potentialPoints + 50; // +50 bonus antar sendiri

  const handleFinish = () => {
    const id = `DRP-2026-${Math.floor(100 + Math.random() * 899)}`;
    const record: ActivityRecord = {
      id,
      qrCode: `DRP-${selectedDp.code.replace("#", "")}-${id.slice(-3)}`,
      title: preset.name,
      category: "pickup",
      brand,
      statusText: "Penyetoran Selesai di Drop Point",
      statusBadge: "done",
      estimatedWeightKg: preset.estimatedWeightKg,
      actualWeightKg: preset.estimatedWeightKg,
      pointsEarned: earnedPoints,
      createdAt: "Baru saja",
      gpsLocation: selectedDp.address,
      facilityName: selectedDp.name,
      fulfillmentMethod: "Antar ke Drop Point Besar",
      certificateId: `CERT-${id}`,
      steps: [
        {
          label: "Rute ke Drop Point Dipilih",
          timestamp: "Baru saja",
          detail: `${selectedDp.name} (${selectedDp.distance})`,
          status: "done",
        },
        {
          label: "Scan Barcode & Validasi Petugas",
          timestamp: "Baru saja",
          detail: `Stan ${selectedDp.code} • Berat terukur ${preset.estimatedWeightKg} kg`,
          status: "done",
        },
        {
          label: "Tersimpan di Rak Sortir Resmi",
          timestamp: "Baru saja",
          detail: "Terverifikasi aman untuk proses daur ulang",
          status: "done",
        },
        {
          label: "Selesai & Poin Cair",
          timestamp: "Baru saja",
          detail: `+${earnedPoints} Poin KENCANA masuk ke dompet`,
          status: "done",
        },
      ],
    };
    onComplete(record);
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F8F9FA]">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E8EAED] bg-white px-4 py-3">
        <button
          type="button"
          onClick={() => {
            if (step === "map") onBack();
            else if (step === "scan") setStep("map");
            else handleFinish();
          }}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[#191C1B] hover:bg-[#F1F3F4]"
          aria-label="Kembali"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <p className="text-[11px] font-bold text-[#00796B] uppercase">
            Drop Point Besar
          </p>
          <h1 className="text-sm font-bold text-[#191C1B]">
            {step === "map" && "Peta Rute Otomatis"}
            {step === "scan" && "Scan Barcode & Kode"}
            {step === "done" && "Konfirmasi & Selesai"}
          </h1>
        </div>
        <div className="w-11 text-right text-[11px] font-bold text-[#5F6368]">
          {step === "map" ? "1/3" : step === "scan" ? "2/3" : "3/3"}
        </div>
      </header>

      <div className="flex-1 space-y-4 p-4 pb-10">
        {/* SCREEN 1: Drop Point - Peta Rute Otomatis */}
        {step === "map" && (
          <>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {["Semua", "< 1 km", "Drop Point Petugas", "Buka Hari Ini"].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setFilter(chip)}
                  className={`min-h-[36px] shrink-0 rounded-full px-3.5 text-xs font-semibold transition ${
                    filter === chip
                      ? "bg-[#00796B] text-white"
                      : "border border-[#E8EAED] bg-white text-[#5F6368]"
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>

            <div className="relative h-60 overflow-hidden rounded-2xl border border-[#E8EAED] bg-[#EAF2EF]">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                <path d="M 8 30 L 92 30 M 10 68 L 90 68 M 35 10 L 35 90 M 64 10 L 64 90" stroke="#D1E3DD" strokeWidth="1.5" fill="none" />
                <path d="M 35 76 L 35 44 L 64 44" stroke="#00796B" strokeWidth="2.2" strokeDasharray="3 2" fill="none" />
              </svg>

              <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#191C1B] shadow-xs">
                Tebet Eco Park • Jl. Dr. Soepomo
              </span>

              {DROP_POINTS.map((dp) => (
                <button
                  key={dp.id}
                  type="button"
                  onClick={() => setSelectedDp(dp)}
                  style={{ left: dp.x, top: dp.y }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-md ${
                    selectedDp.id === dp.id
                      ? "z-20 scale-110 bg-[#00796B] text-white ring-3 ring-[#B2DFDB]"
                      : "z-10 bg-white text-[#191C1B]"
                  }`}
                >
                  {dp.code}
                </button>
              ))}

              <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-xl bg-white/95 px-3 py-2 text-xs shadow-sm">
                <div className="flex items-center gap-2">
                  <Navigation className="h-4 w-4 text-[#00796B]" />
                  <div>
                    <p className="font-bold text-[#191C1B]">Belok kanan ke Jl. Tebet Barat</p>
                    <p className="text-[10px] text-[#5F6368]">
                      120 m lagi • Rute tercepat {selectedDp.eta}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-[#00796B]">{selectedDp.distance}</span>
              </div>
            </div>

            <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#B2DFDB]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#004D40]">
                  <UserCheck className="h-3 w-3" />
                  Petugas Standby
                </span>
                <span className="text-xs font-bold text-[#00796B]">{selectedDp.distance}</span>
              </div>
              <h2 className="mt-1.5 text-base font-bold text-[#191C1B]">
                {selectedDp.name}
              </h2>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-[#5F6368]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00796B]" />
                <span>{selectedDp.address}</span>
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-[#1E8E3E]">
                <Clock className="h-3.5 w-3.5" />
                <span>Buka Sekarang • {selectedDp.hours}</span>
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-xl bg-[#F8F9FA] p-2 font-medium text-[#191C1B]">
                  Meja Penyerahan
                </div>
                <div className="rounded-xl bg-[#F8F9FA] p-2 font-medium text-[#191C1B]">
                  Timbangan Digital
                </div>
                <div className="rounded-xl bg-[#F8F9FA] p-2 font-medium text-[#191C1B]">
                  Rak Sortir
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep("scan")}
                className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#00796B] px-5 text-sm font-semibold text-white transition hover:bg-[#005047]"
              >
                <span>Pilih Drop Point ({selectedDp.distance})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </section>
          </>
        )}

        {/* SCREEN 2: Drop Point - Scan Barcode & Kode */}
        {step === "scan" && (
          <div className="space-y-4">
            <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CEEAD6] px-3 py-1 text-xs font-bold text-[#0C5223]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Terdeteksi AI: 98.4% Akurat
                </span>
                <span className="font-mono text-[11px] font-bold text-[#5F6368]">
                  Stan {selectedDp.code}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-center rounded-2xl border-2 border-dashed border-[#00796B]/40 bg-[#F8F9FA] p-5">
                <div className="text-center">
                  <ScanLine className="mx-auto h-10 w-10 text-[#00796B]" />
                  <p className="mt-2 text-xs font-bold text-[#191C1B]">
                    Barcode & Kode Serah Terima Terverifikasi
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#5F6368]">
                    Perangkat stabil & siap ditimbang petugas stan {selectedDp.code}
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2 rounded-xl bg-[#F8F9FA] p-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5F6368]">Perangkat</span>
                  <span className="font-bold text-[#191C1B]">{preset.name} ({brand})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F6368]">Bobot Timbangan Digital</span>
                  <span className="font-bold text-[#191C1B]">{preset.estimatedWeightKg} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F6368]">Total Poin (+50 Bonus Antar)</span>
                  <span className="font-bold text-[#1E8E3E]">+{earnedPoints} Poin</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep("done")}
                className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333]"
              >
                <QrCode className="h-4 w-4" />
                <span>Konfirmasi & Selesaikan Penyetoran</span>
              </button>
            </section>
          </div>
        )}

        {/* SCREEN 3: Drop Point - Konfirmasi & Selesai */}
        {step === "done" && (
          <div className="space-y-4">
            <section className="md3-elevation-2 rounded-2xl border border-[#1E8E3E]/30 bg-white p-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1E8E3E] text-white">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#CEEAD6] px-3 py-1 text-xs font-bold text-[#0C5223]">
                <Leaf className="h-3.5 w-3.5" />
                Siklus Daur Ulang Dimulai
              </span>
              <h2 className="mt-2 text-lg font-bold text-[#191C1B]">
                Penyetoran Berhasil & Selesai!
              </h2>
              <p className="mt-1 text-xs text-[#5F6368]">
                Terima kasih telah menjaga kelestarian bumi melalui penyetoran resmi.
              </p>

              <div className="mt-4 rounded-2xl bg-[#F2F7F3] p-4">
                <p className="text-[11px] font-bold text-[#0C5223] uppercase">
                  Poin Reward Bertambah • Langsung Aktif
                </p>
                <p className="mt-1 font-display tabular-nums text-3xl font-extrabold text-[#1E8E3E]">
                  +{earnedPoints} Poin
                </p>
                <p className="mt-1 text-xs text-[#444746]">
                  Saldo dompet saat ini:{" "}
                  <strong>{(currentPoints + earnedPoints).toLocaleString("id-ID")} Poin</strong>
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl border border-[#E8EAED] bg-[#F8F9FA] px-3.5 py-2.5 text-left text-xs">
                <div>
                  <p className="text-[10px] font-bold text-[#00796B] uppercase">
                    Dampak Lingkungan Riil
                  </p>
                  <p className="font-semibold text-[#191C1B]">
                    Mengurangi emisi ~{(preset.estimatedWeightKg * 0.68).toFixed(2)} kg CO2e
                  </p>
                </div>
                <ShieldCheck className="h-5 w-5 text-[#1E8E3E]" />
              </div>
            </section>

            <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4 text-xs">
              <div className="flex items-center gap-2 font-bold text-[#191C1B]">
                <Store className="h-4 w-4 text-[#00796B]" />
                <span>Validasi Petugas & Stan {selectedDp.code}</span>
              </div>
              <div className="mt-2.5 space-y-1.5 text-[#5F6368]">
                <p>
                  <strong>Lokasi:</strong> {selectedDp.name}
                </p>
                <p>
                  <strong>Status Penyimpanan:</strong> Tersimpan Aman di Meja Sortir
                </p>
                <p className="flex items-center gap-1">
                  <Scale className="h-3.5 w-3.5 text-[#1E8E3E]" />
                  <span>
                    <strong>Total Berat:</strong> {preset.estimatedWeightKg} kg terselamatkan
                  </span>
                </p>
              </div>
            </section>

            <button
              type="button"
              onClick={handleFinish}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333]"
            >
              <span>Selesai & Lihat di Aktivitas</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
