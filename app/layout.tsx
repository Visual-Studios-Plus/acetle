import type { Metadata, Viewport } from "next";
import { Rethink_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Loader } from "@/components/Loader";
import { LoopCarrier } from "@/components/LoopCarrier";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const rethink = Rethink_Sans({ subsets: ["latin"], variable: "--font-rethink" });

const description = "We design and build websites for businesses that want more calls, bookings and orders.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "acetle: websites that bring customers", template: "%s | acetle" },
  description,
  openGraph: { siteName: "acetle", type: "website", title: "Websites that bring customers", description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0042E2" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${rethink.variable} antialiased`}>
      <body>
        <Loader />
        <SmoothScroll>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <LoopCarrier />
          <Footer year={new Date().getFullYear()} />
        </SmoothScroll>
      </body>
    </html>
  );
}
