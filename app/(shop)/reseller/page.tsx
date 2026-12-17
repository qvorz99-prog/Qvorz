import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import InquiryForm from "@/components/InquiryForm";

export const revalidate = 60; // cached for 60 s, refreshed when you save in admin
export const metadata: Metadata = {
  title: "Become a reseller",
  description: "Sell QVORZ hair oils in your city or online. Send your details and we will email you wholesale prices and terms.",
  alternates: { canonical: "/reseller" },
};

export default async function Reseller() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-2xl px-5 pt-12 md:px-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Become a reseller", path: "/reseller" }])} />
      <h1 className="text-4xl font-semibold tracking-tight">{s["reseller.title"]}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink/80">{s["reseller.body"]}</p>
      <div className="mt-8 rounded-md border border-ink/10 bg-card p-6">
        <InquiryForm kind="RESELLER" />
      </div>
    </div>
  );
}
