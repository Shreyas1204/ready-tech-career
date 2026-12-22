import type { Metadata } from "next";
import { Inter } from "next/font/google";
import ChatWidget from "@/components/ChatWidget";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "ReadyTechCareer — Coding, DSA Visualizers & AI Helper",
  description:
    "Practice coding problems with sandboxed Docker execution, explore interactive DSA visualizers, follow curated tech roadmaps, and chat with an AI coding mentor — no login required.",
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    title: "ReadyTechCareer",
    description:
      "Interactive DSA visualizations, coding challenges, developer roadmaps, and an AI coding helper.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.className} ${inter.variable} min-h-screen w-full bg-[#111111] [background-image:linear-gradient(32deg,rgba(8,8,8,0.74)_30px,transparent)] [background-size:60px_60px] [background-position:-5px_-5px] text-gray-200 pt-20 antialiased`}
      >
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
