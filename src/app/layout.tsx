import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tokentrim — LLM Cost Optimizer",
  description:
    "Optimize your AI workload costs with intelligent model routing, caching, and batch processing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}