"use client";

import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFrameless = pathname === "/";

  if (isFrameless) {
    return (
      <div key={pathname} className="animate-page-enter w-full min-w-0 overflow-x-clip">
        {children}
      </div>
    );
  }

  return (
    <div
      key={pathname}
      className="animate-page-enter content-frame w-full min-w-0 rounded-2xl p-3 sm:rounded-3xl sm:p-6 lg:p-10 overflow-x-clip"
    >
      {children}
    </div>
  );
}
