import type { Metadata } from "next";
import './globals.css';

import localFont from 'next/font/local';

import { ConvexClientProvider } from '@/components/ConvexClientProvider';
import SmoothScroll from '@/components/SmoothScroll';
import { Toaster } from '@/components/ui/sonner';
import { getToken } from '@/lib/auth-server';
import { cn } from '@/lib/utils';

const googleSans = localFont({
  src: [
    {
      path: "../public/fonts/GoogleSans-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/GoogleSans-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/GoogleSans-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-google-sans",
});

export const metadata: Metadata = {
  title: "Abhivyakti Design Studio",
  description:
    "Architectural portfolio showcasing thoughtful, modern spaces and design concepts.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const token = await getToken();
  return (
    <html data-scroll-behavior="smooth" lang="en" className="h-full antialiased scroll-smooth">
      <body className={cn(googleSans.className, "min-h-full flex flex-col")}>
        <ConvexClientProvider initialToken={token}>
          <SmoothScroll>{children}</SmoothScroll>
          <Toaster />
        </ConvexClientProvider>
      </body>
    </html>
  );
}
