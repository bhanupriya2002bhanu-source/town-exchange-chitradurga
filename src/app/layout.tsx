import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Town Exchange Chitradurga",
  description: "From Fort City to Your Home — Buy, Sell, Rent & Farmer Fresh",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#ffffff" }}>{children}</body>
    </html>
  );
}
