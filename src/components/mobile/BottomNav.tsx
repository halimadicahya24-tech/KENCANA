"use client";

import React from "react";
import {
  BookOpen,
  Leaf,
  QrCode,
  Truck,
  User,
} from "lucide-react";
import { MobileTab } from "@/types/ecoscan";

interface BottomNavProps {
  activeTab: MobileTab;
  onChangeTab: (tab: MobileTab) => void;
  onStartScan: () => void;
  activeProcessCount: number;
}

export function BottomNav({
  activeTab,
  onChangeTab,
  onStartScan,
  activeProcessCount,
}: BottomNavProps) {
  const leftItems: {
    id: MobileTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "beranda", label: "Beranda", Icon: Leaf },
    { id: "aktivitas", label: "Aktivitas", Icon: Truck },
  ];

  const rightItems: {
    id: MobileTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "edukasi", label: "Edukasi", Icon: BookOpen },
    { id: "akun", label: "Akun", Icon: User },
  ];

  const renderTab = ({
    id,
    label,
    Icon,
  }: {
    id: MobileTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }) => {
    const isActive = activeTab === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => onChangeTab(id)}
        className="group flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl transition"
      >
        <div
          className={`relative flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
            isActive
              ? "bg-[#CEEAD6] text-[#0C5223]"
              : "text-[#444746] group-hover:bg-[#F1F3F4]"
          }`}
        >
          <Icon className="h-4.5 w-4.5" />
          {id === "aktivitas" && activeProcessCount > 0 && (
            <span className="absolute -top-0.5 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#006B29] px-1 text-[10px] font-bold text-white">
              {activeProcessCount}
            </span>
          )}
        </div>
        <span
          className={`text-[10px] leading-none ${
            isActive ? "font-bold text-[#006B29]" : "font-medium text-[#444746]"
          }`}
        >
          {label}
        </span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Navigasi utama aplikasi"
      className="z-30 shrink-0 border-t border-[#E0E2EC] bg-white/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md"
    >
      <div className="grid grid-cols-5 items-end gap-1">
        {leftItems.map(renderTab)}

        {/* Center Prominent SCAN E-Waste Button (Matches Stitch KCN/Beranda) */}
        <button
          type="button"
          onClick={onStartScan}
          className="flex flex-col items-center justify-center gap-1 pb-0.5 transition active:scale-95"
        >
          <div className="-mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#006B29] text-white shadow-lg ring-4 ring-white transition hover:bg-[#00531E]">
            <QrCode className="h-6 w-6" />
          </div>
          <span className="text-[10px] leading-none font-bold text-[#006B29]">
            SCAN
          </span>
        </button>

        {rightItems.map(renderTab)}
      </div>
    </nav>
  );
}
