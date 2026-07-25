import type { Metadata } from "next";

import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "MyProject",
  description: "Application Next.js + FastAPI",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-gray-50 antialiased">{children}</body>
    </html>
  );
}
