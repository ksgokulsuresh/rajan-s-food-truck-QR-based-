import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rajan’s Food Truck | Fresh grills, rolls & pure veg",
  description: "Explore the Rajan’s Food Truck menu across four Mysore locations. Pure veg and non-veg cooked separately. Fresh grills, shawarmas, momos and more.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
