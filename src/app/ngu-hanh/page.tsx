import type { Metadata } from "next";
import { ElementsView } from "@/components/pages/ElementsView";

export const metadata: Metadata = {
  title: "Ngũ hành hợp kị",
};

export default function NguHanhPage() {
  return <ElementsView />;
}
