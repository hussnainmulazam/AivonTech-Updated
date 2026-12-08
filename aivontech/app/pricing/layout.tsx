import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Enterprise Pricing — Transparent AI & Cloud Architecture Tiers",
  description:
    "Compare AIvontech Growth Scaler, Enterprise Core, and Global Nexus tiers for Private LLM deployments, AI Workflow Automation, and Cloud-Native AI SaaS Platforms.",
  path: "/pricing",
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
