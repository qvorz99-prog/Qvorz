import Link from "next/link";
import type { Metadata } from "next";
import { GUIDES } from "@/lib/guides";
import { breadcrumbJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

export const metadata: Metadata = {
  title: { absolute: "Hair Oil Guides for Pakistan | QVORZ" },
  description: "Plain-English guides to choosing a hair oil in Pakistan: hair fall, dandruff, shine, smooth and silky hair, rosemary and onion oil, growth and dry hair, plus delivery to Lahore, Karachi and Islamabad.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndex() {
  const groups = [
    ["By concern", GUIDES.filter((g) => g.kind === "concern")],
    ["Start here", GUIDES.filter((g) => g.kind === "country")],
    ["By city", GUIDES.filter((g) => g.kind === "city")],
  ] as const;
  return (
    <div className="mx-auto max-w-3xl px-5 pt-10 md:px-8">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }])} />
      <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Hair oil guides</h1>
      <p className="mt-3 text-ink/75">Short, honest answers on choosing a hair oil in Pakistan.</p>
      {groups.map(([title, list]) => (
        <section key={title} className="mt-10">
          <h2 className="text-xl font-semibold">{title}</h2>
          <ul className="mt-3 divide-y divide-ink/15 border-y border-ink/20">
            {list.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="flex items-center justify-between py-4 hover:text-amber-deep">
                  <span className="font-medium">{g.label}</span>
                  <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
