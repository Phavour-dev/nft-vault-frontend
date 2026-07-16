"use client";

import { useState, useEffect } from "react";
import { useWriteContract, useWaitForTransactionReceipt, useReadContract } from "wagmi";
import { decodeEventLog } from "viem";
import { CONTRACTS, VAULT_FACTORY_ABI, MOCK_NFT, MOCK_NFT_ABI, FRACTIONALIZER_ABI, NFTSHARES_ABI } from "@/lib/contracts";

export function FractionalizeModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<"approve" | "createVault" | "fractionalize" | "success">("approve");
  const [vaultAddr, setVaultAddr] = useState("");
  const [sharesAddr, setSharesAddr] = useState("");
  
  const { writeContract: approve, data: approveTx, isPending: approvePending } = useWriteContract();
  const { writeContract: createVault, data: vaultTx, isPending: vaultPending } = useWriteContract();
  const { writeContract: fractionalize, data: fracTx, isPending: fracPending } = useWriteContract();

  const { isSuccess: approveSuccess } = useWaitForTransactionReceipt({ hash: approveTx });
  const { isSuccess: vaultSuccess, data: vaultReceipt } = useWaitForTransactionReceipt({ hash: vaultTx });
  const { isSuccess: fracSuccess } = useWaitForTransactionReceipt({ hash: fracTx });

  // Check if vault exists
  const { data: existingVault } = useReadContract({
    address: CONTRACTS.VAULT_FACTORY as `0x${string}`,
    abi: VAULT_FACTORY_ABI,
    functionName: "nftToVault",
    args: [MOCK_NFT, 1n],
  });

  useEffect(() => {
    const addr = existingVault as string;
    if (addr && addr !== "0x0000000000000000000000000000000000000000" && addr !== "0x") {
      setVaultAddr(addr);
      setStep("fractionalize");
    }
  }, [existingVault]);

  useEffect(() => { if (approveSuccess) setStep("createVault"); }, [approveSuccess]);

  useEffect(() => {
    if (vaultSuccess && vaultReceipt) {
      for (const log of vaultReceipt.logs) {
        try {
          const decoded = decodeEventLog({ abi: VAULT_FACTORY_ABI, data: log.data, topics: log.topics });
          if (decoded.eventName === "VaultCreated") {
            setVaultAddr(decoded.args.vault as string);
            setStep("fractionalize");
            break;
          }
        } catch {}
      }
    }
  }, [vaultSuccess, vaultReceipt]);

  useEffect(() => {
    if (fracSuccess && fracTx) {
      // Fetch the shares address - we need to decode the Fractionalized event
      // For now, we'll just show success
      setStep("success");
    }
  }, [fracSuccess, fracTx]);

  const handleApprove = () => {
    approve({
      address: MOCK_NFT as `0x${string}`,
      abi: MOCK_NFT_ABI,
      functionName: "approve",
      args: [CONTRACTS.VAULT_FACTORY, 1n],
    });
  };

  const handleCreateVault = () => {
    createVault({
      address: CONTRACTS.VAULT_FACTORY as `0x${string}`,
      abi: VAULT_FACTORY_ABI,
      functionName: "createVault",
      args: [MOCK_NFT, 1n],
    });
  };

  const handleFractionalize = () => {
    fractionalize({
      address: CONTRACTS.FRACTIONALIZER as `0x${string}`,
      abi: FRACTIONALIZER_ABI,
      functionName: "fractionalize",
      args: [vaultAddr as `0x${string}`, "NFT Shares", "SHARE", 10000n],
    });
  };

  const steps = ["approve", "createVault", "fractionalize"];
  const stepLabels = ["Approve", "Vault", "Fractionalize"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-card p-8 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-lg font-medium text-text-primary">Fractionalize NFT</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-glass-hover flex items-center justify-center hover:bg-border transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="flex items-center gap-2 mb-8">
          {stepLabels.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                steps.indexOf(step) > i ? "bg-success text-surface" :
                steps.indexOf(step) === i ? "bg-text-primary text-surface" :
                "bg-glass-hover text-text-muted"
              }`}>{i + 1}</div>
              <span className="text-xs text-text-muted">{label}</span>
              {i < 2 && <div className="w-4 h-px bg-border" />}
            </div>
          ))}
        </div>

        {step === "approve" && (
          <>
            <p className="text-sm text-text-secondary mb-6">Approve the vault factory to handle your NFT #1.</p>
            <button onClick={handleApprove} disabled={approvePending}
              className="w-full py-3 rounded-xl bg-text-primary text-surface font-medium text-sm disabled:opacity-30 hover:bg-accent-hover transition-colors">
              {approvePending ? "Confirming..." : "Approve NFT"}
            </button>
          </>
        )}

        {step === "createVault" && (
          <>
            <p className="text-sm text-text-secondary mb-6">Lock your NFT #1 in a vault.</p>
            <button onClick={handleCreateVault} disabled={vaultPending}
              className="w-full py-3 rounded-xl bg-text-primary text-surface font-medium text-sm disabled:opacity-30 hover:bg-accent-hover transition-colors">
              {vaultPending ? "Creating Vault..." : "Create Vault"}
            </button>
          </>
        )}

        {step === "fractionalize" && (
          <>
            <p className="text-xs text-text-muted mb-2">Vault: {vaultAddr.slice(0, 14)}...</p>
            <div className="glass-card p-4 mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-text-muted">Total Shares</span>
                <span className="text-text-primary">10,000</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Symbol</span>
                <span className="text-text-primary">SHARE</span>
              </div>
            </div>
            <button onClick={handleFractionalize} disabled={fracPending}
              className="w-full py-3 rounded-xl bg-text-primary text-surface font-medium text-sm disabled:opacity-30 hover:bg-accent-hover transition-colors">
              {fracPending ? "Fractionalizing..." : "Create 10,000 Shares"}
            </button>
          </>
        )}

        {step === "success" && (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <p className="text-text-primary font-medium mb-2">Fractionalized Successfully</p>
            <p className="text-sm text-text-secondary">10,000 SHARE tokens minted</p>
            <button onClick={onClose} className="mt-6 px-6 py-2 rounded-lg bg-glass-hover text-text-secondary hover:bg-border transition-colors text-sm">Close</button>
          </div>
        )}
      </div>
    </div>
  );
}