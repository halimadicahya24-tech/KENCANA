"use client";

import React from "react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Home,
  Leaf,
  Scale,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";
import { ActivityRecord } from "@/types/ecoscan";

interface PenyetoranSelesaiScreenProps {
  record: ActivityRecord;
  updatedPoints: number;
  onGoHome: () => void;
  onGoAktivitas: () => void;
}

export function PenyetoranSelesaiScreen({
  record,
  updatedPoints,
  onGoHome,
  onGoAktivitas,
}: PenyetoranSelesaiScreenProps) {
  const weightKg = record.actualWeightKg ?? record.estimatedWeightKg;
  const co2SavedKg = (weightKg * 1.45).toFixed(2);

  return (
    <div className="flex min-h-full flex-col bg-[#F8F9FA]">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E8EAED] bg-white px-4 py-3">
        <div className="w-11" />
        <div className="text-center">
          <h1 className="text-sm font-bold text-[#191C1B]">
            Ringkasan Penyetoran
          </h1>
        </div>
        <div className="w-11" />
      </header>

      <div className="flex-1 space-y-4 p-4 pb-10">
        {/* Stitch: Drop Point - Konfirmasi & Selesai */}
        <section className="md3-elevation-2 rounded-2xl border border-[#1E8E3E]/30 bg-white p-5 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1E8E3E] text-white">
            <CheckCircle2 className="h-9 w-9" />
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

          {/* AkumulasiPoinReward */}
          <div className="mt-4 rounded-2xl bg-[#F2F7F3] p-4">
            <p className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0C5223] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#1E8E3E]" />
              <span>Poin Reward Bertambah • Langsung Aktif</span>
            </p>
            <p className="mt-1 font-display tabular-nums text-4xl font-extrabold text-[#1E8E3E]">
              +{record.pointsEarned} Poin
            </p>
            <p className="mt-1 text-xs text-[#444746]">
              Saldo dompet saat ini:{" "}
              <strong className="text-[#191C1B]">
                {updatedPoints.toLocaleString("id-ID")} Poin
              </strong>
            </p>
          </div>
        </section>

        {/* HitungPenguranganCO2 */}
        <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CEEAD6] text-[#0C5223]">
                <Leaf className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#00796B] uppercase">
                  Dampak Lingkungan Riil
                </p>
                <p className="text-sm font-bold text-[#191C1B]">
                  Mengurangi potensi emisi {co2SavedKg} kg CO2e
                </p>
              </div>
            </div>
            <ShieldCheck className="h-5 w-5 text-[#1E8E3E]" />
          </div>

          <div className="mt-3 space-y-2 rounded-xl bg-[#F8F9FA] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#5F6368]">
                <Store className="h-3.5 w-3.5 text-[#00796B]" />
                Perangkat / Paket
              </span>
              <span className="font-bold text-[#191C1B]">{record.title}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[#5F6368]">
                <Scale className="h-3.5 w-3.5 text-[#1E8E3E]" />
                Total Berat E-Waste
              </span>
              <span className="font-display tabular-nums font-bold text-[#1E8E3E]">
                {weightKg} kg Terselamatkan!
              </span>
            </div>
          </div>
        </section>

        {/* Two Mermaid Exit Transitions */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={onGoAktivitas}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333] active:scale-[0.98]"
          >
            <ClipboardList className="h-4 w-4" />
            <span>Lacak Status Rantai Pasok</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#E8EAED] bg-white px-5 text-sm font-semibold text-[#191C1B] transition hover:bg-[#F1F3F4]"
          >
            <Home className="h-4 w-4" />
            <span>Selesai & Kembali</span>
          </button>
        </div>
      </div>
    </div>
  );
}
