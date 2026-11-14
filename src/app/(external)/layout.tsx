import { Nunito_Sans, Poppins } from "next/font/google";
import "../globals.css";

const sans = Nunito_Sans({
  variable: "--font-sans-app",
  subsets: ["latin"],
});

const display = Poppins({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export default function ExternalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} h-full antialiased`}>
      <body className="min-h-full">
        <main className="w-full max-w-5xl mx-auto px-4 py-10 sm:py-16">{children}</main>
      </body>
    </html>
  );
}
