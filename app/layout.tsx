import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ManagingSEO — Year-End Feedback & Growth Portal",
  description:
    "Internal year-end anonymous culture feedback and self-evaluation portal for the ManagingSEO team.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-[#0A0A0A] text-white`}>
        {children}
      </body>
    </html>
  );
}
