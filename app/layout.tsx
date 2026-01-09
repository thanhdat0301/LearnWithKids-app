import type { Metadata } from "next";
import { Inter, Nunito } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/lib/query-provider";
import { Toaster } from "react-hot-toast";

// Font for Parent Zone - Clean, modern, professional
const inter = Inter({
  variable: "--font-parent",
  subsets: ["latin"],
  display: "swap",
});

// Font for Kids Zone - Rounded, friendly, playful
const nunito = Nunito({
  variable: "--font-kids",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "LearnWithKids - Interactive Learning for Children",
  description: "Help your children learn through fun and engaging games",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${nunito.variable} antialiased`}>
        <QueryProvider>{children}</QueryProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "12px",
              fontWeight: 600,
            },
          }}
        />
      </body>
    </html>
  );
}
