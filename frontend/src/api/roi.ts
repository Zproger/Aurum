import { api } from "@/api/client";

export interface RoiDepositApiItem {
  id: number;
  name: string | null;
  amount: string | null;
  rate: string | null;
}

export interface RoiDepositSaveItem {
  name: string | null;
  amount: string | null;
  rate: string | null;
}

export function fetchRoiDeposits() {
  return api.get<RoiDepositApiItem[]>("/roi/deposits");
}

export function saveRoiDeposits(deposits: RoiDepositSaveItem[]) {
  return api.put<RoiDepositApiItem[]>("/roi/deposits", { deposits });
}
