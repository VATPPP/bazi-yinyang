import type { Metadata } from "next";
import { HomeView } from "@/components/pages/HomeView";

export const metadata: Metadata = {
  title: "Lập lá số Bát Tự",
};

export default function LapLaSoPage() {
  return <HomeView />;
}
