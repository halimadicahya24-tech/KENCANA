"use client";

import React, { useState } from "react";
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  FileBadge2,
  Scale,
  Smartphone,
  Truck,
  X,
} from "lucide-react";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { ActivityRecord } from "@/types/ecoscan";

interface AktivitasTabProps {
  activities: ActivityRecord[];
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
}

export function AktivitasTab({
  activities,
  selectedId,
  onSelectId,
}: AktivitasTabProps) {
  const [filter, setFilter] = useState<"all" | "process" | "done">("all");
  const [certRecord, setCertRecord] = useState<ActivityRecord | null>(null);

  const filtered = activities.filter((item) =>
    filter === "all" ? true : item.statusBadge === filter
  );

  const activeDetail =
    activities.find((a) => a.id === selectedId) || filtered[0] || activities[0];

  const handleDownloadCertificate = (record: ActivityRecord) => {
    const htmlContent = `<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><title>Sertifikat Daur Ulang ${record.certificateId || record.id}</title></head>
<body style="font-family: sans-serif; max-width: 640px; margin: 40px auto; padding: 32px; border: 2px solid #1E8E3E; border-radius: 16px;">
  <h1 style="color:#1E8E3E; margin:0;">KENCANA • Sertifikat Daur Ulang Digital</h1>
  <p style="color:#444746;">Bukti resmi pengelolaan limbah elektronik (Chain-of-Custody).</p>
  <hr style="border:none; border-top:1px solid #E0E2EC; margin:20px 0;" />
  <p><strong>No. Sertifikat:</strong> ${record.certificateId || `CERT-${record.id}`}</p>
  <p><strong>ID Pelacakan:</strong> ${record.id} (${record.qrCode})</p>
  <p><strong>Perangkat:</strong> ${record.title}</p>
  <p><strong>Berat Aktual:</strong> ${record.actualWeightKg ?? record.estimatedWeightKg} kg</p>
  <p><strong>Lokasi GPS:</strong> ${record.gpsLocation}</p>
  <p><strong>Fasilitas Resmi:</strong> ${record.facilityName || "PT Eco-Cycle Resmi"}</p>
  <p><strong>Poin Diterima:</strong> +${record.pointsEarned} Poin</p>
</body></html>`;
    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Sertifikat-KENCANA-${record.id}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-28">
      {/* Header */}
      <header>
        <h1 className="text-[22px] font-bold text-[#191C1B]">
          Aktivitas & Pelacakan QR
        </h1>
        <p className="mt-0.5 text-xs text-[#444746]">
          Transparansi perjalanan e-waste Anda hingga selesai didaur ulang.
        </p>
      </header>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: "all", label: `Semua (${activities.length})` },
          {
            id: "process",
            label: `Dalam Proses (${activities.filter((a) => a.statusBadge === "process").length})`,
          },
          {
            id: "done",
            label: `Selesai (${activities.filter((a) => a.statusBadge === "done").length})`,
          },
        ].map((chip) => {
          const active = filter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id as "all" | "process" | "done")}
              className={`min-h-[36px] shrink-0 rounded-full px-4 text-xs font-semibold transition ${
                active
                  ? "bg-[#1E8E3E] text-white"
                  : "border border-[#E0E2EC] bg-white text-[#444746]"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {/* Selected Item Traceability Stepper */}
      {activeDetail && (
        <section className="md3-elevation-2 rounded-2xl border border-[#1E8E3E]/25 bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    activeDetail.statusBadge === "done"
                      ? "bg-[#CEEAD6] text-[#0C5223]"
                      : "bg-[#FEF7E0] text-[#B06000]"
                  }`}
                >
                  {activeDetail.statusBadge === "done" ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  {activeDetail.statusBadge === "done"
                    ? "Selesai Didaur Ulang"
                    : "Sedang Diproses"}
                </span>
                <span className="font-mono text-[11px] text-[#444746]">
                  #{activeDetail.id}
                </span>
              </div>
              <h2 className="mt-1.5 text-base font-bold text-[#191C1B]">
                {activeDetail.title}
              </h2>
            </div>
            <span className="font-display tabular-nums text-sm font-bold text-[#1E8E3E]">
              +{activeDetail.pointsEarned} Poin
            </span>
          </div>

          {/* Visual 4-Step Stepper Timeline */}
          <div className="mt-4 space-y-3 border-t border-[#E0E2EC]/70 pt-4">
            {activeDetail.steps.map((step, idx) => {
              const isLast = idx === activeDetail.steps.length - 1;
              return (
                <div key={step.label} className="relative flex gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        step.status === "done"
                          ? "bg-[#1E8E3E] text-white"
                          : step.status === "active"
                            ? "border-2 border-[#1E8E3E] bg-[#CEEAD6] text-[#0C5223]"
                            : "border border-[#E0E2EC] bg-[#F8F9FA] text-[#747775]"
                      }`}
                    >
                      {step.status === "done" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    {!isLast && (
                      <div
                        className={`my-1 h-full w-0.5 min-h-[20px] ${
                          step.status === "done" ? "bg-[#1E8E3E]" : "bg-[#E0E2EC]"
                        }`}
                      />
                    )}
                  </div>
                  <div className="pb-2">
                    <p
                      className={`text-xs font-bold ${
                        step.status === "pending"
                          ? "text-[#747775]"
                          : "text-[#191C1B]"
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.timestamp && (
                      <p className="text-[11px] font-medium text-[#1E8E3E]">
                        {step.timestamp}
                      </p>
                    )}
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#444746]">
                      {step.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Berat Barang */}
          <div className="mt-3 rounded-xl bg-[#F8F9FA] p-3 text-[11px] text-[#444746]">
            <div className="flex items-center gap-1.5">
              <Scale className="h-3.5 w-3.5 shrink-0 text-[#1E8E3E]" />
              <span>
                Berat:{" "}
                <strong className="text-[#191C1B]">
                  {activeDetail.actualWeightKg
                    ? `${activeDetail.actualWeightKg} kg (Terukur petugas)`
                    : `~${activeDetail.estimatedWeightKg} kg (Estimasi AI)`}
                </strong>
              </span>
            </div>
          </div>

          {/* Digital Recycling Certificate Action */}
          {activeDetail.statusBadge === "done" && (
            <button
              type="button"
              onClick={() => setCertRecord(activeDetail)}
              className="mt-3.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#CEEAD6] px-4 text-xs font-bold text-[#0C5223] transition hover:brightness-95"
            >
              <FileBadge2 className="h-4 w-4" />
              <span>Lihat & Unduh Sertifikat Daur Ulang Digital</span>
            </button>
          )}
        </section>
      )}

      {/* Activity List */}
      <section className="space-y-2.5">
        <h3 className="px-1 text-xs font-bold tracking-wide text-[#444746] uppercase">
          Riwayat Transaksi E-Waste
        </h3>
        {filtered.map((item) => {
          const isSelected = activeDetail?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectId(item.id)}
              className={`md3-elevation-1 flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                isSelected
                  ? "border-[#1E8E3E] bg-[#F2F7F3]"
                  : "border-[#E0E2EC] bg-white hover:bg-[#F8F9FA]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    item.category === "box"
                      ? "bg-[#CEEAD6] text-[#0C5223]"
                      : "bg-[#B2DFDB]/60 text-[#005047]"
                  }`}
                >
                  {item.category === "box" ? (
                    <Smartphone className="h-5 w-5" />
                  ) : (
                    <Truck className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#191C1B]">
                    {item.title}
                  </p>
                  <p className="truncate text-[11px] text-[#444746]">
                    {item.statusText} • {item.createdAt}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-display tabular-nums text-xs font-bold text-[#1E8E3E]">
                  +{item.pointsEarned}
                </p>
                <p className="text-[10px] text-[#444746]">Poin</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Digital Certificate Modal */}
      {certRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="md3-elevation-3 w-full max-w-sm rounded-3xl bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#1E8E3E]">
                <Award className="h-5 w-5" />
                <span className="text-xs font-extrabold uppercase">
                  E-Sertifikat Resmi
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCertRecord(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F3F4] text-[#191C1B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl border border-[#1E8E3E]/30 bg-[#F2F7F3] p-4 text-center">
              <p className="text-[11px] font-semibold text-[#0C5223]">
                Sertifikat Daur Ulang Elektronik Terverifikasi
              </p>
              <h3 className="mt-1 text-base font-bold text-[#191C1B]">
                {certRecord.title}
              </h3>
              <p className="mt-1 font-mono text-xs text-[#444746]">
                {certRecord.certificateId || `CERT-${certRecord.id}`}
              </p>

              <div className="mx-auto my-3 inline-block rounded-xl bg-white p-2">
                <QrCodeSvg value={certRecord.certificateId || certRecord.qrCode} size={110} />
              </div>

              <div className="space-y-1 text-left text-[11px] text-[#444746]">
                <p>
                  <strong>Berat Didaur Ulang:</strong>{" "}
                  {certRecord.actualWeightKg ?? certRecord.estimatedWeightKg} kg
                </p>
                <p>
                  <strong>Fasilitas Pengolah:</strong>{" "}
                  {certRecord.facilityName || "PT Eco-Cycle Bekasi"}
                </p>
                <p>
                  <strong>Jejak Lokasi:</strong> {certRecord.gpsLocation}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleDownloadCertificate(certRecord)}
              className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-4 text-sm font-semibold text-white hover:bg-[#137333]"
            >
              <Download className="h-4 w-4" />
              <span>Unduh Sertifikat Digital</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
