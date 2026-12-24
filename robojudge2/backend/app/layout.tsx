import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RoboJudge 2 · Submissions",
  description: "Restricted annotation exports.",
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
