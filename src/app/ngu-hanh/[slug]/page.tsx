import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoonFeatureView } from "@/components/pages/ComingSoonFeatureView";
import {
  ELEMENTS_MENU_ITEMS,
  UPCOMING_FEATURE_SLUGS,
  type UpcomingFeatureSlug,
} from "@/lib/site-config";

export function generateStaticParams() {
  return UPCOMING_FEATURE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = ELEMENTS_MENU_ITEMS.find((entry) => entry.key === slug);
  return {
    title: item ? item.label.vi : "Tính năng sớm ra mắt",
  };
}

async function UpcomingFeatureContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!UPCOMING_FEATURE_SLUGS.includes(slug as UpcomingFeatureSlug)) {
    notFound();
  }
  return <ComingSoonFeatureView slug={slug as UpcomingFeatureSlug} />;
}

function UpcomingFeatureFallback() {
  return (
    <div className="grid gap-6 lg:grid-cols-[268px_minmax(0,1fr)] lg:items-start">
      <div className="h-64 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]" />
      <div className="h-[340px] animate-pulse rounded-3xl border border-[var(--border)] bg-[var(--panel-body)]" />
    </div>
  );
}

export default function UpcomingFeaturePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<UpcomingFeatureFallback />}>
      <UpcomingFeatureContent params={params} />
    </Suspense>
  );
}
