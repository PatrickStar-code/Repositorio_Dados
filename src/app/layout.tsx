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
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link href={pressStart2P} rel="stylesheet" />
        <link rel="shortcut icon" href="favicon.png" type="image/x-icon" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {/* Ocean background elements */}
        <div className="bg-rays" aria-hidden="true" />
        <div className="bg-caustics" aria-hidden="true" />

        {/* Rising bubbles - global */}
        <div
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="bg-bubble w-6 h-6 left-[5%] bottom-0"
            style={{ animationDuration: "12s", animationDelay: "0s" }}
          />
          <div
            className="bg-bubble w-4 h-4 left-[15%] bottom-0"
            style={{ animationDuration: "15s", animationDelay: "2s" }}
          />
          <div
            className="bg-bubble w-5 h-5 left-[25%] bottom-0"
            style={{ animationDuration: "10s", animationDelay: "4s" }}
          />
          <div
            className="bg-bubble w-3 h-3 left-[35%] bottom-0"
            style={{ animationDuration: "14s", animationDelay: "1s" }}
          />
          <div
            className="bg-bubble w-7 h-7 left-[45%] bottom-0"
            style={{ animationDuration: "11s", animationDelay: "3s" }}
          />
          <div
            className="bg-bubble w-4 h-4 left-[55%] bottom-0"
            style={{ animationDuration: "13s", animationDelay: "5s" }}
          />
          <div
            className="bg-bubble w-5 h-5 left-[65%] bottom-0"
            style={{ animationDuration: "9s", animationDelay: "2s" }}
          />
          <div
            className="bg-bubble w-3 h-3 left-[75%] bottom-0"
            style={{ animationDuration: "16s", animationDelay: "6s" }}
          />
          <div
            className="bg-bubble w-6 h-6 left-[85%] bottom-0"
            style={{ animationDuration: "12s", animationDelay: "1s" }}
          />
          <div
            className="bg-bubble w-4 h-4 left-[95%] bottom-0"
            style={{ animationDuration: "14s", animationDelay: "3s" }}
          />
        </div>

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
