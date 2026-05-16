import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "RentFlow — Decentralized Rent Payments",
  description:
    "Secure, transparent rental agreements and payments powered by the Stellar blockchain.",
  keywords: ["rent", "stellar", "blockchain", "escrow", "payments", "defi"],
  openGraph: {
    title: "RentFlow",
    description: "Decentralized rent payments on Stellar",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#111827",
              color: "#f3f4f6",
              border: "1px solid #1f2937",
              borderRadius: "10px",
              fontSize: "13px",
            },
            success: { iconTheme: { primary: "#34d399", secondary: "#111827" } },
            error: { iconTheme: { primary: "#f87171", secondary: "#111827" } },
          }}
        />
      </body>
    </html>
  );
}
