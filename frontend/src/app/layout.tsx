import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";

export const metadata: Metadata = {
  title: "NEXUS — Code. Compete. Connect.",
  description: "Real-time social competitive coding platform combining LeetCode, Scribbl.io, Discord, VS Code, and Excalidraw.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-background text-slate-100 selection:bg-nexus-purple selection:text-white">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
