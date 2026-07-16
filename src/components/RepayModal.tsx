"use client";

import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { CONTRACTS, LENDING_POOL_ABI_FULL } from "@/lib/contracts";
import { useLoan } from "@/hooks/useLoan";

export function RepayModal({ vaultAddr, onClose }: { vaultAddr: string; onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const { debt } = useLoan(vaultAddr);
  
  const { writeContract, data: txHash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

    const handleRepay = () => {
    if (!amount || Number(amount) <= 0) return;
    writeContract({
      address: CONTRACTS.LENDING_POOL as `0x${string}`,
      abi: LENDING_POOL_ABI_FULL,
      functionName: "repay",
      args: [vaultAddr as `0x${string}`],
      value: parseEther(amount),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-card p-8 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-lg font-medium text-text-primary">Repay Loan</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-glass-hover flex items-center justify-center hover:bg-border transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {isSuccess ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <p className="text-text-primary font-medium mb-2">Repaid Successfully</p>
            <p className="text-xs text-text-muted font-mono break-all">{txHash}</p>
            <button onClick={onClose} className="mt-6 px-6 py-2 rounded-lg bg-glass-hover text-text-secondary hover:bg-border transition-colors text-sm">Close</button>
          </div>
        ) : (
          <>
            <div className="glass-card p-4 mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-muted">Outstanding Debt</span>
                <span className="text-text-primary">{Number(debt).toFixed(6)} ETH</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Vault</span>
                <span className="text-text-primary font-mono text-xs">{vaultAddr.slice(0, 10)}...</span>
              </div>
            </div>

            <div className="mb-6">
              <label className="text-xs font-medium uppercase tracking-widest text-text-muted mb-2 block">Repay Amount (ETH)</label>
              <input
                type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00" step="0.01" min="0" max={debt}
                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-text-primary text-lg font-light placeholder:text-text-muted focus:outline-none focus:border-border-hover transition-colors"
              />
              <button 
                onClick={() => setAmount(debt)}
                className="text-xs text-text-muted hover:text-text-secondary mt-2 transition-colors"
              >
                Repay full amount
              </button>
            </div>
            {error && (
              <div className="glass-card p-4 mb-4 border border-danger/30">
                <p className="text-xs text-danger">{error.message}</p>
              </div>
            )}
            <button
              onClick={handleRepay}
              disabled={!amount || Number(amount) <= 0 || isPending || isConfirming}
              className="w-full py-3 rounded-xl bg-text-primary text-surface font-medium text-sm disabled:opacity-30 hover:bg-accent-hover transition-colors"
            >
              {isPending || isConfirming ? "Repaying..." : `Repay ${amount || "0"} ETH`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}