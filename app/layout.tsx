import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });
const assetPrefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const logoPath = `${assetPrefix}/logo.png`;

export const metadata: Metadata = {
  title: "Mommyneedsadrink | Breastmilk alcohol cooldown estimator",
  description:
    "Lokale, konservative Schätzung zur Abklingzeit von Alkohol in Muttermilch. Keine medizinische Beratung.",
  icons: {
    icon: logoPath,
    shortcut: logoPath,
    apple: logoPath
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-900`}>
        <div className="min-h-screen">
          <header className="sticky top-0 z-40 border-b border-white/40 bg-white/80 shadow-sm backdrop-blur">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
              <Link href="/" className="flex items-center gap-3">
                <div className="rounded-full bg-gradient-to-br from-pink-200 via-rose-200 to-amber-100 p-1 shadow-inner">
                  <Image
                    src="/logo.png"
                    alt="Mommyneedsadrink logo"
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full object-cover"
                    priority
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-rose-500">
                    Mommyneedsadrink
                  </p>
                  <p className="text-base font-semibold text-slate-900">
                    Alkoholabbau-Companion
                  </p>
                </div>
              </Link>
              <p className="hidden text-sm text-slate-500 md:block">
                Damit Mami es mal wieder krachen lassen kann.
              </p>
            </div>
          </header>
          <div className="pb-10">{children}</div>
        </div>
      </body>
    </html>
  );
}

