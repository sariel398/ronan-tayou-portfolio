import type { Metadata } from "next";
import { Playfair_Display, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

const inter = Inter({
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
      data-theme="light"
      suppressHydrationWarning
      className={`${playfairDisplay.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#008C96]/25 selection:text-current">
        {children}
      </body>
    </html>
  );
}
