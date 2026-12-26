import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ronan Tayou — Exploring Intelligence | AI, Data Science & Quantitative Finance",
  description:
    "Interactive engineering portfolio of Ronan Tayou (ECE Paris): Aether Quant AI, Multimodal Computer Vision, Le Dôme Data Story, Interactive Quant Lab, and April 2027 Internship Profile.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
