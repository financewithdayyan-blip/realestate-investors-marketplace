import type { Metadata } from "next";
import "./marketing.css";

export const metadata: Metadata = {
  title: "Bluebird Disposition — Off-Market Deals for Real Estate Investors",
  description:
    "Bluebird Disposition connects fix-and-flippers, BRRRR investors, and buy-and-hold landlords with discounted, off-market properties before they hit the open market. Launching soon.",
  icons: {
    icon: "/assets/logo-bird-icon.png",
  },
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600;1,700&display=swap"
        rel="stylesheet"
      />
      {children}
    </>
  );
}
