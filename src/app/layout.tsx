import type { Metadata } from "next";
import { Be_Vietnam_Pro, Lora } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingContactBubbles } from "@/components/FloatingContactBubbles";
import { PageTransition } from "@/components/PageTransition";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { AuthProvider } from "@/components/AuthProvider";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
});

const lora = Lora({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
});

export const metadata: Metadata = {
  title: {
    default: "Bát Tự Vương Giả — Lập lá số & Tra cứu Ngũ Hành",
    template: "%s | Bát Tự Vương Giả",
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
      className={`${beVietnamPro.variable} ${lora.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-[var(--bg)] text-[var(--ink)]">
        <PreferencesProvider>
          <AuthProvider>
            <Navbar />
            <main className="mx-auto w-full max-w-[1120px] min-w-0 flex-1 overflow-x-clip px-3 py-4 sm:px-8 sm:py-10">
              <div className="content-frame w-full min-w-0 rounded-2xl p-3 sm:rounded-3xl sm:p-10">
                <PageTransition>{children}</PageTransition>
              </div>
            </main>
            <Footer />
            <FloatingContactBubbles />
          </AuthProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
