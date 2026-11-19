import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";

export const metadata: Metadata = {
  title: "CodeQuest — Competitive Code Combat & Talent Engineering",
  description: "Real-time multiplayer coding arenas, collaborative algorithmic studio, and rating-verified talent marketplace.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-canvas text-editorial-white selection:bg-volt selection:text-canvas min-h-screen">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
