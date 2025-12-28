"use client";

import "./globals.css";
import { Inter } from "next/font/google";
import { usePathname } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

import dynamic from "next/dynamic";

const GlobalHeader = dynamic(
  () => import("@/components/GlobalHeader"),
  { ssr: false }
);

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const SHOW_NAV_ROUTES = [
  "/profile",
  "/workouts",
  "/recovery",
  "/settings",
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
      },
    },
  }));

  const showBottomNav = SHOW_NAV_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  // Check if current route should show header (main app screens)
  const showHeader = SHOW_NAV_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans bg-black text-white`}>
        <QueryClientProvider client={queryClient}>
          {showHeader && <GlobalHeader />}
          <div className={`min-h-screen pb-20 ${showHeader ? "pt-16" : ""}`}>
            {children}
          </div>

          {showBottomNav && <BottomNav />}
        </QueryClientProvider>
      </body>
    </html>
  );
}
