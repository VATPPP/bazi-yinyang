import type { Metadata } from "next";
import { AccountView } from "@/components/pages/AccountView";

export const metadata: Metadata = {
  title: "Tài khoản",
};

export default function TaiKhoanPage() {
  return <AccountView />;
}
