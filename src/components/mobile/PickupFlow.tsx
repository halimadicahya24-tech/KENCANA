"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Crosshair,
  Home,
  Layers,
  Lightbulb,
  MapPin,
  MessageSquare,
  Navigation,
  PackageCheck,
  Phone,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Truck,
  Users,
  X,
} from "lucide-react";
import { DropPointFlow } from "@/components/mobile/DropPointFlow";
import { LARGE_APPLIANCE_PRESETS, USER_PROFILE } from "@/data/mockData";
import {
  ActivityRecord,
  DeviceCondition,
  FulfillmentMethod,
  LargeAppliancePreset,
} from "@/types/ecoscan";

interface PickupFlowProps {
  userName: string;
  userAddress: string;
  currentPoints: number;
  initialPresetId?: string;
  onClose: () => void;
  onConfirmPickup: (record: ActivityRecord) => void;
}

const PHOTO_SLOTS = [
  { id: "front", label: "Tampak Depan", hint: "Seluruh bodi terlihat jelas" },
  { id: "side", label: "Samping / Kabel", hint: "Tunjukkan ketebalan & kabel" },
  { id: "label", label: "Label Belakang", hint: "Opsional: stiker tipe/daya" },
];

const SCHEDULE_SLOTS = [
  "Hari ini • 14:00 – 16:00 WIB",
  "Besok • 09:00 – 12:00 WIB",
  "Besok • 13:00 – 16:00 WIB",
];

const FULFILLMENT_OPTIONS: {
  id: FulfillmentMethod;
  title: string;
  subtitle: string;
  badge: string;
  icon: "home" | "drop" | "swap";
}[] = [
  {
    id: "Penjemputan ke Rumah",
    title: "Penjemputan ke Rumah",
    subtitle: "Kurir resmi datang langsung & mengangkut barang dari rumah Anda.",
    badge: "Gratis • Paling Populer",
    icon: "home",
  },
  {
    id: "Antar ke Drop Point Besar",
    title: "Antar ke Drop Point Besar",
    subtitle: "Serahkan langsung ke fasilitas mitra terdekat (+50 bonus poin).",
    badge: "Bonus +50 Poin",
    icon: "drop",
  },
  {
    id: "Tukar Tambah / Donasi",
    title: "Tukar Tambah / Donasi",
    subtitle: "Ubah nilai perangkat layak pakai menjadi voucher belanja atau donasi.",
    badge: "Evaluasi Mitra",
    icon: "swap",
  },
];

export function PickupFlow({
  userAddress,
  currentPoints,
  initialPresetId,
  onClose,
  onConfirmPickup,
}: PickupFlowProps) {
  const matchedPreset =
    LARGE_APPLIANCE_PRESETS.find((p) => p.id === initialPresetId) ||
    LARGE_APPLIANCE_PRESETS[0];
  // When arriving from KCN/Beranda/SCAN (DeteksiBesar), go directly to BB_1 (SafetyWarningAlert + Jadwal & CariDriver)
  const [step, setStep] = useState<1 | 2 | 3>(initialPresetId ? 3 : 1);
  const [selectedPreset, setSelectedPreset] = useState<LargeAppliancePreset>(
    matchedPreset
  );
  const [capturedAngles, setCapturedAngles] = useState<string[]>(["front", "side"]);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [condition, setCondition] = useState<DeviceCondition>("Mati Total");
  const [brand, setBrand] = useState<string>("Polytron");
  const [safetyAck, setSafetyAck] = useState<boolean>(false);

  const [fulfillment, setFulfillment] =
    useState<FulfillmentMethod>("Penjemputan ke Rumah");
  const [scheduleSlot, setScheduleSlot] = useState<string>(SCHEDULE_SLOTS[1]);
  const [address, setAddress] = useState<string>(userAddress || USER_PROFILE.address);
  const [searchingFleet, setSearchingFleet] = useState<boolean>(
    Boolean(initialPresetId)
  );
  const [dropPointActive, setDropPointActive] = useState<boolean>(false);
  const [confirmedQr, setConfirmedQr] = useState<{
    id: string;
    qrCode: string;
  } | null>(null);

  // Auto-transition from BB_1 (Mencari Armada Pickup) to BB_2 (Driver Ditemukan)
  useEffect(() => {
    if (!searchingFleet) return;
    const timer = setTimeout(() => {
      const randNum = Math.floor(100 + Math.random() * 899);
      const shortTag = selectedPreset.id.toUpperCase().slice(0, 3);
      setSearchingFleet(false);
      setConfirmedQr({
        id: `PKP-2026-${randNum}`,
        qrCode: `ECO-${randNum}-${shortTag}`,
      });
    }, 1800);
    return () => clearTimeout(timer);
  }, [searchingFleet, selectedPreset.id]);

  const handleToggleAngle = (angleId: string) => {
    setCapturedAngles((prev) =>
      prev.includes(angleId)
        ? prev.length > 1
          ? prev.filter((a) => a !== angleId)
          : prev
        : [...prev, angleId]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPreview(url);
    if (!capturedAngles.includes("front")) {
      setCapturedAngles((prev) => [...prev, "front"]);
    }
  };

  const handleSelectPreset = (preset: LargeAppliancePreset) => {
    setSelectedPreset(preset);
    setBrand(preset.brands[0]);
  };

  const handleGenerateQr = () => {
    if (fulfillment === "Antar ke Drop Point Besar") {
      setDropPointActive(true);
      return;
    }
    setSearchingFleet(true);
  };

  const handleFinishAndTrack = () => {
    if (!confirmedQr) return;
    const extraBonus = fulfillment === "Antar ke Drop Point Besar" ? 50 : 0;
    const newRecord: ActivityRecord = {
      id: confirmedQr.id,
      qrCode: confirmedQr.qrCode,
      title: selectedPreset.name,
      category: "pickup",
      brand,
      condition,
      statusText:
        fulfillment === "Penjemputan ke Rumah"
          ? "QR Dibuat • Menunggu Kurir"
          : `${fulfillment} Terjadwal`,
      statusBadge: "process",
      estimatedWeightKg: selectedPreset.estimatedWeightKg,
      pointsEarned: selectedPreset.potentialPoints + extraBonus,
      createdAt: "Baru saja",
      gpsLocation: `-6.2615, 106.8106 (${address})`,
      courierName: "Pak Budi Santoso",
      fleetCode: "Armada B-1204-ECO",
      distanceKm: 2.4,
      etaMinutes: 25,
      facilityName: "Fasilitas Daur Ulang Resmi PT Eco-Cycle Bekasi",
      fulfillmentMethod: fulfillment,
      scheduleSlot,
      hasHazard: selectedPreset.hasHazard,
      hazardSummary: selectedPreset.hazardComponents.join(", "),
      steps: [
        {
          label: "QR Dibuat & Ditempel",
          timestamp: "Baru saja",
          detail: `Kode ${confirmedQr.qrCode} siap ditempel pada fisik barang`,
          status: "done",
        },
        {
          label: "Dipindai & Dijemput Kurir",
          timestamp: `Jadwal: ${scheduleSlot}`,
          detail: "Kurir akan memindai label QR di lokasi Anda",
          status: "active",
        },
        {
          label: "Tiba di Fasilitas Resmi",
          detail: "Menunggu konfirmasi penerimaan di PT Eco-Cycle",
          status: "pending",
        },
        {
          label: "Selesai Didaur Ulang",
          detail: "Penerbitan Sertifikat Daur Ulang Digital & pencairan poin",
          status: "pending",
        },
      ],
    };
    onConfirmPickup(newRecord);
  };

  if (dropPointActive) {
    return (
      <DropPointFlow
        preset={selectedPreset}
        brand={brand}
        currentPoints={currentPoints}
        onBack={() => setDropPointActive(false)}
        onComplete={onConfirmPickup}
      />
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-[#F8F9FA]">
      {/* Sticky Top App Bar + 3-Step Indicator */}
      <header className="sticky top-0 z-20 border-b border-[#E0E2EC] bg-white px-4 pt-3 pb-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (confirmedQr) {
                handleFinishAndTrack();
              } else if (step > 1) {
                setStep((prev) => (prev - 1) as 1 | 2 | 3);
              } else {
                onClose();
              }
            }}
            className="flex h-12 w-12 items-center justify-center rounded-full text-[#191C1B] transition hover:bg-[#F1F3F4]"
            aria-label="Kembali"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="text-center">
            <h1 className="text-sm font-bold text-[#191C1B]">
              {step === 1 && "Foto Barang & Kondisi"}
              {step === 2 && "Safety Warning & Verifikasi AI"}
              {step === 3 &&
                (searchingFleet || confirmedQr
                  ? "Live Tracking Jemput"
                  : "Jadwal & Konfirmasi Penjemputan")}
            </h1>
          </div>
          <div className="w-12" />
        </div>

        {/* Clean Progress Bar */}
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                idx <= step ? "bg-[#1E8E3E]" : "bg-[#E0E2EC]"
              }`}
            />
          ))}
        </div>
      </header>

      <div className="flex-1 space-y-4 p-4 pb-10">
        {/* STEP 1 OF 3: Guided Camera Viewfinder & Quick Input */}
        {step === 1 && (
          <>
            {/* Guided Viewfinder */}
            <section className="md3-elevation-1 overflow-hidden rounded-2xl border border-[#E0E2EC] bg-[#191C1B] text-white">
              <div className="relative flex h-56 flex-col items-center justify-center p-4">
                {uploadedPreview ? (
                  <img
                    src={uploadedPreview}
                    alt="Pratinjau foto barang"
                    className="absolute inset-0 h-full w-full object-cover opacity-70"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-b from-[#1E2521] via-[#171C19] to-[#111513]" />
                )}

                {/* Framing Corners */}
                <div className="relative z-10 flex h-40 w-full max-w-[260px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#8FFA9B]/70 bg-black/25 p-3 text-center backdrop-blur-[1px]">
                  <Camera className="h-8 w-8 text-[#8FFA9B]" />
                  <p className="mt-2 text-xs font-semibold text-white">
                    {selectedPreset.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/80">
                    {capturedAngles.length} dari 3 sudut foto terpasang
                  </p>
                </div>

                {/* Lighting Tip Pill */}
                <div className="relative z-10 mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-[11px] text-[#FEF7E0]">
                  <Lightbulb className="h-3.5 w-3.5 text-[#FFB74D]" />
                  <span>Tips: Pastikan pencahayaan terang & seluruh unit masuk bingkai</span>
                </div>
              </div>

              {/* Photo Angle Slots + Upload Trigger */}
              <div className="bg-white p-3.5 text-[#191C1B]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">
                    Panduan Foto (2–3 Sudut)
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#CEEAD6] px-3 py-1.5 text-xs font-semibold text-[#0C5223] hover:brightness-95">
                    <Camera className="h-3.5 w-3.5" />
                    <span>Unggah Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {PHOTO_SLOTS.map((slot) => {
                    const active = capturedAngles.includes(slot.id);
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => handleToggleAngle(slot.id)}
                        className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border p-2 text-center transition ${
                          active
                            ? "border-[#1E8E3E] bg-[#F2F7F3] text-[#0C5223]"
                            : "border-dashed border-[#747775] bg-[#F8F9FA] text-[#444746]"
                        }`}
                      >
                        <div className="flex items-center gap-1 text-[11px] font-bold">
                          {active ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#1E8E3E]" />
                          ) : (
                            <Camera className="h-3.5 w-3.5" />
                          )}
                          <span>{slot.label}</span>
                        </div>
                        <span className="mt-0.5 text-[10px] opacity-80">
                          {active ? "Tersimpan" : "Ketuk foto"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Quick Select Barang (Simulates AI recognition from camera) */}
            <section className="md3-elevation-1 rounded-2xl border border-[#E0E2EC] bg-white p-4">
              <h2 className="text-sm font-bold text-[#191C1B]">
                Jenis Barang Elektronik Besar
              </h2>
              <p className="mt-0.5 text-xs text-[#444746]">
                Pilih barang yang sedang difoto (AI akan memverifikasi di langkah berikutnya):
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {LARGE_APPLIANCE_PRESETS.map((preset) => {
                  const selected = preset.id === selectedPreset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
                        selected
                          ? "bg-[#1E8E3E] text-white"
                          : "border border-[#E0E2EC] bg-[#F8F9FA] text-[#191C1B] hover:bg-[#ECEEEC]"
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      <span>{preset.shortName}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Input Chips: Condition */}
              <div className="mt-4 border-t border-[#E0E2EC]/70 pt-4">
                <h3 className="text-xs font-bold text-[#191C1B]">Kondisi Fisik Barang</h3>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    ["Menyala Normal", "Rusak Ringan", "Mati Total"] as DeviceCondition[]
                  ).map((cond) => {
                    const active = condition === cond;
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => setCondition(cond)}
                        className={`min-h-[48px] rounded-xl border px-2 text-xs font-semibold transition ${
                          active
                            ? "border-[#1E8E3E] bg-[#CEEAD6] text-[#0C5223]"
                            : "border-[#E0E2EC] bg-white text-[#444746]"
                        }`}
                      >
                        {cond}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Input Chips: Brand */}
              <div className="mt-4 border-t border-[#E0E2EC]/70 pt-4">
                <h3 className="text-xs font-bold text-[#191C1B]">Merek Perangkat</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedPreset.brands.map((b) => {
                    const active = brand === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBrand(b)}
                        className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold transition ${
                          active
                            ? "bg-[#191C1B] text-white"
                            : "border border-[#E0E2EC] bg-[#F8F9FA] text-[#444746]"
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333] active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Analisis AI & Cek Keselamatan</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* STEP 2 OF 3: AI Classification & Safety Alert Card */}
        {step === 2 && (
          <>
            {/* AI Classification Card */}
            <section className="md3-elevation-1 rounded-2xl border border-[#E0E2EC] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CEEAD6] px-3 py-1 text-xs font-bold text-[#0C5223]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Terdeteksi Vision AI • Akurasi {selectedPreset.aiConfidence}%</span>
                </span>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E8E3E]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Ubah</span>
                </button>
              </div>

              <div className="mt-3 rounded-xl bg-[#F8F9FA] p-3.5">
                <p className="text-[11px] font-medium text-[#444746]">
                  {selectedPreset.categoryLabel} • Merek {brand} • {condition}
                </p>
                <h2 className="mt-1 text-lg font-bold text-[#191C1B]">
                  {selectedPreset.name}
                </h2>
                <p className="mt-0.5 text-xs text-[#444746]">
                  Estimasi dimensi: {selectedPreset.dimensions} ({capturedAngles.length} foto terlampir)
                </p>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-[#E0E2EC] p-2.5">
                  <div className="flex items-center gap-1 text-[11px] text-[#444746]">
                    <Scale className="h-3.5 w-3.5 text-[#1E8E3E]" />
                    <span>Berat</span>
                  </div>
                  <p className="mt-1 font-display tabular-nums text-sm font-bold text-[#191C1B]">
                    ~{selectedPreset.estimatedWeightKg} kg
                  </p>
                </div>
                <div className="rounded-xl border border-[#E0E2EC] p-2.5">
                  <div className="flex items-center gap-1 text-[11px] text-[#444746]">
                    <Users className="h-3.5 w-3.5 text-[#00796B]" />
                    <span>Kurir</span>
                  </div>
                  <p className="mt-1 font-display tabular-nums text-sm font-bold text-[#191C1B]">
                    {selectedPreset.crewRequired} Personil
                  </p>
                </div>
                <div className="rounded-xl border border-[#1E8E3E]/30 bg-[#F2F7F3] p-2.5">
                  <div className="flex items-center gap-1 text-[11px] text-[#0C5223]">
                    <Sparkles className="h-3.5 w-3.5 text-[#1E8E3E]" />
                    <span>Potensi</span>
                  </div>
                  <p className="mt-1 font-display tabular-nums text-sm font-bold text-[#1E8E3E]">
                    +{selectedPreset.potentialPoints} Poin
                  </p>
                </div>
              </div>
            </section>

            {/* High-Contrast Safety Banner (Exact PRD Requirement) */}
            <section
              role="alert"
              className="md3-elevation-1 rounded-2xl border border-[#FEEFC3] bg-[#FEF7E0] p-4 text-[#B06000]"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B06000] text-white">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#8C4B00]">
                    Peringatan Keselamatan: Mengandung komponen berisiko. Jangan dibongkar sendiri!
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6D3900]">
                    Perangkat ini teridentifikasi memiliki{" "}
                    <strong>{selectedPreset.hazardComponents.join(", ")}</strong>.{" "}
                    {selectedPreset.hazardInstruction}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSafetyAck((prev) => !prev)}
                className="mt-3.5 flex min-h-[48px] w-full items-center gap-3 rounded-xl border border-[#B06000]/30 bg-white/80 px-3.5 text-left text-xs font-semibold text-[#6D3900] transition hover:bg-white"
              >
                <div
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                    safetyAck
                      ? "border-[#1E8E3E] bg-[#1E8E3E] text-white"
                      : "border-[#B06000] bg-white"
                  }`}
                >
                  {safetyAck && <Check className="h-3.5 w-3.5" />}
                </div>
                <span>
                  Saya mengerti dan memastikan barang dalam kondisi utuh (tidak dibongkar).
                </span>
              </button>
            </section>

            <button
              type="button"
              onClick={() => setStep(3)}
              disabled={!safetyAck}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Lanjut ke Jadwal & Label QR</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* STEP 3 OF 3 (BB_1): SafetyWarningAlert + Jadwal & Konfirmasi Penjemputan */}
        {step === 3 && !searchingFleet && !confirmedQr && (
          <>
            {/* SafetyWarningAlert[KCN/Beranda/SCAN/BB_1] */}
            <section
              role="alert"
              className="md3-elevation-1 rounded-2xl border border-[#FEEFC3] bg-[#FEF7E0] p-4 text-[#B06000]"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#B06000] text-white">
                  <AlertTriangle className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="text-xs font-extrabold text-[#8C4B00]">
                    Peringatan Keselamatan B3 ({selectedPreset.shortName})
                  </h2>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#6D3900]">
                    Mengandung{" "}
                    <strong>{selectedPreset.hazardComponents.join(", ")}</strong>.
                    Jangan dibongkar sendiri sebelum dijemput armada resmi!
                  </p>
                </div>
              </div>
            </section>

            {/* Metode Penyerahan */}
            <section className="md3-elevation-1 rounded-2xl border border-[#E0E2EC] bg-white p-4">
              <h2 className="text-sm font-bold text-[#191C1B]">Metode Penyerahan</h2>
              <div className="mt-3 space-y-2.5">
                {FULFILLMENT_OPTIONS.map((opt) => {
                  const selected = fulfillment === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFulfillment(opt.id)}
                      className={`flex min-h-[64px] w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? "border-[#1E8E3E] bg-[#F2F7F3]"
                          : "border-[#E0E2EC] bg-white hover:bg-[#F8F9FA]"
                      }`}
                    >
                      <div
                        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          selected
                            ? "bg-[#1E8E3E] text-white"
                            : "bg-[#F1F3F4] text-[#444746]"
                        }`}
                      >
                        {opt.icon === "home" && <Home className="h-5 w-5" />}
                        {opt.icon === "drop" && <Store className="h-5 w-5" />}
                        {opt.icon === "swap" && <PackageCheck className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="text-sm font-bold text-[#191C1B]">
                            {opt.title}
                          </span>
                          <span className="rounded-full bg-[#CEEAD6] px-2 py-0.5 text-[10px] font-bold text-[#0C5223]">
                            {opt.badge}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#444746]">{opt.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Jadwal & Alamat */}
            <section className="md3-elevation-1 rounded-2xl border border-[#E0E2EC] bg-white p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#1E8E3E]" />
                <h2 className="text-sm font-bold text-[#191C1B]">
                  Pilih Slot Tanggal & Jam
                </h2>
              </div>
              <div className="mt-2.5 space-y-2">
                {SCHEDULE_SLOTS.map((slot) => {
                  const active = scheduleSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setScheduleSlot(slot)}
                      className={`flex min-h-[48px] w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold transition ${
                        active
                          ? "border-[#1E8E3E] bg-[#CEEAD6] text-[#0C5223]"
                          : "border-[#E0E2EC] bg-[#F8F9FA] text-[#191C1B]"
                      }`}
                    >
                      <span>{slot}</span>
                      {active && <CheckCircle2 className="h-4 w-4 text-[#1E8E3E]" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 border-t border-[#E0E2EC]/70 pt-4">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#191C1B]">
                  <MapPin className="h-4 w-4 text-[#1E8E3E]" />
                  <span>Konfirmasi Titik Alamat</span>
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] p-3 text-xs text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                />
              </div>
            </section>

            <button
              type="button"
              onClick={handleGenerateQr}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333] active:scale-[0.98]"
            >
              <Truck className="h-4 w-4" />
              <span>Jadwal & Konfirmasi Penjemputan (Cari Driver)</span>
            </button>
          </>
        )}

        {/* STEP 3 SEARCHING: KCN/Beranda/SCAN/BB_1 (Gojek-style Map + Radar + Bottom Sheet) */}
        {step === 3 && searchingFleet && (
          <div className="-mx-4 -mt-4 flex flex-col">
            {/* Full-bleed Map Area with Radar */}
            <div className="relative h-72 w-full overflow-hidden bg-[#F2F4F1]">
              {/* Subtle Jakarta Map Grid & Roads */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <rect width="100" height="100" fill="#F4F5F2" />
                <path
                  d="M 0 32 L 100 28 M 0 68 L 100 72 M 26 0 L 22 100 M 72 0 L 76 100"
                  stroke="#E3E6E1"
                  strokeWidth="2.4"
                  fill="none"
                />
                <path
                  d="M 0 48 Q 45 52 100 44 M 48 0 L 52 100"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  fill="none"
                />
              </svg>

              {/* Floating Address Pill at Top of Map */}
              <div className="relative z-10 mx-4 mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#E8EAED] bg-white/95 px-3.5 py-2.5 shadow-sm backdrop-blur-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <Navigation className="h-4 w-4 shrink-0 text-[#006B29]" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#191C1B]">
                      {address}
                    </p>
                    <p className="text-[10px] text-[#5F6368]">
                      Titik Penjemputan • Jakarta Selatan
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FEF7E0] px-2 py-0.5 text-[10px] font-bold text-[#B06000]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B06000]" />
                  AKTIF
                </span>
              </div>

              {/* Concentric Green Radar Rings */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-6">
                <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-[#1E8E3E]/10">
                  <div className="flex h-30 w-30 items-center justify-center rounded-full bg-[#1E8E3E]/15">
                    <div className="animate-pulse-ring absolute h-28 w-28 rounded-full border-2 border-[#1E8E3E]/40" />
                    <div className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-[#006B29] text-white shadow-md">
                      <ArrowUp className="h-5 w-5" />
                    </div>
                  </div>
                  <span className="absolute top-6 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#006B29] shadow-sm">
                    ⚡ Pencarian diprioritaskan...
                  </span>
                </div>
              </div>

              {/* Map Recenter Button */}
              <div className="absolute right-3 bottom-8 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#191C1B] shadow-md">
                <Crosshair className="h-4 w-4" />
              </div>
            </div>

            {/* Gojek-style Bottom Sheet */}
            <div className="relative z-10 -mt-5 space-y-3.5 rounded-t-3xl bg-white p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
              <div className="mx-auto h-1 w-10 rounded-full bg-[#E0E2EC]" />

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#CEEAD6] text-[#006B29]">
                  <Truck className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold text-[#191C1B]">
                    Memprioritaskan pencarian armada...
                  </h2>
                  <p className="text-[11px] text-[#5F6368]">
                    Pesanan Anda berada di antrean terdepan
                  </p>
                </div>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E8EAED]">
                <div className="h-full w-2/3 animate-pulse rounded-full bg-[#006B29]" />
              </div>

              {/* Service & Item Card */}
              <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#5F6368]">
                    Layanan B3 & Elektronik
                  </span>
                  <span className="rounded-full bg-[#CEEAD6] px-2.5 py-0.5 text-[10px] font-bold text-[#0C5223]">
                    Prioritas Jemput
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs font-bold text-[#191C1B]">
                  <span>
                    {selectedPreset.shortName} ({selectedPreset.estimatedWeightKg} kg)
                  </span>
                  <span className="text-[#006B29]">Gratis Jemput</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-[#E8EAED] p-3">
                  <p className="text-[10px] text-[#5F6368]">Radius Pencarian</p>
                  <p className="mt-0.5 text-sm font-bold text-[#191C1B]">3.2 km</p>
                  <p className="mt-0.5 text-[10px] font-semibold text-[#006B29]">
                    4 Armada terdekat
                  </p>
                </div>
                <div className="rounded-xl border border-[#E8EAED] p-3">
                  <p className="text-[10px] text-[#5F6368]">Estimasi Respon</p>
                  <p className="mt-0.5 text-sm font-bold text-[#191C1B]">&lt; 2 Menit</p>
                  <p className="mt-0.5 text-[10px] font-semibold text-[#006B29]">
                    Terverifikasi KENCANA
                  </p>
                </div>
              </div>

              <p className="text-center text-[11px] text-[#5F6368]">
                Lanjutkan proses dan pesanan kamu menjadi prioritas!
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearchingFleet(false);
                  if (initialPresetId) onClose();
                }}
                className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full border border-[#E8EAED] bg-white px-5 text-xs font-bold text-[#5F6368] hover:bg-[#F8F9FA]"
              >
                <X className="h-4 w-4" />
                <span>Batalkan Pencarian</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 CONFIRMED: KCN/Beranda/SCAN/BB_2 (Gojek-style Google Map Route + Driver Bottom Sheet) */}
        {step === 3 && !searchingFleet && confirmedQr && (
          <div className="-mx-4 -mt-4 flex flex-col">
            {/* Gojek-style Google Map with Active Route */}
            <div className="relative h-64 w-full overflow-hidden bg-[#ECEFE9]">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                {/* Land & Parks */}
                <rect width="100" height="100" fill="#EFF1EC" />
                <rect x="6" y="18" width="22" height="18" rx="2" fill="#DCEBD9" />
                <rect x="68" y="54" width="24" height="22" rx="2" fill="#DCEBD9" />
                {/* Secondary Roads */}
                <path
                  d="M 0 22 L 100 18 M 0 50 L 100 56 M 0 80 L 100 76 M 20 0 L 18 100 M 52 0 L 48 100 M 82 0 L 84 100"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  fill="none"
                />
                {/* Highway / Arterial Yellow Road */}
                <path
                  d="M 8 92 Q 46 66 94 26"
                  stroke="#F7D58B"
                  strokeWidth="3"
                  fill="none"
                />
                {/* Active Gojek-style Forest Green Route Line */}
                <path
                  d="M 30 34 L 49 34 L 54 50 L 72 60"
                  stroke="#006B29"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>

              {/* Map District Labels */}
              <span className="pointer-events-none absolute top-20 left-5 text-[10px] font-semibold text-[#5F6368]">
                Jakarta Selatan
              </span>
              <span className="pointer-events-none absolute right-6 bottom-12 text-[10px] font-semibold text-[#5F6368]">
                Kemang • Kebayoran
              </span>

              {/* Floating Titik Penjemputan Card at Top */}
              <div className="relative z-10 mx-4 mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#E8EAED] bg-white/95 px-3.5 py-2 shadow-sm backdrop-blur-xs">
                <div className="min-w-0">
                  <p className="text-[9px] font-bold tracking-wider text-[#5F6368] uppercase">
                    Titik Penjemputan
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#006B29]" />
                    <p className="truncate text-xs font-bold text-[#191C1B]">
                      {address}
                    </p>
                  </div>
                </div>
                <Navigation className="h-4 w-4 shrink-0 text-[#006B29]" />
              </div>

              {/* Origin Green Pin on Map */}
              <div className="absolute top-[34%] left-[30%] -translate-x-1/2 -translate-y-1/2">
                <span className="animate-pulse-ring absolute -inset-2 rounded-full bg-[#006B29]/30" />
                <div className="relative flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#006B29] shadow-md">
                  <div className="h-2 w-2 rounded-full bg-white" />
                </div>
              </div>

              {/* Moving Truck Pin + Distance Pill */}
              <div className="absolute top-[60%] left-[72%] -translate-x-1/2 -translate-y-1/2 text-center">
                <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#006B29] text-white shadow-md">
                  <Truck className="h-4 w-4" />
                </div>
                <span className="mt-1 inline-block rounded-full bg-[#191C1B] px-2 py-0.5 text-[9px] font-bold text-white shadow-xs">
                  3.2 km
                </span>
              </div>

              {/* Map Controls (Bottom Right) */}
              <div className="absolute right-3 bottom-8 z-10 flex flex-col gap-1.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#191C1B] shadow-md">
                  <Crosshair className="h-4 w-4" />
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#191C1B] shadow-md">
                  <Layers className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Gojek-style Bottom Sheet */}
            <div className="relative z-10 -mt-5 space-y-3.5 rounded-t-3xl bg-white p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
              <div className="mx-auto h-1 w-10 rounded-full bg-[#E0E2EC]" />

              {/* Forest Green Found Banner */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#006B29] px-4 py-3 text-white">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#8FFA9B]" />
                  <div>
                    <p className="text-xs font-bold">
                      Mantap, armada pick-up ditemukan!
                    </p>
                    <p className="text-[10px] text-white/85">
                      Penjemputan prioritas barang besar aktif
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-xl bg-white/15 px-2.5 py-1 text-center text-[11px] font-bold">
                  12 mnt
                </span>
              </div>

              {/* Driver & Vehicle Info (Matches Stitch BB_2) */}
              <div className="flex items-center justify-between gap-3 px-0.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold tracking-tight text-[#191C1B]">
                      B 9482 TAZ
                    </span>
                    <span className="rounded-full bg-[#E8EAED] px-2 py-0.5 text-[10px] font-bold text-[#191C1B]">
                      Box
                    </span>
                  </div>
                  <p className="text-xs text-[#5F6368]">
                    Daihatsu Gran Max Box Putih
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-[#191C1B]">
                    <span>Pak Budi Santoso</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#006B29]" />
                  </p>
                </div>
                <div className="text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#006B29] text-sm font-bold text-white ring-2 ring-[#CEEAD6]">
                    BS
                  </div>
                  <span className="mt-1 inline-flex items-center gap-0.5 rounded-full bg-[#FEF7E0] px-2 py-0.5 text-[10px] font-bold text-[#B06000]">
                    <Star className="h-2.5 w-2.5 fill-[#B06000]" />
                    4.9
                  </span>
                </div>
              </div>

              {/* Call & Message Row */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Telepon kurir"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#006B29] text-white transition hover:bg-[#00531E]"
                >
                  <Phone className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  className="flex h-11 flex-1 items-center justify-between rounded-full border border-[#E8EAED] bg-[#F8F9FA] px-4 text-xs text-[#5F6368]"
                >
                  <span className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-[#006B29]" />
                    <span>Kirim pesan ke kurir armada...</span>
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Safety Procedure Card */}
              <div className="flex items-center gap-2.5 rounded-xl bg-[#F8F9FA] p-3 text-xs">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#006B29]" />
                <div>
                  <p className="font-bold text-[#191C1B]">
                    Prosedur Aman Muatan Daur Ulang
                  </p>
                  <p className="text-[11px] text-[#5F6368]">
                    Armada bersertifikasi standar penanganan limbah elektronik (B3)
                  </p>
                </div>
              </div>

              {/* Ringkasan Muatan Besar (Matches Stitch BB_2) */}
              <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#191C1B]">
                    Ringkasan Muatan Besar
                  </span>
                  <span className="font-semibold text-[#006B29]">
                    1 Barang (±{selectedPreset.estimatedWeightKg} kg)
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#191C1B] shadow-xs">
                    {selectedPreset.shortName}
                  </span>
                  <span className="rounded-full bg-[#CEEAD6] px-3 py-1 text-[11px] font-bold text-[#0C5223]">
                    +{selectedPreset.potentialPoints} Poin
                  </span>
                  <span className="font-mono text-[10px] text-[#5F6368]">
                    #{confirmedQr.id}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleFinishAndTrack}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#006B29] px-5 text-sm font-semibold text-white transition hover:bg-[#00531E]"
              >
                <span>Konfirmasi Kurir Menjemput & Klaim Poin</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
