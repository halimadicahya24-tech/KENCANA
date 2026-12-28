"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  FileBadge2,
  Layers,
  MapPin,
  Package,
  Recycle,
  Route,
  Scale,
  Truck,
} from "lucide-react";
import { ActivityRecord, PickupClusterPoint, UserAccount } from "@/types/ecoscan";

interface PartnerDashboardViewProps {
  partnerUser: UserAccount;
  clusterPoints: PickupClusterPoint[];
  activities: ActivityRecord[];
  onIssueCertificate: (activityId: string) => void;
}

const MATERIAL_RECOVERY = [
  { name: "Tembaga & Kabel", kg: 412, pct: 34, color: "bg-[#B06000]" },
  { name: "Logam Besi & Aluminium", kg: 520, pct: 43, color: "bg-[#00796B]" },
  { name: "Plastik Polimer ABS", kg: 195, pct: 16, color: "bg-[#1E8E3E]" },
  { name: "Komponen PCB & Logam Mulia", kg: 84, pct: 7, color: "bg-[#191C1B]" },
];

export function PartnerDashboardView({
  partnerUser,
  clusterPoints,
  activities,
  onIssueCertificate,
}: PartnerDashboardViewProps) {
  const [selectedCluster, setSelectedCluster] = useState<string>("ALL");
  const [selectedPin, setSelectedPin] = useState<PickupClusterPoint>(
    clusterPoints[0]
  );

  const visiblePoints = clusterPoints.filter((p) =>
    selectedCluster === "ALL" ? true : p.clusterId === selectedCluster
  );

  const totalWeightKg = visiblePoints.reduce((acc, p) => acc + p.weightKg, 0);
  const totalVolumeM3 = visiblePoints.reduce((acc, p) => acc + p.volumeM3, 0);

  const clusters = [
    {
      id: "KLASTER-SELATAN-A",
      name: "Klaster Jakarta Selatan",
      fleet: "Armada B-1204-ECO (Truk Box 2 Ton)",
      pointsCount: clusterPoints.filter((p) => p.clusterId === "KLASTER-SELATAN-A")
        .length,
      totalKg: clusterPoints
        .filter((p) => p.clusterId === "KLASTER-SELATAN-A")
        .reduce((s, p) => s + p.weightKg, 0),
    },
    {
      id: "KLASTER-PUSAT-B",
      name: "Klaster Jakarta Pusat",
      fleet: "Armada B-8841-ECO (Truk Box 1.5 Ton)",
      pointsCount: clusterPoints.filter((p) => p.clusterId === "KLASTER-PUSAT-B")
        .length,
      totalKg: clusterPoints
        .filter((p) => p.clusterId === "KLASTER-PUSAT-B")
        .reduce((s, p) => s + p.weightKg, 0),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Top Partner Summary Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E0E2EC] bg-white p-5 md:flex-row md:items-center md3-elevation-1">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CEEAD6] px-3 py-1 text-xs font-bold text-[#0C5223]">
            <Recycle className="h-3.5 w-3.5" />
            Partner & Logistics Web Dashboard • {partnerUser.name}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-[#191C1B]">
            Pusat Operasi Penjemputan & Pemulihan Material
          </h1>
          <p className="mt-0.5 text-sm text-[#444746]">
            Pantau sebaran titik jemput barang besar, klaster rute armada, dan penerbitan
            sertifikat daur ulang resmi.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#F8F9FA] px-4 py-2.5">
            <p className="text-[11px] text-[#444746]">Titik Penjemputan</p>
            <p className="font-display tabular-nums text-xl font-bold text-[#191C1B]">
              {visiblePoints.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F9FA] px-4 py-2.5">
            <p className="text-[11px] text-[#444746]">Total Massa</p>
            <p className="font-display tabular-nums text-xl font-bold text-[#1E8E3E]">
              {totalWeightKg} kg
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F9FA] px-4 py-2.5">
            <p className="text-[11px] text-[#444746]">Estimasi Volume</p>
            <p className="font-display tabular-nums text-xl font-bold text-[#00796B]">
              {totalVolumeM3.toFixed(2)} m³
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Live Pickup Map + Smart Route Clustering */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Live Pickup Map */}
        <section className="md3-elevation-1 rounded-2xl border border-[#E0E2EC] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#1E8E3E]" />
              <h2 className="text-base font-bold text-[#191C1B]">
                Live Pickup Map (Jakarta)
              </h2>
            </div>
            <div className="flex gap-1.5">
              {[
                { id: "ALL", label: "Semua Klaster" },
                { id: "KLASTER-SELATAN-A", label: "Jaksel" },
                { id: "KLASTER-PUSAT-B", label: "Jakpus" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedCluster(tab.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    selectedCluster === tab.id
                      ? "bg-[#1E8E3E] text-white"
                      : "bg-[#F1F3F4] text-[#444746] hover:bg-[#E0E2EC]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive City Map Canvas */}
          <div className="relative mt-4 h-80 w-full overflow-hidden rounded-2xl border border-[#E0E2EC] bg-[#EEF3EF]">
            {/* Subtle Map Grid & Roads */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <path
                d="M 10 20 Q 45 30 85 18 M 15 55 Q 50 48 90 62 M 48 5 L 44 95 M 65 10 L 58 92"
                stroke="#D6E0D8"
                strokeWidth="1.4"
                fill="none"
              />
              {/* Cluster Hull Shading */}
              <ellipse
                cx="44"
                cy="64"
                rx="18"
                ry="15"
                fill="#1E8E3E"
                fillOpacity="0.1"
                stroke="#1E8E3E"
                strokeDasharray="2 2"
                strokeWidth="0.5"
              />
              <ellipse
                cx="58"
                cy="30"
                rx="14"
                ry="12"
                fill="#00796B"
                fillOpacity="0.1"
                stroke="#00796B"
                strokeDasharray="2 2"
                strokeWidth="0.5"
              />
            </svg>

            <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-[#444746] shadow-xs">
              Area Jakarta Pusat & Selatan • Kapasitas Armada Real-Time
            </span>

            {visiblePoints.map((pt) => {
              const isSelected = selectedPin?.id === pt.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setSelectedPin(pt)}
                  style={{ left: `${pt.mapX}%`, top: `${pt.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 transition ${
                    isSelected ? "z-20 scale-115" : "z-10 hover:scale-105"
                  }`}
                  title={`${pt.customerName} - ${pt.itemTitle}`}
                >
                  <div
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-md ${
                      pt.status === "Terjemput"
                        ? "bg-[#1E8E3E] text-white"
                        : pt.clusterId === "KLASTER-SELATAN-A"
                          ? "bg-[#191C1B] text-white"
                          : "bg-[#00796B] text-white"
                    } ${isSelected ? "ring-3 ring-[#8FFA9B]" : ""}`}
                  >
                    <MapPin className="h-3 w-3" />
                    <span>{pt.weightKg}kg</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Pin Detail */}
          {selectedPin && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8F9FA] p-3.5 text-xs">
              <div>
                <p className="font-bold text-[#191C1B]">
                  {selectedPin.itemTitle} — {selectedPin.customerName}
                </p>
                <p className="mt-0.5 text-[#444746]">
                  {selectedPin.address} ({selectedPin.district}) • Kode QR:{" "}
                  <span className="font-mono font-semibold">{selectedPin.qrCode}</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#CEEAD6] px-2.5 py-1 font-bold text-[#0C5223]">
                  {selectedPin.fleetCode}
                </span>
                <span className="rounded-full bg-white px-2.5 py-1 font-bold text-[#191C1B] shadow-xs">
                  {selectedPin.status}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Smart Route Clustering */}
        <section className="md3-elevation-1 flex flex-col justify-between rounded-2xl border border-[#E0E2EC] bg-white p-5 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2">
              <Route className="h-5 w-5 text-[#00796B]" />
              <h2 className="text-base font-bold text-[#191C1B]">
                Smart Route Clustering
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#444746]">
              Menggabungkan 3–5 titik terdekat dalam satu perjalanan armada untuk efisiensi
              bahan bakar.
            </p>

            <div className="mt-4 space-y-3">
              {clusters.map((cluster) => (
                <div
                  key={cluster.id}
                  onClick={() => setSelectedCluster(cluster.id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    selectedCluster === cluster.id
                      ? "border-[#1E8E3E] bg-[#F2F7F3]"
                      : "border-[#E0E2EC] bg-[#F8F9FA] hover:border-[#1E8E3E]/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#191C1B]">
                      {cluster.name}
                    </span>
                    <span className="rounded-full bg-[#CEEAD6] px-2.5 py-0.5 text-[11px] font-bold text-[#0C5223]">
                      {cluster.pointsCount} Titik Gabungan
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#444746]">
                    <Truck className="h-3.5 w-3.5 text-[#1E8E3E]" />
                    <span>{cluster.fleet}</span>
                  </p>
                  <div className="mt-2.5 flex items-center justify-between border-t border-[#E0E2EC] pt-2 text-xs">
                    <span className="flex items-center gap-1 text-[#444746]">
                      <Scale className="h-3.5 w-3.5" />
                      Total Muatan Klaster
                    </span>
                    <span className="font-display tabular-nums font-bold text-[#191C1B]">
                      {cluster.totalKg} kg
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#FEEFC3] bg-[#FEF7E0] p-3 text-xs text-[#6D3900]">
            <strong>Rekomendasi Kapasitas:</strong> Muatan klaster Jaksel mencapai{" "}
            <strong>164 kg</strong> (38% kapasitas truk box 2 ton) — siap diberangkatkan.
          </div>
        </section>
      </div>

      {/* Material Recovery Insights & Certificate Issuance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="md3-elevation-1 rounded-2xl border border-[#E0E2EC] bg-white p-5 lg:col-span-6">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#1E8E3E]" />
            <h2 className="text-base font-bold text-[#191C1B]">
              Material Recovery Insights (Bulan Ini)
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#444746]">
            Total <strong>1.211 kg</strong> material bernilai berhasil diselamatkan dari jalur
            pembuangan informal.
          </p>

          <div className="mt-4 space-y-3.5">
            {MATERIAL_RECOVERY.map((mat) => (
              <div key={mat.name}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#191C1B]">{mat.name}</span>
                  <span className="font-display tabular-nums font-bold text-[#444746]">
                    {mat.kg} kg ({mat.pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F1F3F4]">
                  <div
                    className={`h-full rounded-full ${mat.color}`}
                    style={{ width: `${mat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Penerbitan Sertifikat Daur Ulang */}
        <section className="md3-elevation-1 rounded-2xl border border-[#E0E2EC] bg-white p-5 lg:col-span-6">
          <div className="flex items-center gap-2">
            <FileBadge2 className="h-5 w-5 text-[#00796B]" />
            <h2 className="text-base font-bold text-[#191C1B]">
              Verifikasi Fasilitas & Penerbitan E-Sertifikat
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#444746]">
            Konfirmasi barang yang telah tiba di fasilitas resmi untuk menerbitkan Sertifikat
            Daur Ulang Digital ke aplikasi warga.
          </p>

          <div className="mt-4 space-y-2.5">
            {activities.slice(0, 4).map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E0E2EC] p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5 text-[#1E8E3E]" />
                    <p className="truncate text-xs font-bold text-[#191C1B]">
                      {act.title}
                    </p>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#444746]">
                    #{act.id} • {act.statusText}
                  </p>
                </div>
                {act.statusBadge === "done" ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#CEEAD6] px-3 py-1.5 text-[11px] font-bold text-[#0C5223]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Tersertifikasi</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onIssueCertificate(act.id)}
                    className="shrink-0 rounded-full bg-[#1E8E3E] px-3.5 py-2 text-[11px] font-bold text-white transition hover:bg-[#137333]"
                  >
                    Terbitkan Sertifikat
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
