import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "NFT Vault",
  description: "Borrow, fractionalize, and unlock liquidity from your NFTs",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="relative z-10 min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}