import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const hidden = ["/admin", "/api/", "/checkout", "/order/", "/track"];
  // AI and answer-engine crawlers are allowed on purpose, so QVORZ can be cited in AI answers.
  const ai = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: hidden },
      ...ai.map((userAgent) => ({ userAgent, allow: "/", disallow: hidden })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
