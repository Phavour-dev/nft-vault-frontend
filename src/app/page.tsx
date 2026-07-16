"use client";

import { useState } from "react";
import { useAccount, useReadContract } from "wagmi";
import { ConnectKitButton } from "connectkit";
import { usePoolStats } from "@/hooks/usePoolStats";
import { useLoan } from "@/hooks/useLoan";
import { DepositModal } from "@/components/DepositModal";
import { BorrowModal } from "@/components/BorrowModal";
import { RepayModal } from "@/components/RepayModal";
import { FractionalizeModal } from "@/components/FractionalizeModal";
import { RedeemModal } from "@/components/RedeemModal";
import { useRecentActivity } from "@/hooks/useRecentActivity";
import { CONTRACTS, VAULT_FACTORY_ABI, MOCK_NFT } from "@/lib/contracts";

export default function Home() {
  const { address, isConnected } = useAccount();
  const { totalDeposits, totalBorrowed, borrowRate, isLoading, refetch } = usePoolStats();
  const [showDeposit, setShowDeposit] = useState(false);
  const [showBorrow, setShowBorrow] = useState(false);
  const [showRepay, setShowRepay] = useState(false);
  const [showFractionalize, setShowFractionalize] = useState(false);
  const [showRedeem, setShowRedeem] = useState(false);
  const [activeVault, setActiveVault] = useState("");
  const { activities, loading: activityLoading } = useRecentActivity();

  const { data: vaultAddr } = useReadContract({
    address: CONTRACTS.VAULT_FACTORY as `0x${string}`,
    abi: VAULT_FACTORY_ABI,
    functionName: "nftToVault",
    args: [MOCK_NFT, 0n],
  });

  const { debt, healthFactor } = useLoan((vaultAddr as string) || "");

  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      {/* Header */}
      <header className="flex items-center justify-between mb-16">
        <div>
          <h1 className="text-sm font-medium tracking-widest uppercase text-text-muted mb-2">
            NFT Vault
          </h1>
          <p className="text-3xl font-light text-text-primary tracking-tight">
            Unlock liquidity from your NFTs
          </p>
        </div>
        <ConnectKitButton />
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        <div className="glass-card p-6">
          <p className="text-xs font-medium uppercase tracking-widest text-text-muted mb-3">
            Total Value Locked
          </p>
          <p className="text-3xl font-light text-text-primary">
            {isLoading ? "—" : `${Number(totalDeposits).toFixed(2)} ETH`}
          </p>
        </div>
        <div className="glass-card p-6">
          <p className="text-xs font-medium uppercase tracking-widest text-text-muted mb-3">
            Total Borrowed
          </p>
          <p className="text-3xl font-light text-text-primary">
            {isLoading ? "—" : `${Number(totalBorrowed).toFixed(2)} ETH`}
          </p>
        </div>
        <div className="glass-card p-6">
          <p className="text-xs font-medium uppercase tracking-widest text-text-muted mb-3">
            Borrow APY
          </p>
          <p className="text-3xl font-light text-text-success">
            {isLoading ? "—" : `${borrowRate}%`}
          </p>
        </div>
      </div>

      {/* Connected State */}
      {isConnected && (
        <div className="glass-card p-6 mb-8">
          <p className="text-xs font-medium uppercase tracking-widest text-text-muted mb-2">
            Connected Wallet
          </p>
          <p className="text-sm text-text-secondary font-mono">
            {address}
          </p>
        </div>
      )}

      {/* Active Loan */}
      {isConnected && vaultAddr && (vaultAddr as string) !== "0x0000000000000000000000000000000000000000" && Number(debt) > 0 && (
        <div className="glass-card p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-medium uppercase tracking-widest text-text-muted">
              Active Loan
            </h2>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${
              Number(healthFactor) > 2 ? "bg-success/10 text-success" :
              Number(healthFactor) > 1.1 ? "bg-warning/10 text-warning" :
              "bg-danger/10 text-danger"
            }`}>
              Health: {healthFactor}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <p className="text-xs text-text-muted mb-1">Debt</p>
              <p className="text-lg font-light text-text-primary">{Number(debt).toFixed(4)} ETH</p>
            </div>
            <div>
              <p className="text-xs text-text-muted mb-1">Collateral</p>
              <p className="text-lg font-light text-text-primary">NFT #0</p>
            </div>
            <div>
              <p className="text-xs text-text-muted mb-1">Vault</p>
              <p className="text-lg font-light text-text-primary font-mono text-sm">{(vaultAddr as string).slice(0, 8)}...</p>
            </div>
          </div>
          <button
            onClick={() => { setActiveVault(vaultAddr as string); setShowRepay(true); }}
            className="w-full py-2 rounded-lg bg-glass-hover text-text-secondary hover:bg-border transition-colors text-sm font-medium"
          >
            Repay Loan
          </button>
        </div>
      )}

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          className="glass-card p-8 text-left group cursor-pointer glow disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!isConnected}
          onClick={() => setShowBorrow(true)}
        >
          <div className="w-10 h-10 rounded-full bg-glass-hover flex items-center justify-center mb-6 group-hover:bg-border transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M12 2v20M2 12h20"/>
            </svg>
          </div>
          <h3 className="text-lg font-medium text-text-primary mb-2">Deposit & Borrow</h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            Lock your NFT as collateral and borrow ETH instantly. Flexible terms, competitive rates.
          </p>
        </button>

        <button
          className="glass-card p-8 text-left group cursor-pointer glow disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!isConnected}
          onClick={() => setShowFractionalize(true)}
        >
          <div className="w-10 h-10 rounded-full bg-glass-hover flex items-center justify-center mb-6 group-hover:bg-border transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 6v12M6 12h12"/>
            </svg>
          </div>
          <h3 className="text-lg font-medium text-text-primary mb-2">Fractionalize</h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            Split your NFT into tradable ERC20 tokens. Share ownership, unlock collective liquidity.
          </p>
        </button>
      </div>
      {/* Test Redeem - NFT #1 */}
      {isConnected && (
        <div className="glass-card p-6 mb-8 mt-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-text-muted mb-1">Fractionalized NFT #1</p>
              <p className="text-sm text-text-secondary font-mono">0xB7A5...d968</p>
            </div>
            <button
              onClick={() => { setActiveVault("0xa16E02E87b7454126E5E10d957A927A7F5B5d2be"); setShowRedeem(true); }}
              className="px-4 py-2 rounded-lg bg-glass-hover text-text-secondary hover:bg-border transition-colors text-sm font-medium"
            >
              Redeem
            </button>
          </div>
        </div>
      )}
      {/* Recent Activity */}
      <section className="mt-16">
        <h2 className="text-xs font-medium uppercase tracking-widest text-text-muted mb-6">
          Recent Activity
        </h2>
        <div className="glass-card p-6">
          {!isConnected ? (
            <p className="text-sm text-text-muted text-center py-8">
              Connect your wallet to see your activity
            </p>
          ) : activityLoading ? (
            <p className="text-sm text-text-muted text-center py-8">
              Loading...
            </p>
          ) : activities.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-8">
              No recent activity
            </p>
          ) : (
            <div className="space-y-3">
              {activities.map((act, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm text-text-primary font-medium">{act.type}</p>
                    <p className="text-xs text-text-muted font-mono">{act.hash.slice(0, 10)}...</p>
                  </div>
                  <p className="text-sm text-text-secondary">{act.amount} ETH</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Modals */}
      {showDeposit && <DepositModal onClose={() => { setShowDeposit(false); window.location.reload(); }} />}
      {showBorrow && <BorrowModal onClose={() => { setShowBorrow(false); window.location.reload(); }} />}
      {showRepay && <RepayModal vaultAddr={activeVault} onClose={() => { setShowRepay(false); refetch(); }} />}
      {showFractionalize && <FractionalizeModal onClose={() => { setShowFractionalize(false); refetch(); }} />}
      {showRedeem && <RedeemModal vaultAddr={activeVault} onClose={() => { setShowRedeem(false); refetch(); }} />}
    </main>
  );
}