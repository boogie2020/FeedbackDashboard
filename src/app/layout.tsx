import type { Metadata } from "next";
import { Inter, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import { FirebaseProvider } from "@/components/firebase-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Thai-script support so Thai reviews render cleanly alongside English.
const notoThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hotel Feedback Dashboard",
  description:
    "Guest review & feedback analytics for Chiang Mai hotel properties.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${notoThai.variable} h-full`}>
      <body className="min-h-full antialiased">
        <FirebaseProvider />
        {children}
      </body>
    </html>
  );
}
