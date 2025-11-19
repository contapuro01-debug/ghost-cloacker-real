import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import VisualEditsMessenger from "../visual-edits/VisualEditsMessenger";
import ErrorReporter from "@/components/ErrorReporter";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ghost • Cloaking & Tracking - Sistema Profissional de Proteção de Campanhas",
  description: "Plataforma enterprise de cloaking e tracking para performance marketing. Proteja suas campanhas de moderação, detecte bots avançados e maximize conversões com tecnologia de ponta.",
  generator: "Ghost",
  keywords: "cloaking, tracking, performance marketing, proteção de campanhas, detecção de bots, facebook ads, google ads, tiktok ads",
  authors: [{ name: "Ghost Cloaking" }],
  openGraph: {
    title: "Ghost • Cloaking & Tracking",
    description: "Sistema profissional de cloaking e tracking para performance marketing",
    type: "website",
    images: [
      {
        url: "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/Black-and-Red-Panda-Mascot-E-Sports-Gaming-Logo-2-1762361639970.png",
        width: 800,
        height: 800,
        alt: "Ghost Logo"
      }
    ]
  }
};

export default function RootLayout({
  children
}: Readonly<{children: React.ReactNode;}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">
        <ErrorReporter />
        {children}
        <Toaster />
        <Analytics />
        <VisualEditsMessenger />
      </body>
    </html>);
}