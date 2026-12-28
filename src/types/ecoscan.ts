export type AccountRole = "warga" | "kurir" | "mitra";

export interface UserAccount {
  id: string;
  role: AccountRole;
  username: string;
  password: string;
  name: string;
  firstName: string;
  level: string;
  address: string;
  phone: string;
  points: number;
  totalSavedKg: number;
  fleetCode?: string;
}

export type MobileTab = "beranda" | "aktivitas" | "edukasi" | "akun";

export type ActiveFlow =
  | { type: "none" }
  | { type: "scan" }
  | { type: "kiosk" }
  | { type: "pickup"; presetId?: string }
  | { type: "point"; record: ActivityRecord };

export type DeviceCondition = "Menyala Normal" | "Rusak Ringan" | "Mati Total";

export type FulfillmentMethod =
  | "Penjemputan ke Rumah"
  | "Antar ke Drop Point Besar"
  | "Tukar Tambah / Donasi";

export type TraceStepStatus = "done" | "active" | "pending";

export interface TraceStep {
  label: string;
  timestamp?: string;
  detail: string;
  status: TraceStepStatus;
}

export interface ActivityRecord {
  id: string;
  qrCode: string;
  title: string;
  category: "box" | "pickup";
  brand: string;
  condition?: DeviceCondition;
  statusText: string;
  statusBadge: "process" | "done";
  estimatedWeightKg: number;
  actualWeightKg?: number;
  pointsEarned: number;
  createdAt: string;
  gpsLocation: string;
  courierName?: string;
  fleetCode?: string;
  distanceKm?: number;
  etaMinutes?: number;
  facilityName?: string;
  fulfillmentMethod?: FulfillmentMethod;
  scheduleSlot?: string;
  hasHazard?: boolean;
  hazardSummary?: string;
  certificateId?: string;
  steps: TraceStep[];
}

export interface LargeAppliancePreset {
  id: string;
  name: string;
  shortName: string;
  categoryLabel: string;
  estimatedWeightKg: number;
  dimensions: string;
  potentialPoints: number;
  crewRequired: number;
  brands: string[];
  hasHazard: boolean;
  hazardTitle: string;
  hazardComponents: string[];
  hazardInstruction: string;
  aiConfidence: number;
}

export interface KioskLocation {
  id: string;
  code: string;
  name: string;
  distanceLabel: string;
  bluetoothDetected: boolean;
  availableSlots: string[];
  address: string;
}

export interface KioskScannedItem {
  id: string;
  name: string;
  category: string;
  weightGrams: number;
  points: number;
  materialNote: string;
}

export interface VoucherItem {
  id: string;
  title: string;
  partner: string;
  pointsCost: number;
  valueText: string;
  category: "e-Wallet" | "Listrik & Pulsa" | "Belanja Hijau";
}

export interface PickupClusterPoint {
  id: string;
  qrCode: string;
  customerName: string;
  address: string;
  district: string;
  itemTitle: string;
  weightKg: number;
  volumeM3: number;
  clusterId: string;
  fleetCode: string;
  status: "Menunggu Kurir" | "Dalam Rute" | "Terjemput";
  mapX: number; // percentage 0-100
  mapY: number; // percentage 0-100
  hasHazard: boolean;
}
