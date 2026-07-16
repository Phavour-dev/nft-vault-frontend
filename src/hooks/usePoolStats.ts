"use client";

import { useReadContracts } from "wagmi";
import { CONTRACTS, LENDING_POOL_ABI } from "@/lib/contracts";
import { formatEther } from "viem";

export function usePoolStats() {
  const { data, isLoading, refetch } = useReadContracts({
    contracts: [
      {
        address: CONTRACTS.LENDING_POOL as `0x${string}`,
        abi: LENDING_POOL_ABI,
        functionName: "totalDeposits",
      },
      {
        address: CONTRACTS.LENDING_POOL as `0x${string}`,
        abi: LENDING_POOL_ABI,
        functionName: "totalBorrowed",
      },
      {
        address: CONTRACTS.LENDING_POOL as `0x${string}`,
        abi: LENDING_POOL_ABI,
        functionName: "getBorrowRate",
      },
    ],
  });

  const totalDeposits = data?.[0]?.result ? formatEther(data[0].result as bigint) : "0";
  const totalBorrowed = data?.[1]?.result ? formatEther(data[1].result as bigint) : "0";
  const borrowRate = data?.[2]?.result ? (Number(data[2].result as bigint) / 1e16).toFixed(2) : "0";

  return {
    totalDeposits,
    totalBorrowed,
    borrowRate,
    isLoading,
    refetch,
  };
}