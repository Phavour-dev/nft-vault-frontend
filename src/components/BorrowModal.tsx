"use client";

import { useState, useEffect } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { parseEther, decodeEventLog } from "viem";
import { CONTRACTS, VAULT_FACTORY_ABI, MOCK_NFT, MOCK_NFT_ABI, LENDING_POOL_ABI_FULL } from "@/lib/contracts";

export function BorrowModal({ onClose }: { onClose: () => void }) {
  const { address } = useAccount();
  const [step, setStep] = useState<"approve" | "createVault" | "borrow" | "success">("approve");
  const [amount, setAmount] = useState("");
  const [vaultAddr, setVaultAddr] = useState("");
  
  const { writeContract: approve, data: approveTx, isPending: approvePending } = useWriteContract();
  const { writeContract: createVault, data: vaultTx, isPending: vaultPending } = useWriteContract();
  const { writeContract: borrow, data: borrowTx, isPending: borrowPending } = useWriteContract();

  const { isSuccess: approveSuccess } = useWaitForTransactionReceipt({ hash: approveTx });
  const { isSuccess: vaultSuccess, data: vaultReceipt } = useWaitForTransactionReceipt({ hash: vaultTx });
  const { isSuccess: borrowSuccess } = useWaitForTransactionReceipt({ hash: borrowTx });

  // Check if vault already exists for NFT #1
    const { data: existingVault } = useReadContract({
    address: CONTRACTS.VAULT_FACTORY as `0x${string}`,
    abi: VAULT_FACTORY_ABI,
    functionName: "nftToVault",
    args: [MOCK_NFT, 0n],
  });

  useEffect(() => {
    const addr = existingVault as string;
    if (addr && addr !== "0x0000000000000000000000000000000000000000" && addr !== "0x") {
      console.log("Found existing vault:", addr);
      setVaultAddr(addr);
      setStep("borrow");
    }
  }, [existingVault]);

  // Auto-advance on approve success
  useEffect(() => {
    if (approveSuccess) setStep("createVault");
  }, [approveSuccess]);

  // Auto-advance on vault creation + extract vault address
  useEffect(() => {
    if (vaultSuccess && vaultReceipt) {
      for (const log of vaultReceipt.logs) {
        try {
          const decoded = decodeEventLog({
            abi: VAULT_FACTORY_ABI,
            data: log.data,
            topics: log.topics,
          });
          if (decoded.eventName === "VaultCreated") {
            setVaultAddr(decoded.args.vault as string);
            setStep("borrow");
            break;
          }
        } catch {}
      }
    }
  }, [vaultSuccess, vaultReceipt]);

  const handleApprove = () => {
    approve({
      address: MOCK_NFT as `0x${string}`,
      abi: MOCK_NFT_ABI,
      functionName: "approve",
      args: [CONTRACTS.VAULT_FACTORY, 0n],
    });
  };

  const handleCreateVault = () => {
    createVault({
      address: CONTRACTS.VAULT_FACTORY as `0x${string}`,
      abi: VAULT_FACTORY_ABI,
      functionName: "createVault",
      args: [MOCK_NFT, 0n],
    });
  };

  const handleBorrow = () => {
    if (!amount || !vaultAddr) {
      console.log("Missing amount or vaultAddr", { amount, vaultAddr });
      return;
    }
    borrow({
      address: CONTRACTS.LENDING_POOL as `0x${string}`,
      abi: LENDING_POOL_ABI_FULL,
      functionName: "borrow",
      args: [vaultAddr as `0x${string}`, parseEther(amount)],
    });
  };

  useEffect(() => {
    if (borrowSuccess) setStep("success");
  }, [borrowSuccess]);

  const stepLabels = ["Approve", "Vault", "Borrow"];
  const steps = ["approve", "createVault", "borrow"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-card p-8 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-lg font-medium text-text-primary">Borrow ETH</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-glass-hover flex items-center justify-center hover:bg-border transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-2 mb-8">
          {stepLabels.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                steps.indexOf(step) > i || (i === 0 && approveSuccess) || (i === 1 && vaultSuccess) || (i === 2 && borrowSuccess)
                  ? "bg-success text-surface"
                  : steps.indexOf(step) === i
                  ? "bg-text-primary text-surface"
                  : "bg-glass-hover text-text-muted"
              }`}>
                {i + 1}
              </div>
              <span className="text-xs text-text-muted">{label}</span>
              {i < 2 && <div className="w-4 h-px bg-border" />}
            </div>
          ))}
        </div>

        {/* Step 1: Approve NFT */}
        {step === "approve" && (
          <>
            <p className="text-sm text-text-secondary mb-6">Approve the vault factory to handle your NFT #3.</p>
            <button onClick={handleApprove} disabled={approvePending}
              className="w-full py-3 rounded-xl bg-text-primary text-surface font-medium text-sm disabled:opacity-30 hover:bg-accent-hover transition-colors">
              {approvePending ? "Confirming..." : "Approve NFT"}
            </button>
          </>
        )}

        {/* Step 2: Create Vault */}
        {step === "createVault" && (
          <>
            <p className="text-sm text-text-secondary mb-6">Lock your NFT #3 in a vault to use as collateral.</p>
            <button onClick={handleCreateVault} disabled={vaultPending}
              className="w-full py-3 rounded-xl bg-text-primary text-surface font-medium text-sm disabled:opacity-30 hover:bg-accent-hover transition-colors">
              {vaultPending ? "Creating Vault..." : "Create Vault"}
            </button>
          </>
        )}

        {/* Step 3: Borrow */}
        {step === "borrow" && (
          <>
            <p className="text-xs text-text-muted mb-2">Vault: {vaultAddr.slice(0, 14)}...</p>
            <div className="mb-6">
              <label className="text-xs font-medium uppercase tracking-widest text-text-muted mb-2 block">Amount (ETH)</label>
              <input
                type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00" step="0.1" min="0" max="5"
                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-text-primary text-lg font-light placeholder:text-text-muted focus:outline-none focus:border-border-hover transition-colors"
              />
              <p className="text-xs text-text-muted mt-2">Max: 5 ETH (50% LTV)</p>
            </div>
            <button onClick={handleBorrow}
              disabled={!amount || Number(amount) <= 0 || borrowPending}
              className="w-full py-3 rounded-xl bg-text-primary text-surface font-medium text-sm disabled:opacity-30 hover:bg-accent-hover transition-colors">
              {borrowPending ? "Borrowing..." : `Borrow ${amount || "0"} ETH`}
            </button>
          </>
        )}

        {/* Success */}
        {step === "success" && (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <p className="text-text-primary font-medium mb-2">Borrow Successful</p>
            <p className="text-xs text-text-muted font-mono break-all">{borrowTx}</p>
            <button onClick={onClose} className="mt-6 px-6 py-2 rounded-lg bg-glass-hover text-text-secondary hover:bg-border transition-colors text-sm">Close</button>
          </div>
        )}
      </div>
    </div>
  );
}