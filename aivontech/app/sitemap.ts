import type { MetadataRoute } from "next";
import { servicesRegistry } from "@/lib/data/services";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/services",
    "/about",
    "/pricing",
    "/careers",
    "/security",
    "/faq",
    "/contact",
    "/privacy",
    "/terms",
  ];

  const now = new Date();

  const baseEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/careers" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : route === "/services" || route === "/pricing" ? 0.9 : 0.8,
  }));

  const serviceEntries: MetadataRoute.Sitemap = servicesRegistry.map((service) => ({
    url: `${SITE_URL}/services/${service.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...baseEntries, ...serviceEntries];
}
