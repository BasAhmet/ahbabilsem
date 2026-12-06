import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const nunito = Nunito({ subsets: ["latin", "latin-ext"], variable: "--font-nunito", display: "swap" });

export const metadata: Metadata = {
  title: "BİLSEM Hazırlık",
  description: "BİLSEM tablet sınavına hazırlanan çocuklar için soru çözme ve deneme uygulaması.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#2F3592" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={nunito.variable}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
