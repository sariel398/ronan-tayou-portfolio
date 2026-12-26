import type { Metadata } from "next";
import { Instrument_Serif, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = "https://sariel398.github.io/ronan-tayou-portfolio";

export const metadata: Metadata = {
  title: "Ronan Tayou — Exploring Intelligence | AI, Data Science & Quantitative Finance",
  description:
    "Interactive research portfolio of Ronan Tayou (ECE Paris): Aether Quant AI, Multimodal Computer Vision, Le Dôme Data Story, Esoptron Documentary Assistant, and April 2027 Internship Profile.",
  openGraph: {
    type: "website",
    url: `${SITE_URL}/`,
    title: "Ronan Tayou — Exploring Intelligence",
    description:
      "AI Engineering · Data Science · Quantitative Finance — Interactive portfolio & deterministic scientific labs (ECE Paris, Internship April 2027).",
    images: [
      {
        url: `${SITE_URL}/media/og-preview.png`,
        width: 1200,
        height: 627,
        alt: "Ronan Tayou — Exploring Intelligence Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ronan Tayou — Exploring Intelligence",
    description: "AI Engineering · Data Science · Quantitative Finance (ECE Paris, Internship April 2027).",
    images: [`${SITE_URL}/media/og-preview.png`],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      data-theme="dark"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#22D3EE]/30 selection:text-current">
        {children}
      </body>
    </html>
  );
}
