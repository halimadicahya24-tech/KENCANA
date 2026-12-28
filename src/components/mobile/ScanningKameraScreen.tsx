"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  Camera,
  Cpu,
  HelpCircle,
  Image as ImageIcon,
  RotateCcw,
  Scale,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Truck,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { LARGE_APPLIANCE_PRESETS } from "@/data/mockData";
import { LargeAppliancePreset } from "@/types/ecoscan";

export interface ScannedSmallPreset {
  id: string;
  name: string;
  category: string;
  weightKg: number;
  points: number;
  conditionLabel: string;
  batteryStatus: string;
  materialNote: string;
}

const DEFAULT_SMALL: ScannedSmallPreset = {
  id: "sm-phone",
  name: "Smartphone Bekas",
  category: "Perangkat Seluler",
  weightKg: 0.24,
  points: 190,
  conditionLabel: "Layar Retak Halus",
  batteryStatus: "Tidak Kembung",
  materialNote: "Emas, Tembaga & Litium PCB",
};

interface ScanningKameraScreenProps {
  onClose: () => void;
  onSelectKiosk: (smallItem: ScannedSmallPreset) => void;
  onSelectPickup: (largePreset: LargeAppliancePreset) => void;
}

export function ScanningKameraScreen({
  onClose,
  onSelectKiosk,
  onSelectPickup,
}: ScanningKameraScreenProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [lensTab, setLensTab] = useState<"scan" | "upload">("scan");
  const [flashOn, setFlashOn] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [detectionMode, setDetectionMode] = useState<"kecil" | "besar">("kecil");
  const [selectedSmall, setSelectedSmall] =
    useState<ScannedSmallPreset>(DEFAULT_SMALL);
  const [selectedLarge, setSelectedLarge] = useState<LargeAppliancePreset>(
    LARGE_APPLIANCE_PRESETS[0]
  );
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [isInferencing, setIsInferencing] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiConfidence, setAiConfidence] = useState<number>(98);
  const [aiDescription, setAiDescription] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async (isCancelled?: () => boolean) => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError("Browser tidak mendukung akses kamera langsung.");
      return;
    }
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      if (isCancelled?.()) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch (playErr) {
          if (playErr instanceof DOMException && playErr.name === "AbortError") {
            return;
          }
        }
      }
      setCameraReady(true);
    } catch {
      if (!isCancelled?.()) {
        setCameraError(
          "Izin kamera ditolak atau kamera tidak ditemukan. Gunakan tombol Galeri / Upload Foto."
        );
        setCameraReady(false);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!uploadedPreview) {
      startCamera(() => cancelled);
    }
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [uploadedPreview, startCamera, stopCamera]);

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleResetScan = () => {
    setUploadedPreview(null);
    setHasResult(false);
    setAiError(null);
    setAiDescription(null);
  };

  const analyzeImageFile = async (file: File) => {
    setIsInferencing(true);
    setAiError(null);
    setHasResult(false);

    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/analyze-ewaste", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setAiError(data?.error || "Gagal menganalisis foto dengan Gemini Flash.");
        return;
      }

      const a = data.analysis;
      if (a?.confidence) setAiConfidence(Number(a.confidence));
      if (a?.shortDescription) setAiDescription(String(a.shortDescription));

      if (a?.category === "besar") {
        setDetectionMode("besar");
        setSelectedLarge((prev) => ({
          ...prev,
          name: a.itemName || prev.name,
          shortName: a.itemName || prev.shortName,
          estimatedWeightKg: Number(a.estimatedWeightKg) || prev.estimatedWeightKg,
          potentialPoints: Number(a.pointsEstimate) || prev.potentialPoints,
          hazardComponents:
            Array.isArray(a.hazardComponents) && a.hazardComponents.length > 0
              ? a.hazardComponents
              : prev.hazardComponents,
        }));
      } else {
        setDetectionMode("kecil");
        setSelectedSmall((prev) => ({
          ...prev,
          name: a.itemName || prev.name,
          weightKg: Number(a.estimatedWeightKg) || prev.weightKg,
          points: Number(a.pointsEstimate) || prev.points,
          conditionLabel: a.conditionLabel || prev.conditionLabel,
          batteryStatus: a.batteryStatus || prev.batteryStatus,
          materialNote: a.materialNote || prev.materialNote,
        }));
      }
      setHasResult(true);
    } catch {
      setAiError("Tidak dapat terhubung ke API /api/analyze-ewaste.");
    } finally {
      setIsInferencing(false);
    }
  };

  const handleCaptureFromCamera = async () => {
    const video = videoRef.current;
    if (!video || !cameraReady || video.videoWidth === 0) {
      triggerFilePicker();
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setUploadedPreview(dataUrl);
    stopCamera();

    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], "capture-ewaste.jpg", {
          type: "image/jpeg",
        });
        await analyzeImageFile(capturedFile);
      },
      "image/jpeg",
      0.9
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    setUploadedPreview(URL.createObjectURL(file));
    await analyzeImageFile(file);
  };

  return (
    <div className="relative flex min-h-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#121915] via-[#17231C] to-[#0D120F] text-white">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Live Device Camera Stream OR Captured/Uploaded Photo Background */}
      {!uploadedPreview ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/65" />
        </>
      ) : (
        <>
          <img
            src={uploadedPreview}
            alt="Pratinjau perangkat e-waste"
            className="absolute inset-0 h-full w-full object-cover opacity-85"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/65 via-black/25 to-black/80" />
        </>
      )}

      {/* Top Lens Header */}
      <header className="relative z-20 flex items-center justify-between px-4 pt-4 pb-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Scan"
          className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15"
        >
          <X className="h-5 w-5" />
        </button>

        <h1 className="text-sm font-bold tracking-tight text-white">
          Scan E-Waste AI
        </h1>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFlashOn((prev) => !prev)}
            aria-label="Flash"
            className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
              flashOn ? "bg-[#FEF7E0] text-[#B06000]" : "text-white hover:bg-white/15"
            }`}
          >
            <Zap className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowHelp((prev) => !prev)}
            aria-label="Bantuan"
            className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15"
          >
            <HelpCircle className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      {showHelp && (
        <div className="relative z-20 mx-4 rounded-xl bg-black/75 px-3.5 py-2.5 text-center text-[11px] text-white/90 backdrop-blur-md">
          Arahkan atau unggah foto perangkat elektronik Anda. AI akan otomatis menentukan
          jalur Kiosk Box (&lt; 1 kg) atau Jemput Armada (≥ 1 kg / B3).
        </div>
      )}

      {/* Center Lens Brackets */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6">
        <div className="relative h-56 w-56">
          {/* 4 Rounded L-Corner Brackets */}
          <span className="absolute top-0 left-0 h-8 w-8 rounded-tl-2xl border-t-3 border-l-3 border-white/90" />
          <span className="absolute top-0 right-0 h-8 w-8 rounded-tr-2xl border-t-3 border-r-3 border-white/90" />
          <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-2xl border-b-3 border-l-3 border-white/90" />
          <span className="absolute right-0 bottom-0 h-8 w-8 rounded-br-2xl border-r-3 border-b-3 border-white/90" />

          {isInferencing && (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-black/45 backdrop-blur-xs">
              <Cpu className="h-8 w-8 animate-spin text-[#8FFA9B]" />
              <p className="mt-2 text-xs font-bold text-[#8FFA9B]">
                Menganalisis foto...
              </p>
            </div>
          )}
        </div>

        {!hasResult && !isInferencing && (
          <div className="mt-5 rounded-full bg-black/55 px-4 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-xs">
            Arahkan kamera ke perangkat e-waste
          </div>
        )}

        {(aiError || cameraError) && (
          <div className="mt-4 max-w-xs rounded-xl bg-[#FFDAD6] px-3.5 py-2.5 text-center text-xs font-medium text-[#93000A]">
            {aiError || cameraError}
          </div>
        )}
      </div>

      {/* Bottom Lens Controls OR AI Result Sheet */}
      {!hasResult ? (
        <footer className="relative z-20 flex flex-col items-center gap-4 px-6 pb-7">
          {/* Shutter Row */}
          <div className="grid w-full grid-cols-3 items-center">
            <div className="flex justify-start">
              <button
                type="button"
                onClick={triggerFilePicker}
                aria-label="Pilih dari galeri"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                <ImageIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleCaptureFromCamera}
                aria-label="Ambil Foto dari Kamera"
                className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1E8E3E] text-white shadow-lg ring-3 ring-white transition hover:bg-[#137333] active:scale-95"
              >
                <Camera className="h-7 w-7" />
              </button>
            </div>

            <div />
          </div>

          {/* Bottom Mode Pill: Scan AI | Upload Foto */}
          <div className="inline-flex items-center gap-1 rounded-full bg-black/60 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setLensTab("scan")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                lensTab === "scan"
                  ? "bg-white/20 text-white"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <ScanLine className="h-3.5 w-3.5 text-[#8FFA9B]" />
              <span>Scan AI</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLensTab("upload");
                triggerFilePicker();
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                lensTab === "upload"
                  ? "bg-white/20 text-white"
                  : "text-white/65 hover:text-white"
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Foto</span>
            </button>
          </div>
        </footer>
      ) : (
        /* Material 3 Result Bottom Sheet after AI Analysis */
        <section className="relative z-20 space-y-3 rounded-t-3xl bg-white p-4 text-[#191C1B] shadow-[0_-8px_30px_rgba(0,0,0,0.3)]">
          <div className="mx-auto h-1 w-10 rounded-full bg-[#E0E2EC]" />

          {detectionMode === "kecil" ? (
            <>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#CEEAD6] px-2.5 py-1 text-[11px] font-bold text-[#0C5223]">
                  <Sparkles className="h-3.5 w-3.5 text-[#1E8E3E]" />
                  Terdeteksi AI: {aiConfidence}% Akurat
                </span>
                <button
                  type="button"
                  onClick={handleResetScan}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5F6368] hover:text-[#191C1B]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Scan Ulang</span>
                </button>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-[#191C1B]">
                  {selectedSmall.name}
                </h2>
                <span className="font-display tabular-nums shrink-0 text-xs font-bold text-[#1E8E3E]">
                  +{selectedSmall.points} Poin
                </span>
              </div>
              {aiDescription && (
                <p className="text-xs text-[#5F6368]">{aiDescription}</p>
              )}

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-[#F8F9FA] p-2.5">
                  <p className="text-[10px] text-[#5F6368]">Kondisi Fisik</p>
                  <p className="mt-0.5 font-bold text-[#191C1B]">
                    {selectedSmall.conditionLabel}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8F9FA] p-2.5">
                  <p className="flex items-center gap-1 text-[10px] text-[#5F6368]">
                    <BatteryCharging className="h-3 w-3 text-[#1E8E3E]" />
                    Status Baterai
                  </p>
                  <p className="mt-0.5 font-bold text-[#1E8E3E]">
                    {selectedSmall.batteryStatus}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8F9FA] p-2.5">
                  <p className="text-[10px] text-[#5F6368]">Bobot Estimasi</p>
                  <p className="mt-0.5 font-bold text-[#191C1B]">
                    ~{selectedSmall.weightKg} kg
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8F9FA] p-2.5">
                  <p className="text-[10px] text-[#5F6368]">Kandungan Logam</p>
                  <p className="mt-0.5 truncate font-bold text-[#191C1B]">
                    {selectedSmall.materialNote}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-[#F2F7F3] px-3 py-2 text-[11px] text-[#0C5223]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#1E8E3E]" />
                <span>Cocok disetor mandiri ke Kiosk Box terdekat.</span>
              </div>

              <button
                type="button"
                onClick={() => onSelectKiosk(selectedSmall)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333]"
              >
                <span>Pilih Kiosk Box</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF7E0] px-2.5 py-1 text-[11px] font-bold text-[#B06000]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Barang Besar • ≥ 1 kg / B3
                </span>
                <button
                  type="button"
                  onClick={handleResetScan}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5F6368] hover:text-[#191C1B]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Scan Ulang</span>
                </button>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-[#191C1B]">
                  {selectedLarge.name}
                </h2>
                <span className="font-display tabular-nums shrink-0 text-xs font-bold text-[#00796B]">
                  +{selectedLarge.potentialPoints} Poin
                </span>
              </div>
              {aiDescription && (
                <p className="text-xs text-[#5F6368]">{aiDescription}</p>
              )}

              <div className="rounded-xl bg-[#F8F9FA] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-[#5F6368]">
                    <Scale className="h-3.5 w-3.5 text-[#00796B]" />
                    Estimasi Berat
                  </span>
                  <span className="font-bold text-[#191C1B]">
                    ~{selectedLarge.estimatedWeightKg} kg
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#B06000]">
                  Komponen B3: {selectedLarge.hazardComponents.join(", ")}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectPickup(selectedLarge)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#00796B] px-5 text-sm font-semibold text-white transition hover:bg-[#005047]"
              >
                <Truck className="h-4 w-4" />
                <span>Pilih Jemput Armada Rumah</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}
        </section>
      )}
    </div>
  );
}
