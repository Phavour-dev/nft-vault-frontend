"use client";

import { useState, useEffect } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { CONTRACTS, FRACTIONALIZER_ABI, NFTSHARES_ABI } from "@/lib/contracts";
import { useFractionalized } from "@/hooks/useFractionalized";

export function RedeemModal({ vaultAddr, onClose }: { vaultAddr: string; onClose: () => void }) {
  const { sharesAddr, balance, totalSupply, symbol } = useFractionalized(vaultAddr);
  const [step, setStep] = useState<"approve" | "redeem" | "success">("approve");

  const { writeContract: approve, data: approveTx, isPending: approvePending } = useWriteContract();
  const { writeContract: redeem, data: redeemTx, isPending: redeemPending } = useWriteContract();

  const { isSuccess: approveSuccess } = useWaitForTransactionReceipt({ hash: approveTx });
  const { isSuccess: redeemSuccess } = useWaitForTransactionReceipt({ hash: redeemTx });

  useEffect(() => { if (approveSuccess) setStep("redeem"); }, [approveSuccess]);
  useEffect(() => { if (redeemSuccess) setStep("success"); }, [redeemSuccess]);

 const canRedeem = Number(balance) >= Number(totalSupply);

  console.log("vaultAddr:", vaultAddr);
  console.log("sharesAddr:", sharesAddr);
  console.log("balance:", balance);
  console.log("totalSupply:", totalSupply);

  const handleApprove = () => {
    approve({
      address: sharesAddr as `0x${string}`,
      abi: NFTSHARES_ABI,
      functionName: "approve",
      args: [CONTRACTS.FRACTIONALIZER, BigInt(balance)],
    });
  };

  const handleRedeem = () => {
    redeem({
      address: CONTRACTS.FRACTIONALIZER as `0x${string}`,
      abi: FRACTIONALIZER_ABI,
      functionName: "redeem",
      args: [vaultAddr as `0x${string}`],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-card p-8 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-lg font-medium text-text-primary">Redeem NFT</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-glass-hover flex items-center justify-center hover:bg-border transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {step === "success" ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <p className="text-text-primary font-medium mb-2">NFT Redeemed!</p>
            <p className="text-sm text-text-secondary">Your NFT has been returned</p>
            <button onClick={onClose} className="mt-6 px-6 py-2 rounded-lg bg-glass-hover text-text-secondary hover:bg-border transition-colors text-sm">Close</button>
          </div>
        ) : (
          <>
            <div className="glass-card p-4 mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-muted">Your Shares</span>
                <span className="text-text-primary">{Number(balance).toFixed(0)} {symbol}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-muted">Total Supply</span>
                <span className="text-text-primary">{Number(totalSupply).toFixed(0)} {symbol}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Vault</span>
                <span className="text-text-primary font-mono text-xs">{vaultAddr.slice(0, 10)}...</span>
              </div>
            </div>

            {!canRedeem && (
              <p className="text-xs text-warning mb-4">
                You need all {Number(totalSupply).toFixed(0)} {symbol} to redeem. You have {Number(balance).toFixed(0)}.
              </p>
            )}

            {step === "approve" && (
              <button onClick={handleApprove} disabled={!canRedeem || approvePending}
                className="w-full py-3 rounded-xl bg-text-primary text-surface font-medium text-sm disabled:opacity-30 hover:bg-accent-hover transition-colors">
                {approvePending ? "Approving..." : "Approve Shares"}
              </button>
            )}

            {step === "redeem" && (
              <button onClick={handleRedeem} disabled={redeemPending}
                className="w-full py-3 rounded-xl bg-text-primary text-surface font-medium text-sm disabled:opacity-30 hover:bg-accent-hover transition-colors">
                {redeemPending ? "Redeeming..." : "Redeem NFT"}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}