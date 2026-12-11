import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["500", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rifqi Aditya Febrian | Full-Stack Web & Mobile Developer",
  description:
    "Portofolio Rifqi Aditya Febrian, Siswa RPL SMKN 17 Jakarta & Software Developer yang membangun aplikasi web modern dan mobile native.",
  keywords: [
    "Rifqi Aditya Febrian",
    "SMK Negeri 17 Jakarta",
    "Full-Stack Web Developer",
    "Mobile Developer",
    "Kotlin",
    "Next.js",
    "Laravel",
    "Portofolio RPL",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="arch-grid bg-canvas font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
