"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  LogOut,
  MapPin,
  Navigation,
  QrCode,
  Scale,
  ScanLine,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { PickupClusterPoint, UserAccount } from "@/types/ecoscan";

interface CourierModeViewProps {
  courierUser: UserAccount;
  clusterPoints: PickupClusterPoint[];
  onValidatePickup: (pointId: string, actualWeightKg: number) => void;
  onLogout: () => void;
}

export function CourierModeView({
  courierUser,
  clusterPoints,
  onValidatePickup,
  onLogout,
}: CourierModeViewProps) {
  const [selectedPointId, setSelectedPointId] = useState<string>(
    clusterPoints[0]?.id || ""
  );
  const [weightInput, setWeightInput] = useState<string>("48.5");
  const [scanSuccessMsg, setScanSuccessMsg] = useState<string | null>(null);

  const activeRoute = clusterPoints.filter(
    (p) => p.clusterId === "KLASTER-SELATAN-A"
  );
  const selectedPoint =
    activeRoute.find((p) => p.id === selectedPointId) || activeRoute[0];

  const handleConfirmScan = () => {
    if (!selectedPoint) return;
    const numericWeight = parseFloat(weightInput) || selectedPoint.weightKg;
    onValidatePickup(selectedPoint.id, numericWeight);
    setScanSuccessMsg(
      `QR ${selectedPoint.qrCode} tervalidasi! Berat aktual ${numericWeight} kg tercatat ke Chain-of-Custody.`
    );
    setTimeout(() => setScanSuccessMsg(null), 4000);
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F8F9FA] pb-10">
      {/* Courier Header */}
      <header className="bg-[#191C1B] px-4 pt-5 pb-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1E8E3E] px-2.5 py-0.5 text-[10px] font-bold">
              <Truck className="h-3 w-3" />
              MODE PETUGAS LOGISTIK
            </span>
            <h1 className="mt-1.5 text-lg font-bold">{courierUser.name}</h1>
            <p className="text-xs text-white/75">
              {courierUser.fleetCode || "Armada B-1204-ECO"} • {courierUser.address}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2 text-right">
            <p className="text-[10px] text-white/70">Rute Hari Ini</p>
            <p className="font-display tabular-nums text-base font-bold text-[#8FFA9B]">
              {activeRoute.filter((p) => p.status === "Terjemput").length}/
              {activeRoute.length} Titik
            </p>
          </div>
        </div>
      </header>

      <div className="space-y-4 p-4">
        {scanSuccessMsg && (
          <div className="flex items-start gap-2 rounded-2xl border border-[#1E8E3E]/30 bg-[#CEEAD6] p-3.5 text-xs font-semibold text-[#0C5223]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E8E3E]" />
            <span>{scanSuccessMsg}</span>
          </div>
        )}

        {/* Active QR Scanner Card for Selected Stop */}
        {selectedPoint && (
          <section className="md3-elevation-2 rounded-2xl border border-[#1E8E3E]/30 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#CEEAD6] px-2.5 py-0.5 text-[11px] font-bold text-[#0C5223]">
                <Navigation className="h-3 w-3" />
                Titik Aktif • {selectedPoint.id}
              </span>
              <span className="font-mono text-xs font-bold text-[#444746]">
                {selectedPoint.qrCode}
              </span>
            </div>

            <h2 className="mt-2 text-base font-bold text-[#191C1B]">
              {selectedPoint.itemTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#444746]">
              Warga: <strong>{selectedPoint.customerName}</strong> •{" "}
              {selectedPoint.address}
            </p>

            {selectedPoint.hasHazard && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#FEEFC3] bg-[#FEF7E0] px-3 py-2 text-[11px] font-semibold text-[#B06000]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Tangani utuh (B3 Elektronik). Jangan dibongkar di lokasi!</span>
              </div>
            )}

            {/* Simulated QR Scan & Actual Weight Validation */}
            <div className="mt-4 rounded-xl bg-[#F8F9FA] p-3.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#191C1B]">
                  <Scale className="h-4 w-4 text-[#1E8E3E]" />
                  <span>Input Berat Aktual Timbangan Truk (kg)</span>
                </span>
                <span className="text-[11px] text-[#444746]">
                  Est. {selectedPoint.weightKg} kg
                </span>
              </div>
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-[#E0E2EC] bg-white px-3 font-display tabular-nums text-base font-bold text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
              />
            </div>

            <button
              type="button"
              onClick={handleConfirmScan}
              disabled={selectedPoint.status === "Terjemput"}
              className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-4 text-sm font-semibold text-white transition hover:bg-[#137333] disabled:bg-[#CEEAD6] disabled:text-[#0C5223]"
            >
              {selectedPoint.status === "Terjemput" ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Sudah Tervalidasi & Dimuat</span>
                </>
              ) : (
                <>
                  <ScanLine className="h-4 w-4" />
                  <span>Pindai QR Barang & Validasi Penjemputan</span>
                </>
              )}
            </button>
          </section>
        )}

        {/* Automated Route Clustering Queue */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold tracking-wide text-[#444746] uppercase">
              Antrean Rute Klaster ({activeRoute.length} Titik)
            </h3>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-[#1E8E3E]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Rute Optimal
            </span>
          </div>

          {activeRoute.map((point, idx) => {
            const selected = selectedPoint?.id === point.id;
            return (
              <button
                key={point.id}
                type="button"
                onClick={() => {
                  setSelectedPointId(point.id);
                  setWeightInput(String(point.weightKg));
                }}
                className={`md3-elevation-1 flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                  selected
                    ? "border-[#1E8E3E] bg-[#F2F7F3]"
                    : "border-[#E0E2EC] bg-white"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      point.status === "Terjemput"
                        ? "bg-[#1E8E3E] text-white"
                        : "bg-[#F1F3F4] text-[#191C1B]"
                    }`}
                  >
                    {point.status === "Terjemput" ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#191C1B]">
                      {point.customerName} • {point.itemTitle}
                    </p>
                    <p className="flex items-center gap-1 truncate text-[11px] text-[#444746]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>{point.address}</span>
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      point.status === "Terjemput"
                        ? "bg-[#CEEAD6] text-[#0C5223]"
                        : "bg-[#FEF7E0] text-[#B06000]"
                    }`}
                  >
                    {point.status}
                  </span>
                  <p className="mt-0.5 font-mono text-[10px] text-[#444746]">
                    {point.weightKg} kg
                  </p>
                </div>
              </button>
            );
          })}
        </section>

        <div className="flex items-center justify-center gap-2 pt-2 text-[11px] text-[#444746]">
          <QrCode className="h-3.5 w-3.5" />
          <span>Sinkron otomatis dengan Dashboard Mitra & Tab Aktivitas Warga</span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#BA1A1A]/35 bg-[#FFDAD6]/40 px-5 text-sm font-bold text-[#93000A] transition hover:bg-[#FFDAD6]/70 active:scale-[0.98]"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar dari Akun Kurir (Logout)</span>
        </button>
      </div>
    </div>
  );
}
