"use client";

import React from "react";
import {
  ArrowRight,
  Bell,
  Droplets,
  Gift,
  History,
  Leaf,
  MapPin,
  Receipt,
  Send,
  ShieldCheck,
  Smartphone,
  Tv,
  Wallet,
  Zap,
} from "lucide-react";
import { ActivityRecord } from "@/types/ecoscan";

interface HomeTabProps {
  userName: string;
  userLevel: string;
  points: number;
  savedKg: number;
  activePickup?: ActivityRecord;
  onStartScan: () => void;
  onStartKiosk: () => void;
  onStartPickup: () => void;
  onOpenVoucher: () => void;
  onOpenHistory: () => void;
  onTrackActive: (id: string) => void;
}

const SERVICE_TILES = [
  {
    id: "pln",
    title: "Listrik PLN",
    subtitle: "Token/Tagihan",
    Icon: Zap,
    bgClass: "bg-[#FEF7E0] text-[#B06000]",
  },
  {
    id: "pdam",
    title: "PDAM Air",
    subtitle: "Tagihan Air",
    Icon: Droplets,
    bgClass: "bg-[#E0F2FE] text-[#0369A1]",
  },
  {
    id: "transfer",
    title: "Transfer",
    subtitle: "E-Wallet/Bank",
    Icon: Send,
    bgClass: "bg-[#CEEAD6] text-[#0C5223]",
  },
  {
    id: "pulsa",
    title: "Pulsa/Paket",
    subtitle: "Semua Kuota",
    Icon: Smartphone,
    bgClass: "bg-[#F3E8FF] text-[#6B21A8]",
  },
];

export function HomeTab({
  userName,
  userLevel,
  points,
  savedKg,
  activePickup,
  onOpenVoucher,
  onOpenHistory,
  onTrackActive,
}: HomeTabProps) {
  const rupiahEstimate = (points * 10).toLocaleString("id-ID");
  const levelParts = userLevel.split("•");
  const levelBadgeText = levelParts[0]?.trim() || "Level Hijau";
  const levelSubText = levelParts[1]?.trim() || "Warga Peduli Lingkungan";

  return (
    <div className="flex flex-col gap-5 px-4 pt-4 pb-28">
      {/* Greeting & Environmental Status Badge (Matches Stitch KCN/Beranda) */}
      <section className="flex items-center justify-between pt-0.5">
        <div className="min-w-0 pr-2">
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#94F0DF] px-2.5 py-0.5 text-[11px] font-bold text-[#006F62]">
              <Leaf className="h-3 w-3" />
              <span>{levelBadgeText}</span>
            </span>
            <span className="text-[11px] text-[#3F4A3E]">
              • {levelSubText}
            </span>
          </div>
          <h1 className="font-display truncate text-[24px] font-bold tracking-tight text-[#191C1B]">
            Halo, {userName}! 🌱
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenHistory}
          aria-label="Notifikasi dan Riwayat"
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E7E9E6] text-[#006B29] transition hover:bg-[#DCE0DC] active:scale-95"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#B06000]" />
        </button>
      </section>

      {/* Wallet / Poin ECO-SCAN Card (Forest Green Depth Container) */}
      <section className="relative overflow-hidden rounded-2xl bg-[#006B29] p-5 text-white shadow-md">
        {/* Subtle organic background aura */}
        <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#118738]/50 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-[#94F0DF]/20 blur-xl" />

        <div className="relative z-10 flex flex-col space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] font-semibold tracking-wider text-[#F7FFF2]/90 uppercase">
                Saldo Tabungan Sampah
              </span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-display tabular-nums text-[30px] leading-none font-bold tracking-tight">
                  {points.toLocaleString("id-ID")}
                </span>
                <span className="text-base font-semibold text-[#8FFA9B]">
                  Poin
                </span>
                <span className="ml-1 text-[11px] text-[#F7FFF2]/90">
                  ≈ Rp{rupiahEstimate}
                </span>
              </div>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md">
              <Wallet className="h-6 w-6 text-[#8FFA9B]" />
            </div>
          </div>

          {/* Eco Impact Metric Badge */}
          <div className="flex items-center gap-2 rounded-xl bg-white/12 px-3 py-2 backdrop-blur-xs">
            <Leaf className="h-4 w-4 shrink-0 text-[#8FFA9B]" />
            <span className="text-xs font-medium text-white">
              Dampak Anda:{" "}
              <strong className="font-bold text-[#8FFA9B]">
                {savedKg.toFixed(1).replace(".", ",")} kg E-Waste
              </strong>{" "}
              berhasil terselamatkan dari TPA!
            </span>
          </div>

          {/* Quick Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={onOpenVoucher}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-[#00531E] transition hover:bg-[#F7FFF2] active:scale-[0.98]"
            >
              <Gift className="h-4 w-4" />
              <span>Tukar Voucher</span>
            </button>
            <button
              type="button"
              onClick={onOpenHistory}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-white/15 px-3 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/25 active:scale-[0.98]"
            >
              <History className="h-4 w-4" />
              <span>Riwayat Poin</span>
            </button>
          </div>
        </div>
      </section>

      {/* Layanan & Tukar Poin (4-Column Service Grid from Stitch) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-sm font-bold text-[#191C1B]">
            Layanan & Tukar Poin
          </h2>
          <button
            type="button"
            onClick={onOpenVoucher}
            className="text-xs font-semibold text-[#006B29] hover:underline"
          >
            Lihat Semua
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {SERVICE_TILES.map(({ id, title, subtitle, Icon, bgClass }) => (
            <button
              key={id}
              type="button"
              onClick={onOpenVoucher}
              className="md3-elevation-1 flex flex-col items-center rounded-2xl border border-[#E8EAED] bg-white px-1.5 py-3 text-center transition hover:border-[#006B29]/40 active:scale-95"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${bgClass}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="mt-2 text-[11px] leading-tight font-bold text-[#191C1B]">
                {title}
              </span>
              <span className="mt-0.5 text-[9px] leading-tight text-[#5F6368]">
                {subtitle}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Penjemputan Aktif Card (Matches Stitch KCN/Beranda) */}
      {activePickup ? (
        <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#1E8E3E]" />
              <span className="text-xs font-bold text-[#191C1B]">
                Penjemputan Aktif
              </span>
              <span className="rounded-full bg-[#CEEAD6] px-2 py-0.5 text-[10px] font-bold text-[#0C5223]">
                Sedang Berlangsung
              </span>
            </div>
            <span className="font-mono text-[11px] font-semibold text-[#5F6368]">
              #{activePickup.id}
            </span>
          </div>

          <div className="mt-3 flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F2F4F1] text-[#006B29]">
              <Tv className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-[#191C1B]">
                {activePickup.title}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-[#3F4A3E]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#006B29]" />
                <span className="truncate">
                  {activePickup.courierName || "Pak Budi"} • berjarak ~
                  {activePickup.distanceKm ?? 1.2} km (Tiba dlm{" "}
                  {activePickup.etaMinutes ?? 15} mnt)
                </span>
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between border-t border-[#E8EAED] pt-3">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-[#006B29]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Kurir Mitra Resmi KENCANA</span>
            </span>
            <button
              type="button"
              onClick={() => onTrackActive(activePickup.id)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#006B29] px-3.5 text-xs font-bold text-white transition hover:bg-[#00531E] active:scale-95"
            >
              <span>Lacak Detail</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      ) : (
        <section className="md3-elevation-1 rounded-2xl border border-[#E8EAED] bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#CEEAD6] text-[#0C5223]">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#191C1B]">
                Belum Ada Penjemputan Aktif
              </p>
              <p className="text-[11px] text-[#5F6368]">
                Tekan tombol <strong>SCAN E-Waste</strong> di bawah untuk mulai daur ulang.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
