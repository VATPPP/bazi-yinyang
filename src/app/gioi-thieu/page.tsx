import type { Metadata } from "next";
import { AboutView } from "@/components/pages/AboutView";

export const metadata: Metadata = {
  title: "Giới thiệu",
};

export default function GioiThieuPage() {
  return <AboutView />;
}
