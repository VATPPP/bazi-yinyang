import type { Metadata } from "next";
import { ForumView } from "@/components/pages/ForumView";

export const metadata: Metadata = {
  title: "Diễn đàn hỏi đáp",
};

export default function DienDanPage() {
  return <ForumView />;
}
