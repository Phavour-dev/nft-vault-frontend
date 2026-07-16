"use client";

import { useReadContract } from "wagmi";
import { useAccount } from "wagmi";
import { CONTRACTS, FRACTIONALIZER_ABI, NFTSHARES_ABI } from "@/lib/contracts";
import { formatEther } from "viem";

export function useFractionalized(vaultAddr: string) {
  const { address } = useAccount();

  const { data: sharesData } = useReadContract({
    address: CONTRACTS.FRACTIONALIZER as `0x${string}`,
    abi: FRACTIONALIZER_ABI,
    functionName: "vaultToShares",
    args: [vaultAddr as `0x${string}`],
    query: { enabled: !!vaultAddr },
  });

  const sharesAddr = (sharesData as string) || "";

  const { data: balanceData } = useReadContract({
    address: sharesAddr as `0x${string}`,
    abi: NFTSHARES_ABI,
    functionName: "balanceOf",
    args: [address as `0x${string}`],
    query: { enabled: !!sharesAddr && !!address && sharesAddr !== "0x0000000000000000000000000000000000000000" },
  });

  const { data: totalSupplyData } = useReadContract({
    address: sharesAddr as `0x${string}`,
    abi: NFTSHARES_ABI,
    functionName: "totalSupply",
    query: { enabled: !!sharesAddr && sharesAddr !== "0x0000000000000000000000000000000000000000" },
  });

  const { data: symbolData } = useReadContract({
    address: sharesAddr as `0x${string}`,
    abi: NFTSHARES_ABI,
    functionName: "symbol",
    query: { enabled: !!sharesAddr && sharesAddr !== "0x0000000000000000000000000000000000000000" },
  });

    return {
    sharesAddr,
    balance: balanceData ? String(balanceData as bigint) : "0",
    totalSupply: totalSupplyData ? String(totalSupplyData as bigint) : "0",
    symbol: (symbolData as string) || "SHARE",
  };
}