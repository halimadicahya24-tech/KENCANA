"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  LayoutDashboard,
  Leaf,
  Lock,
  LogIn,
  MapPin,
  Phone,
  Smartphone,
  Sparkles,
  Truck,
  User,
  UserPlus,
} from "lucide-react";
import { AccountRole, UserAccount } from "@/types/ecoscan";

interface AuthScreenProps {
  accounts: UserAccount[];
  onLoginSuccess: (account: UserAccount) => void;
  onRegisterSuccess: (newAccount: UserAccount) => void;
}

const ROLE_OPTIONS: {
  id: AccountRole;
  label: string;
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "warga",
    label: "Warga",
    desc: "Setor Box & Jemput Barang",
    Icon: Smartphone,
  },
  {
    id: "kurir",
    label: "Kurir",
    desc: "Validasi QR & Rute",
    Icon: Truck,
  },
  {
    id: "mitra",
    label: "Mitra",
    desc: "Dashboard & Sertifikat",
    Icon: LayoutDashboard,
  },
];

export function AuthScreen({
  accounts,
  onLoginSuccess,
  onRegisterSuccess,
}: AuthScreenProps) {
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);

  // Login form state
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  // Register form state
  const [regRole, setRegRole] = useState<AccountRole>("warga");
  const [regName, setRegName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regFleet, setRegFleet] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regError, setRegError] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const normalizedUser = loginUsername.trim().toLowerCase();
    if (!normalizedUser || !loginPassword) {
      setLoginError("Masukkan username dan kata sandi Anda.");
      return;
    }

    const found = accounts.find(
      (acc) =>
        acc.username.toLowerCase() === normalizedUser &&
        acc.password === loginPassword
    );

    if (!found) {
      setLoginError("Username atau kata sandi tidak sesuai.");
      return;
    }

    onLoginSuccess(found);
  };

  const handleQuickFill = (username: string, password: string) => {
    setLoginUsername(username);
    setLoginPassword(password);
    setLoginError(null);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    const trimmedName = regName.trim();
    const trimmedUsername = regUsername.trim().toLowerCase();
    const trimmedPhone = regPhone.trim();
    const trimmedAddress = regAddress.trim();

    if (!trimmedName || !trimmedUsername || !trimmedAddress || !regPassword) {
      setRegError("Mohon lengkapi nama, username, alamat/wilayah, dan kata sandi.");
      return;
    }

    if (!/^[a-z0-9._-]{3,24}$/.test(trimmedUsername)) {
      setRegError(
        "Username harus 3–24 karakter (huruf kecil, angka, titik, atau garis bawah)."
      );
      return;
    }

    if (accounts.some((acc) => acc.username.toLowerCase() === trimmedUsername)) {
      setRegError("Username sudah digunakan. Silakan pilih username lain.");
      return;
    }

    if (regPassword.length < 6) {
      setRegError("Kata sandi minimal 6 karakter.");
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    const firstName = trimmedName.split(/\s+/)[0] || trimmedName;
    const randomNum = Math.floor(1000 + Math.random() * 8999);
    const prefix =
      regRole === "kurir" ? "KUR" : regRole === "mitra" ? "MTR" : "USR";
    const defaultLevel =
      regRole === "kurir"
        ? "Petugas Logistik Resmi"
        : regRole === "mitra"
          ? "Mitra Pengelola & Daur Ulang"
          : "Level Hijau • Anggota Baru";

    const newAccount: UserAccount = {
      id: `${prefix}-${randomNum}`,
      role: regRole,
      username: trimmedUsername,
      password: regPassword,
      name: trimmedName,
      firstName,
      level: defaultLevel,
      address: trimmedAddress,
      phone: trimmedPhone || "-",
      points: 0,
      totalSavedKg: 0,
      fleetCode:
        regRole === "kurir"
          ? regFleet.trim() || "Armada B-1204-ECO"
          : undefined,
    };

    onRegisterSuccess(newAccount);
  };

  return (
    <div className="flex min-h-full flex-col justify-between bg-[#F8F9FA] px-4 py-6">
      <div className="space-y-5">
        {/* Brand Intro */}
        <header className="text-center">
          <img
            src="/images/kencana-logo.jpg"
            alt="Logo KENCANA"
            className="mx-auto h-16 w-16 rounded-2xl object-cover shadow-md"
          />
          <h1 className="mt-3 text-[24px] font-extrabold tracking-tight text-[#191C1B]">
            KENCANA
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[#444746]">
            Masuk atau buat akun warga untuk mengakses layanan setor Kiosk Box dan
            penjemputan e-waste.
          </p>
        </header>

        {/* Segmented Auth Mode Toggle */}
        <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[#E0E2EC] bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setAuthTab("login");
              setLoginError(null);
            }}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full text-xs font-bold transition ${
              authTab === "login"
                ? "bg-[#1E8E3E] text-white"
                : "text-[#444746] hover:bg-[#F1F3F4]"
            }`}
          >
            <LogIn className="h-4 w-4" />
            <span>Masuk</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab("register");
              setRegError(null);
            }}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full text-xs font-bold transition ${
              authTab === "register"
                ? "bg-[#1E8E3E] text-white"
                : "text-[#444746] hover:bg-[#F1F3F4]"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            <span>Buat Akun</span>
          </button>
        </div>

        {/* LOGIN FORM */}
        {authTab === "login" ? (
          <div className="space-y-4">
            <form
              onSubmit={handleLoginSubmit}
              className="md3-elevation-1 space-y-3.5 rounded-2xl border border-[#E0E2EC] bg-white p-4"
            >
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-bold text-[#191C1B]"
                >
                  Username
                </label>
                <div className="relative mt-1.5">
                  <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#444746]" />
                  <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Contoh: sarah.wijaya"
                    className="h-12 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] pr-4 pl-10 text-sm text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-[#191C1B]"
                >
                  Kata Sandi
                </label>
                <div className="relative mt-1.5">
                  <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#444746]" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="h-12 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] pr-11 pl-10 text-sm text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
                    className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#444746] hover:bg-[#ECEEEC]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-[#FFDAD6] p-3 text-xs font-medium text-[#93000A]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333] active:scale-[0.98]"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk ke Aplikasi</span>
              </button>
            </form>

            {/* Quick Account Reference for Warga */}
            <div className="space-y-2 rounded-2xl border border-[#1E8E3E]/25 bg-[#F2F7F3] p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0C5223]">
                <Sparkles className="h-4 w-4 text-[#1E8E3E]" />
                <span>Akun Warga Tersedia</span>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-[#CEEAD6] px-2 py-0.5 text-[10px] font-bold text-[#0C5223]">
                      Warga
                    </span>
                    <span className="truncate font-bold text-[#191C1B]">
                      Sarah Wijaya
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-[#444746]">
                    sarah.wijaya / ecoscan123
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleQuickFill("sarah.wijaya", "ecoscan123")}
                  className="shrink-0 rounded-full bg-[#F1F3F4] px-3 py-1.5 text-[11px] font-bold text-[#191C1B] transition hover:bg-[#CEEAD6] hover:text-[#0C5223]"
                >
                  Isi
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* REGISTER FORM */
          <form
            onSubmit={handleRegisterSubmit}
            className="md3-elevation-1 space-y-3.5 rounded-2xl border border-[#E0E2EC] bg-white p-4"
          >

            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-bold text-[#191C1B]"
              >
                {regRole === "mitra" ? "Nama Organisasi / Mitra" : "Nama Lengkap"}
              </label>
              <div className="relative mt-1">
                <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#444746]" />
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder={
                    regRole === "mitra"
                      ? "Contoh: Bank Sampah Hijau"
                      : "Contoh: Budi Pratama"
                  }
                  className="h-12 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] pr-4 pl-10 text-sm text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-username"
                  className="block text-xs font-bold text-[#191C1B]"
                >
                  Username
                </label>
                <input
                  id="reg-username"
                  type="text"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="budi.pratama"
                  className="mt-1 h-12 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] px-3.5 text-sm text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                />
              </div>
              <div>
                <label
                  htmlFor="reg-phone"
                  className="block text-xs font-bold text-[#191C1B]"
                >
                  No. WhatsApp / Telp
                </label>
                <div className="relative mt-1">
                  <Phone className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#444746]" />
                  <input
                    id="reg-phone"
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0812xxxx"
                    className="h-12 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] pr-3 pl-9 text-sm text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-address"
                className="block text-xs font-bold text-[#191C1B]"
              >
                {regRole === "kurir"
                  ? "Area Tugas / Pool Armada"
                  : regRole === "mitra"
                    ? "Lokasi Fasilitas Daur Ulang"
                    : "Alamat Rumah (Untuk Penjemputan)"}
              </label>
              <div className="relative mt-1">
                <MapPin className="absolute top-3.5 left-3.5 h-4 w-4 text-[#444746]" />
                <input
                  id="reg-address"
                  type="text"
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="Jl. Melati No. 10, Jakarta"
                  className="h-12 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] pr-4 pl-10 text-sm text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                />
              </div>
            </div>

            {regRole === "kurir" && (
              <div>
                <label
                  htmlFor="reg-fleet"
                  className="block text-xs font-bold text-[#191C1B]"
                >
                  Kode Armada (Opsional)
                </label>
                <input
                  id="reg-fleet"
                  type="text"
                  value={regFleet}
                  onChange={(e) => setRegFleet(e.target.value)}
                  placeholder="Contoh: Armada B-1204-ECO"
                  className="mt-1 h-12 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] px-3.5 text-sm text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-bold text-[#191C1B]"
                >
                  Kata Sandi
                </label>
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Min. 6 karakter"
                  className="mt-1 h-12 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] px-3.5 text-sm text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                />
              </div>
              <div>
                <label
                  htmlFor="reg-confirm"
                  className="block text-xs font-bold text-[#191C1B]"
                >
                  Ulangi Sandi
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? "text" : "password"}
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang sandi"
                  className="mt-1 h-12 w-full rounded-xl border border-[#E0E2EC] bg-[#F8F9FA] px-3.5 text-sm text-[#191C1B] outline-none focus:border-2 focus:border-[#1E8E3E]"
                />
              </div>
            </div>

            {regError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-[#FFDAD6] p-3 text-xs font-medium text-[#93000A]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{regError}</span>
              </div>
            )}

            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1E8E3E] px-5 text-sm font-semibold text-white transition hover:bg-[#137333] active:scale-[0.98]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Daftar & Masuk Sekarang</span>
            </button>
          </form>
        )}
      </div>

      <p className="mt-6 text-center text-[11px] text-[#444746]">
        Tampilan aplikasi otomatis menyesuaikan hak akses tipe akun Anda.
      </p>
    </div>
  );
}
