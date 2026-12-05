import type { Metadata } from "next";

import "./globals.css";
import { Tooltips } from "@/components/Tooltips";

export const metadata: Metadata = {
  title: "School ERP",
  description: "Manage your school effectively",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap" rel="stylesheet" />
      </head>
      <body>{children}<Tooltips /></body>
    </html>
  );
}
