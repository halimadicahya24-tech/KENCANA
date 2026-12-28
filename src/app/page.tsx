"use client";

import React, { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { AkunTab } from "@/components/mobile/AkunTab";
import { AktivitasTab } from "@/components/mobile/AktivitasTab";
import { AuthScreen } from "@/components/mobile/AuthScreen";
import { BottomNav } from "@/components/mobile/BottomNav";
import { CourierModeView } from "@/components/mobile/CourierModeView";
import { EdukasiTab } from "@/components/mobile/EdukasiTab";
import { HomeTab } from "@/components/mobile/HomeTab";
import { KioskBoxFlow } from "@/components/mobile/KioskBoxFlow";
import { PenyetoranSelesaiScreen } from "@/components/mobile/PenyetoranSelesaiScreen";
import { PickupFlow } from "@/components/mobile/PickupFlow";
import { ScanningKameraScreen } from "@/components/mobile/ScanningKameraScreen";
import { PartnerDashboardView } from "@/components/partner/PartnerDashboardView";
import {
  INITIAL_ACCOUNTS,
  INITIAL_ACTIVITIES,
  INITIAL_CLUSTER_POINTS,
} from "@/data/mockData";
import {
  ActiveFlow,
  ActivityRecord,
  MobileTab,
  PickupClusterPoint,
  UserAccount,
  VoucherItem,
} from "@/types/ecoscan";

const STORAGE_ACCOUNTS_KEY = "ecoscan_accounts_v1";
const STORAGE_SESSION_KEY = "ecoscan_current_user_id_v1";

const ROLE_BADGE_MAP: Record<
  UserAccount["role"],
  { label: string; className: string }
> = {
  warga: { label: "Akun Warga", className: "bg-[#CEEAD6] text-[#0C5223]" },
  kurir: { label: "Akun Kurir", className: "bg-[#E0E2EC] text-[#191C1B]" },
  mitra: { label: "Akun Mitra", className: "bg-[#B2DFDB] text-[#004D40]" },
};

export default function EcoScanHubPage() {
  const [activeTab, setActiveTab] = useState<MobileTab>("beranda");
  const [activeFlow, setActiveFlow] = useState<ActiveFlow>({ type: "none" });

  const [accounts, setAccounts] = useState<UserAccount[]>(INITIAL_ACCOUNTS);
  const [currentUserId, setCurrentUserId] = useState<string | null>(
    INITIAL_ACCOUNTS[0].id
  );
  const [hydrated, setHydrated] = useState(false);

  const [activities, setActivities] =
    useState<ActivityRecord[]>(INITIAL_ACTIVITIES);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(
    INITIAL_ACTIVITIES[0].id
  );
  const [redeemedVoucherIds, setRedeemedVoucherIds] = useState<string[]>([]);
  const [clusterPoints, setClusterPoints] = useState<PickupClusterPoint[]>(
    INITIAL_CLUSTER_POINTS
  );

  // Hydrate saved accounts & session; backfill role and ensure all 3 default role accounts exist
  useEffect(() => {
    try {
      const rawAccounts = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
      let loadedAccounts = INITIAL_ACCOUNTS;
      if (rawAccounts) {
        const parsed = JSON.parse(rawAccounts) as Partial<UserAccount>[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized: UserAccount[] = parsed
            .filter((item): item is UserAccount => Boolean(item && item.username))
            .map((item) => ({
              ...item,
              role: item.role || "warga",
            }));

          const existingUsernames = new Set(
            normalized.map((a) => a.username.toLowerCase())
          );
          const missingDefaults = INITIAL_ACCOUNTS.filter(
            (def) => !existingUsernames.has(def.username.toLowerCase())
          );
          loadedAccounts = [...missingDefaults, ...normalized];
        }
      }
      setAccounts(loadedAccounts);

      const savedSessionId = localStorage.getItem(STORAGE_SESSION_KEY);
      if (savedSessionId === "__LOGGED_OUT__") {
        setCurrentUserId(null);
      } else if (
        savedSessionId &&
        loadedAccounts.some((a) => a.id === savedSessionId)
      ) {
        setCurrentUserId(savedSessionId);
      }
    } catch {
      // Ignore storage errors in restricted environments
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist accounts when updated
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage errors
    }
  }, [accounts, hydrated]);

  // Persist session ID when updated
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_SESSION_KEY,
        currentUserId ? currentUserId : "__LOGGED_OUT__"
      );
    } catch {
      // Ignore storage errors
    }
  }, [currentUserId, hydrated]);

  const currentUser =
    accounts.find((acc) => acc.id === currentUserId) || null;

  const activePickup = activities.find(
    (a) => a.category === "pickup" && a.statusBadge === "process"
  );
  const activeProcessCount = activities.filter(
    (a) => a.statusBadge === "process"
  ).length;

  const updateCurrentUserStats = (deltaPoints: number, deltaKg: number) => {
    if (!currentUserId) return;
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === currentUserId
          ? {
              ...acc,
              points: Math.max(0, acc.points + deltaPoints),
              totalSavedKg: Number((acc.totalSavedKg + deltaKg).toFixed(2)),
            }
          : acc
      )
    );
  };

  const handleLoginSuccess = (account: UserAccount) => {
    setCurrentUserId(account.id);
    setActiveTab("beranda");
    setActiveFlow({ type: "none" });
  };

  const handleRegisterSuccess = (newAccount: UserAccount) => {
    setAccounts((prev) => [...prev, newAccount]);
    setCurrentUserId(newAccount.id);
    setActiveTab("beranda");
    setActiveFlow({ type: "none" });
  };

  const handleLogout = () => {
    setCurrentUserId(null);
    setActiveFlow({ type: "none" });
    setActiveTab("beranda");
  };

  const handleCompleteKioskDeposit = (record: ActivityRecord) => {
    setActivities((prev) => [record, ...prev]);
    updateCurrentUserStats(record.pointsEarned, record.estimatedWeightKg);
    setSelectedActivityId(record.id);
    setActiveFlow({ type: "point", record });
  };

  const handleConfirmPickup = (record: ActivityRecord) => {
    if (!currentUser) return;
    setActivities((prev) => [record, ...prev]);
    setSelectedActivityId(record.id);

    if (record.statusBadge === "done") {
      updateCurrentUserStats(record.pointsEarned, record.estimatedWeightKg);
      setActiveFlow({ type: "point", record });
      return;
    }

    const newClusterPoint: PickupClusterPoint = {
      id: record.id,
      qrCode: record.qrCode,
      customerName: currentUser.name,
      address: currentUser.address,
      district: "Jakarta Selatan",
      itemTitle: record.title,
      weightKg: record.estimatedWeightKg,
      volumeM3: Number((record.estimatedWeightKg * 0.012).toFixed(2)),
      clusterId: "KLASTER-SELATAN-A",
      fleetCode: "B-1204-ECO",
      status: "Menunggu Kurir",
      mapX: 48,
      mapY: 62,
      hasHazard: true,
    };
    setClusterPoints((prev) => [newClusterPoint, ...prev]);

    updateCurrentUserStats(record.pointsEarned, record.estimatedWeightKg);
    setActiveFlow({ type: "point", record });
  };

  const handleRedeemVoucher = (voucher: VoucherItem) => {
    if (!currentUser || currentUser.points < voucher.pointsCost) return;
    updateCurrentUserStats(-voucher.pointsCost, 0);
    setRedeemedVoucherIds((prev) => [...prev, voucher.id]);
  };

  const handleCourierValidate = (pointId: string, actualWeightKg: number) => {
    setClusterPoints((prev) =>
      prev.map((pt) =>
        pt.id === pointId ? { ...pt, status: "Terjemput", weightKg: actualWeightKg } : pt
      )
    );
    setActivities((prev) =>
      prev.map((act) => {
        if (act.id !== pointId) return act;
        return {
          ...act,
          actualWeightKg,
          statusText: "Dipindai Kurir • Menuju Fasilitas Resmi",
          steps: act.steps.map((s, idx) => {
            if (idx === 0 || idx === 1) {
              return {
                ...s,
                status: "done",
                timestamp: idx === 1 ? "Baru saja • Tervalidasi Kurir" : s.timestamp,
                detail:
                  idx === 1
                    ? `Dipindai ${currentUser?.name || "Kurir"} • Berat aktual ${actualWeightKg} kg`
                    : s.detail,
              };
            }
            if (idx === 2) {
              return { ...s, status: "active", timestamp: "Dalam perjalanan" };
            }
            return s;
          }),
        };
      })
    );
  };

  const handleIssueCertificate = (activityId: string) => {
    setActivities((prev) =>
      prev.map((act) => {
        if (act.id !== activityId) return act;
        return {
          ...act,
          statusBadge: "done",
          statusText: "Selesai Didaur Ulang",
          certificateId: `CERT-ECO-${act.id}`,
          steps: act.steps.map((s) => ({
            ...s,
            status: "done",
            timestamp: s.timestamp || `Terverifikasi ${currentUser?.name || "Mitra"}`,
          })),
        };
      })
    );
  };

  const roleBadge = currentUser ? ROLE_BADGE_MAP[currentUser.role] : null;

  return (
    <div className="min-h-screen bg-[#F2F4F1] text-[#191C1B]">
      {/* Minimalist Top Bar: Brand + Active Role Status + Logout (No manual mode switcher) */}
      <header className="no-print sticky top-0 z-40 border-b border-[#E0E2EC] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <img
              src="/images/kencana-logo.jpg"
              alt="Logo KENCANA"
              className="h-8 w-8 rounded-xl object-cover"
            />
            <div>
              <span className="font-display text-sm font-extrabold tracking-tight text-[#191C1B]">
                KENCANA
              </span>
              {roleBadge && (
                <span
                  className={`ml-2 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${roleBadge.className}`}
                >
                  {roleBadge.label}
                </span>
              )}
            </div>
          </div>

          {currentUser && (
            <div className="flex items-center gap-2.5">
              <span className="hidden text-xs font-medium text-[#444746] sm:inline">
                {currentUser.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar dari Akun"
                aria-label="Keluar dari Akun"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E0E2EC] bg-white px-3.5 text-xs font-semibold text-[#93000A] transition hover:bg-[#FFDAD6]/40"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Role-Based Routing */}
      {currentUser?.role === "mitra" ? (
        <PartnerDashboardView
          partnerUser={currentUser}
          clusterPoints={clusterPoints}
          activities={activities}
          onIssueCertificate={handleIssueCertificate}
        />
      ) : (
        <main className="flex justify-center py-0 sm:px-4 sm:py-6">
          {/* Mobile Viewport Shell (Fixed height so BottomNav always stays pinned at bottom) */}
          <div className="relative flex h-[calc(100dvh-56px)] w-full flex-col overflow-hidden bg-[#F8F9FA] sm:h-[calc(100dvh-96px)] sm:max-h-[844px] sm:max-w-[412px] sm:rounded-[32px] sm:border sm:border-[#E0E2EC] sm:shadow-xl">
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {!currentUser ? (
                <AuthScreen
                  accounts={accounts}
                  onLoginSuccess={handleLoginSuccess}
                  onRegisterSuccess={handleRegisterSuccess}
                />
              ) : currentUser.role === "kurir" ? (
                <CourierModeView
                  courierUser={currentUser}
                  clusterPoints={clusterPoints}
                  onValidatePickup={handleCourierValidate}
                  onLogout={handleLogout}
                />
              ) : activeFlow.type === "scan" ? (
                <ScanningKameraScreen
                  onClose={() => setActiveFlow({ type: "none" })}
                  onSelectKiosk={() => setActiveFlow({ type: "kiosk" })}
                  onSelectPickup={(largePreset) =>
                    setActiveFlow({ type: "pickup", presetId: largePreset.id })
                  }
                />
              ) : activeFlow.type === "kiosk" ? (
                <KioskBoxFlow
                  userId={currentUser.id}
                  onClose={() => setActiveFlow({ type: "none" })}
                  onCompleteDeposit={handleCompleteKioskDeposit}
                />
              ) : activeFlow.type === "pickup" ? (
                <PickupFlow
                  userName={currentUser.name}
                  userAddress={currentUser.address}
                  currentPoints={currentUser.points}
                  initialPresetId={activeFlow.presetId}
                  onClose={() => setActiveFlow({ type: "none" })}
                  onConfirmPickup={handleConfirmPickup}
                />
              ) : activeFlow.type === "point" ? (
                <PenyetoranSelesaiScreen
                  record={activeFlow.record}
                  updatedPoints={currentUser.points}
                  onGoHome={() => {
                    setActiveFlow({ type: "none" });
                    setActiveTab("beranda");
                  }}
                  onGoAktivitas={() => {
                    setActiveFlow({ type: "none" });
                    setActiveTab("aktivitas");
                  }}
                />
              ) : activeTab === "beranda" ? (
                <HomeTab
                  userName={currentUser.firstName}
                  userLevel={currentUser.level}
                  points={currentUser.points}
                  savedKg={currentUser.totalSavedKg}
                  activePickup={activePickup}
                  onStartScan={() => setActiveFlow({ type: "scan" })}
                  onStartKiosk={() => setActiveFlow({ type: "kiosk" })}
                  onStartPickup={() => setActiveFlow({ type: "pickup" })}
                  onOpenVoucher={() => setActiveTab("akun")}
                  onOpenHistory={() => setActiveTab("aktivitas")}
                  onTrackActive={(id) => {
                    setSelectedActivityId(id);
                    setActiveTab("aktivitas");
                  }}
                />
              ) : activeTab === "aktivitas" ? (
                <AktivitasTab
                  activities={activities}
                  selectedId={selectedActivityId}
                  onSelectId={setSelectedActivityId}
                />
              ) : activeTab === "edukasi" ? (
                <EdukasiTab
                  onStartKiosk={() => setActiveFlow({ type: "kiosk" })}
                  onStartPickup={() => setActiveFlow({ type: "pickup" })}
                />
              ) : (
                <AkunTab
                  user={currentUser}
                  onLogout={handleLogout}
                />
              )}
            </div>

            {/* Bottom Navigation Bar (Warga role only, 4 Tabs + Center SCAN per Stitch) */}
            {currentUser?.role === "warga" && activeFlow.type === "none" && (
              <BottomNav
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                onStartScan={() => setActiveFlow({ type: "scan" })}
                activeProcessCount={activeProcessCount}
              />
            )}
          </div>
        </main>
      )}
    </div>
  );
}
