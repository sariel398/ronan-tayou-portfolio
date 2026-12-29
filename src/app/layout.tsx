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

const siteUrl = "https://sariel398.github.io/ronan-tayou-portfolio/";
const title = "Ronan Tayou — Exploring Intelligence | Portfolio IA, Data Science et Finance";
const description =
  "Portfolio de Ronan Tayou, étudiant à l’ECE Paris. Explorez ses projets en intelligence artificielle, vision multimodale, data science et finance quantitative.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: { canonical: siteUrl },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: siteUrl,
    title,
    description,
    siteName: "Ronan Tayou — Exploring Intelligence",
    locale: "fr_FR",
    images: [
      {
        url: new URL("media/og-preview-v2.png", siteUrl),
        width: 1200,
        height: 630,
        alt: "Ronan Tayou — Exploring Intelligence",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [new URL("media/og-preview-v2.png", siteUrl)],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      data-theme="light"
      suppressHydrationWarning
      style={{ colorScheme: "light" }}
      className={`${playfairDisplay.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="theme-color" content="#EFF2F7" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=new URLSearchParams(window.location.search).get("theme");var s=window.localStorage.getItem("rt_theme_pref");var t=(p==="light"||p==="dark")?p:(s==="light"||s==="dark")?s:"light";var r=document.documentElement;r.setAttribute("data-theme",t);r.style.colorScheme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="dark"?"#060A16":"#EFF2F7");}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#008C96]/25 selection:text-current">
        {children}
      </body>
    </html>
  );
}
