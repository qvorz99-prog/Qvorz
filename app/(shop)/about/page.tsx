import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

export const revalidate = 60; // cached for 60 s, refreshed when you save in admin
export const metadata: Metadata = {
  title: "About us",
  description: "About QVORZ, a Pakistani hair oil brand delivering small-batch hair oils across Pakistan.",
  alternates: { canonical: "/about" },
};

export default async function About() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-2xl px-5 pt-12 md:px-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About us", path: "/about" }])} />
      <h1 className="text-4xl font-semibold tracking-tight">{s["about.title"]}</h1>
      {s["about.body"].split(/\n\s*\n/).map((para, i) => (
        <p key={i} className="mt-5 text-lg leading-relaxed text-ink/80">{para}</p>
      ))}
    </div>
  );
}
