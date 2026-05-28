import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import HeaderLogoutButton from "@/components/HeaderLogoutButton";
import "./globals.css";
const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "CareerSync",
  description: "Your Internship Hunt, Simplified.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} h-full antialiased` }>
      <body className="min-h-full flex flex-col">
        <div className="site-container">
          <header className="z-50 flex w-full items-center justify-end gap-3 py-4">
            <Link
              href="/login"
              className="rounded-full border border-[var(--panel-ink)] bg-[var(--panel)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition hover:bg-white"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-full border border-[var(--panel-ink)] bg-[var(--panel)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition hover:bg-white"
            >
              Sign up
            </Link>
            <HeaderLogoutButton />
            <div>
              <ThemeToggle />
            </div>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
