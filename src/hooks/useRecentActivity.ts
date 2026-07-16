"use client";

import { useAccount, usePublicClient } from "wagmi";
import { useEffect, useState } from "react";
import { CONTRACTS } from "@/lib/contracts";
import { formatEther, parseAbiItem } from "viem";

interface Activity {
  type: string;
  hash: string;
  amount?: string;
  timestamp: number;
}

export function useRecentActivity() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!address || !publicClient) return;

    const fetchEvents = async () => {
      setLoading(true);
      try {
        const currentBlock = await publicClient.getBlockNumber();
        const fromBlock = currentBlock > 1000n ? currentBlock - 1000n : 0n;

        const depositLogs = await publicClient.getLogs({
          address: CONTRACTS.LENDING_POOL as `0x${string}`,
          event: parseAbiItem("event Deposited(address indexed lender, uint256 amount, uint256 shares)"),
          args: { lender: address as `0x${string}` },
          fromBlock,
          toBlock: currentBlock,
        });

        const acts: Activity[] = depositLogs.map((log) => ({
          type: "Deposit",
          hash: log.transactionHash,
          amount: log.args.amount ? formatEther(log.args.amount as bigint) : "0",
          timestamp: Date.now(),
        }));

        setActivities(acts);
      } catch (e) {
        console.error("Failed to fetch events:", e);
      }
      setLoading(false);
    };

    fetchEvents();
    const interval = setInterval(fetchEvents, 10000);
    return () => clearInterval(interval);
  }, [address, publicClient]);

  return { activities, loading };
}