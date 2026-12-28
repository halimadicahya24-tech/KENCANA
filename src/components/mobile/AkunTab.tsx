"use client";

import React from "react";
import { LogOut, MapPin } from "lucide-react";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { UserAccount } from "@/types/ecoscan";

interface AkunTabProps {
  user: UserAccount;
  onLogout: () => void;
}

export function AkunTab({ user, onLogout }: AkunTabProps) {
  const initials =
    user.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "EC";

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-28">
      {/* User Identity Card */}
      <section className="md3-elevation-1 rounded-2xl border border-[#E0E2EC] bg-white p-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1E8E3E] text-lg font-extrabold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-bold text-[#191C1B]">
                {user.name}
              </h1>
              <span className="shrink-0 rounded-full bg-[#CEEAD6] px-2 py-0.5 text-[10px] font-bold text-[#0C5223] uppercase">
                Akun Warga
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#444746]">
              @{user.username}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-[#1E8E3E]">
              {user.level}
            </p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-[#444746]">
              <MapPin className="h-3 w-3 shrink-0" />
              <span>{user.address}</span>
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F8F9FA] p-3">
          <div>
            <p className="text-[11px] text-[#444746]">ID Akun Kiosk & QR</p>
            <p className="font-mono text-sm font-bold text-[#191C1B]">
              {user.id}
            </p>
            <p className="mt-1 text-[11px] text-[#1E8E3E]">
              Total kontribusi:{" "}
              <strong>{user.totalSavedKg.toFixed(1).replace(".", ",")} kg</strong>{" "}
              e-waste
            </p>
          </div>
          <div className="rounded-lg border border-[#E0E2EC] bg-white p-1.5">
            <QrCodeSvg value={`ECOSCAN-USER-${user.id}`} size={64} />
          </div>
        </div>
      </section>

      {/* Logout Button */}
      <section className="pt-1">
        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#BA1A1A]/35 bg-[#FFDAD6]/40 px-5 text-sm font-bold text-[#93000A] transition hover:bg-[#FFDAD6]/70 active:scale-[0.98]"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar dari Akun (Logout)</span>
        </button>
      </section>
    </div>
  );
}
