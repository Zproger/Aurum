import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchRoiDeposits, saveRoiDeposits } from "@/api/roi";

export function useRoiDeposits() {
  return useQuery({ queryKey: ["roi-deposits"], queryFn: fetchRoiDeposits });
}

export function useSaveRoiDeposits() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveRoiDeposits,
    onSuccess: (data) => queryClient.setQueryData(["roi-deposits"], data),
  });
}
