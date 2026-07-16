"use client";

import { WagmiProvider, createConfig, http } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConnectKitProvider, getDefaultConfig } from "connectkit";
import { defineChain } from "viem";

const anvilLocal = defineChain({
  id: 31337,
  name: "Anvil Local",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["http://127.0.0.1:8545"] },
  },
});

const config = createConfig(
  getDefaultConfig({
    chains: [anvilLocal],
    transports: {
      [anvilLocal.id]: http("http://127.0.0.1:8545"),
    },
    walletConnectProjectId: "placeholder",
    appName: "NFT Vault",
    appDescription: "Borrow and fractionalize your NFTs",
    appUrl: "http://localhost:3000",
    appIcon: "",
  })
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ConnectKitProvider
          mode="dark"
          customTheme={{
            "--ck-font-family": "Inter, system-ui, sans-serif",
            "--ck-border-radius": "12px",
            "--ck-overlay-background": "rgba(0, 0, 0, 0.8)",
            "--ck-overlay-backdrop-filter": "blur(4px)",
            "--ck-body-background": "#111113",
            "--ck-body-color": "#fafafa",
            "--ck-body-color-muted": "#a1a1aa",
            "--ck-body-action-color": "#fafafa",
            "--ck-body-background-secondary": "#18181b",
            "--ck-body-background-secondary-hover-background": "#27272a",
            "--ck-primary-button-background": "#fafafa",
            "--ck-primary-button-color": "#0a0a0b",
            "--ck-primary-button-hover-background": "#e4e4e7",
            "--ck-secondary-button-background": "#27272a",
            "--ck-secondary-button-color": "#fafafa",
            "--ck-secondary-button-hover-background": "#3f3f46",
            "--ck-dropdown-background": "#18181b",
            "--ck-dropdown-border-color": "#27272a",
            "--ck-dropdown-hover-background": "#27272a",
            "--ck-tooltip-background": "#18181b",
            "--ck-tooltip-color": "#fafafa",
            "--ck-connectbutton-background": "#fafafa",
            "--ck-connectbutton-color": "#0a0a0b",
            "--ck-connectbutton-hover-background": "#e4e4e7",
            "--ck-connectbutton-border-radius": "8px",
            "--ck-connectbutton-font-size": "14px",
            "--ck-connectbutton-font-weight": "500",
          }}
          options={{
            enforceSupportedChains: false,
          }}
        >
          {children}
        </ConnectKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}