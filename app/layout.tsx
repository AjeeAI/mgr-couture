import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import QueryProvider from "@/components/providers/QueryProvider";
import { ShortlistProvider } from "@/components/providers/ShortlistContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "MGR COUTURE | Own Your Style",
  description: "Bespoke elegance, precise tailoring, and timely delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>
          <ShortlistProvider>
            {children}
          </ShortlistProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
