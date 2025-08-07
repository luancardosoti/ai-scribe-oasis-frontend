import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from 'sonner';
import "./globals.css";

import { Header } from "@/components/header";
import { QueryProvider } from "@/providers/query-provider";
import { NuqsProvider } from "@/providers/nuqs-provider";
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "OASIS Scribe",
  description: "AI Healthcare Scribe for Home Health OASIS Assessments",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <NuqsProvider>
          <QueryProvider>
            <Toaster />
            <Header />
            {children}
          </QueryProvider>
        </NuqsProvider>
      </body>
    </html>
  );
}