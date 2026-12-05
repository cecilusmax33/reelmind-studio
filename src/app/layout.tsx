import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import LicenseKeyBar from "@/components/LicenseKeyBar";
import CrossPromoFooter from "@/components/CrossPromoFooter";
import { getCurrentUser } from "@/lib/auth";
import { ensureSeeded } from "@/db/seed";

export const metadata: Metadata = {
  title: "ReelMind Studio — AI Video Editing Suite",
  description:
    "The AI-powered platform for video creators. Get instant AI assistance across Premiere Pro, DaVinci Resolve, script coverage, document Q&A, and the filmmaker community.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  await ensureSeeded();
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <Navbar
          user={
            user ? { id: user.id, name: user.name, email: user.email, maxTier: user.maxTier } : null
          }
        />
        <LicenseKeyBar />
        {children}
        <CrossPromoFooter />
      </body>
    </html>
  );
}
