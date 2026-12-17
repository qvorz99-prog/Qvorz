import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import InquiryForm from "@/components/InquiryForm";

export const revalidate = 60; // cached for 60 s, refreshed when you save in admin
export const metadata: Metadata = {
  title: "Contact us",
  description: "Contact QVORZ about an order, a hair oil or delivery in Pakistan.",
  alternates: { canonical: "/contact" },
};

export default async function Contact() {
  const s = await getSettings();
  const wa = s["contact.whatsapp"].replace(/\D/g, "");
  return (
    <div className="mx-auto max-w-2xl px-5 pt-12 md:px-6">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact us", path: "/contact" }])} />
      <h1 className="text-4xl font-semibold tracking-tight">{s["contact.title"]}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink/80">{s["contact.body"]}</p>

      <ul className="mt-6 space-y-1.5 text-sm">
        {s["contact.email"] && <li>Email: <a className="font-semibold underline underline-offset-4" href={`mailto:${s["contact.email"]}`}>{s["contact.email"]}</a></li>}
        {s["contact.phone"] && <li>Phone: <a className="font-semibold underline underline-offset-4" href={`tel:${s["contact.phone"]}`}>{s["contact.phone"]}</a></li>}
        {wa && <li>WhatsApp: <a className="font-semibold underline underline-offset-4" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">Chat with us</a></li>}
        {s["contact.address"] && <li className="whitespace-pre-line">{s["contact.address"]}</li>}
      </ul>

      <div className="mt-8 rounded-md border border-ink/10 bg-card p-6">
        <InquiryForm kind="CONTACT" />
      </div>
    </div>
  );
}
