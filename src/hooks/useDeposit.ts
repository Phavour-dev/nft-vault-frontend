"use client";

import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { CONTRACTS, LENDING_POOL_ABI } from "@/lib/contracts";
import { parseEther } from "viem";

export function useDeposit() {
  const { writeContract, data: txHash, isPending, error, reset } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  const deposit = async (amount: string) => {
    try {
      writeContract({
        address: CONTRACTS.LENDING_POOL as `0x${string}`,
        abi: LENDING_POOL_ABI,
        functionName: "deposit",
        value: parseEther(amount),
        args: [],
      });
    } catch (e) {
      console.error("Deposit error:", e);
    }
  };

  return {
    deposit,
    txHash,
    isPending,
    isConfirming,
    isSuccess,
    error,
    reset,
  };
}