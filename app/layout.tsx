import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bluebird Disposition",
  description: "Bluebird Disposition",
  verification: {
    google: "byAE9E2x4Ewro7wiUa4Khc2HtCVMZvwzgN2vLzGoq2I",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
