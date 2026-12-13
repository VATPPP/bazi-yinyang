import type { Metadata } from "next";
import { Inter, Noto_Serif } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { AuthProvider } from "@/components/AuthProvider";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const notoSerif = Noto_Serif({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-noto-serif",
});

export const metadata: Metadata = {
  title: {
    default: "Bát Tự Âm Dương — Lập lá số & Tra cứu Ngũ Hành",
    template: "%s | Bát Tự Âm Dương",
  },
  description:
    "Bazi chart generator and Five Elements reference grounded in classical Ziping treatises.",
};

// Apply saved theme and locale before hydration to avoid flash
const initScript = `
(function () {
  try {
    var t = localStorage.getItem("bazi_theme");
    if (t === "dark" || t === "light") {
      document.documentElement.dataset.theme = t;
    }
    var l = localStorage.getItem("bazi_locale");
    if (l === "en" || l === "vi") {
      document.documentElement.lang = l;
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${notoSerif.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-[var(--bg)] text-[var(--ink)]">
        <PreferencesProvider>
          <AuthProvider>
            <Navbar />
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
              <div className="content-frame rounded-2xl p-6 sm:rounded-3xl sm:p-10">
                {children}
              </div>
            </main>
            <Footer />
          </AuthProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
