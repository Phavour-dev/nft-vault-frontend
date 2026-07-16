"use client";

import { useReadContract } from "wagmi";
import { CONTRACTS, LENDING_POOL_ABI_FULL } from "@/lib/contracts";
import { formatEther } from "viem";

export function useLoan(vaultAddr: string) {
  const { data: debt, isLoading: debtLoading } = useReadContract({
    address: CONTRACTS.LENDING_POOL as `0x${string}`,
    abi: LENDING_POOL_ABI_FULL,
    functionName: "getDebt",
    args: [vaultAddr as `0x${string}`],
    query: { enabled: !!vaultAddr },
  });

  const { data: healthFactor, isLoading: healthLoading } = useReadContract({
    address: CONTRACTS.LENDING_POOL as `0x${string}`,
    abi: LENDING_POOL_ABI_FULL,
    functionName: "getHealthFactor",
    args: [vaultAddr as `0x${string}`],
    query: { enabled: !!vaultAddr },
  });

  return {
    debt: debt ? formatEther(debt as bigint) : "0",
    healthFactor: healthFactor ? (Number(healthFactor as bigint) / 1e18).toFixed(2) : "0",
    isLoading: debtLoading || healthLoading,
  };
}