import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import QueryProvider from "@/components/providers/QueryProvider";
import { ShortlistProvider } from "@/components/providers/ShortlistContext";
import { IMAGES, SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-playfair" });

const title = "MGR Couture | Own Your Style";
const description = "Bespoke elegance, precise tailoring, and timely delivery. Made-to-measure agbadas, kaftans, suits and gowns, delivered worldwide.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | MGR Couture" },
  description,
  openGraph: {
    type: "website",
    siteName: "MGR Couture",
    title,
    description,
    images: [{
      url: IMAGES.hero.replace("/upload/", "/upload/f_jpg,q_auto,c_fill,g_north,w_1200,h_630/"),
      width: 1200,
      height: 630,
      alt: "MGR Couture",
    }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0A1128", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${playfair.variable} antialiased`}>
      <body>
        <QueryProvider>
          <ShortlistProvider>{children}</ShortlistProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
