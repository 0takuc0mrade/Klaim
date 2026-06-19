import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Klaim | Private Local Claims Evidence",
  description:
    "A local-first AI claims-evidence desk for logistics insurance. AI extracts. Rules decide.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

