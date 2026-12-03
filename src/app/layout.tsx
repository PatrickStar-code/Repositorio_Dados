import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Patrick Data — Portfólio de Dados do Fundo do Mar",
  description:
    "Hub interativo de projetos de tecnologia, análise de dados, Business Intelligence, APIs e estudos. Explore dashboards, planilhas, códigos e documentações — uma coleção que vai além da apresentação, permitindo utilizar e testar os trabalhos desenvolvidos.",
  keywords: [
    "portfólio",
    "projetos de dados",
    "Power BI",
    "Excel",
    "Python",
    "SQL",
    "API",
    "Business Intelligence",
    "análise de dados",
  ],
  authors: [{ name: "Patrick Estrela" }],
  icons: {
    icon: "/logo.svg",
  },
};

// Preload fonts for the ocean theme
const pressStart2P = `https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&family=Inter:wght@400;500;600;700&display=swap`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href={pressStart2P} rel="stylesheet" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {/* Ocean background elements */}
        <div className="bg-rays" aria-hidden="true" />
        <div className="bg-caustics" aria-hidden="true" />
        <svg className="bg-weed" width="260" height="100" viewBox="0 0 260 100" fill="none" aria-hidden="true">
          <path d="M24 100 C 20 66, 34 54, 26 20" stroke="#0B4A66" strokeWidth="8" strokeLinecap="round" />
          <path d="M70 100 C 78 62, 60 50, 72 10" stroke="#0D5678" strokeWidth="8" strokeLinecap="round" />
          <path d="M126 100 C 120 68, 134 58, 126 28" stroke="#0A4058" strokeWidth="8" strokeLinecap="round" />
          <path d="M230 100 C 236 64, 220 54, 230 16" stroke="#0D5678" strokeWidth="8" strokeLinecap="round" />
          <circle cx="176" cy="88" r="7" fill="#0F5E80" />
          <circle cx="192" cy="94" r="5" fill="#0B4A66" />
        </svg>

        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}