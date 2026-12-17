export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const abs = (p: string) => (p.startsWith("http") ? p : `${SITE_URL}${p.startsWith("/") ? p : "/" + p}`);

export function orgJsonLd(instagram?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": `${SITE_URL}/#org`,
    name: "QVORZ",
    url: SITE_URL,
    logo: abs("/logo-full-dark.png"),
    image: abs("/logo-full-dark.png"),
    description: "Small-batch hair oils sold online across Pakistan.",
    areaServed: { "@type": "Country", name: "Pakistan" },
    currenciesAccepted: process.env.NEXT_PUBLIC_CURRENCY || "PKR",
    paymentAccepted: "Cash on delivery, JazzCash, Easypaisa",
    knowsAbout: ["Hair oil", "Hair fall", "Shiny hair", "Smooth and silky hair", "Rosemary hair oil", "Onion hair oil", "Dry and frizzy hair"],
    ...(instagram ? { sameAs: [instagram] } : {}),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "QVORZ",
    inLanguage: "en-PK",
    publisher: { "@id": `${SITE_URL}/#org` },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
