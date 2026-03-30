import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import { Toaster } from "react-hot-toast";
import { Providers } from "@/components/Providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Admin Panel | Digital Creator Platform",
  description: "Manage your digital products and orders",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`${inter.className} bg-[#0a0a0f] text-slate-200 min-h-screen`}>
      <Providers>
        <Toaster position="top-right" />
        {children}
      </Providers>
    </div>
  );
}
