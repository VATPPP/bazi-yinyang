import type { Metadata } from "next";
import { AboutView } from "@/components/pages/AboutView";

export const metadata: Metadata = {
  title: "Bát Tự Vương Giả — Giới thiệu & Lập lá số Bát Tự",
};

export default function HomePage() {
  return <AboutView />;
}
