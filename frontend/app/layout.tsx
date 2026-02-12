import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Admin Tool",
  description: "Internal administrative dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistSans.variable} antialiased bg-slate-50 min-h-screen text-slate-900`}>
        <AuthProvider>
          <Navbar />
          <main className="container mx-auto py-8 px-4">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}

