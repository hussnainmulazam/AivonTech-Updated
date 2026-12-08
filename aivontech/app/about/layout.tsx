import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About AIvontech — Enterprise AI & Software Engineering Leadership",
  description:
    "Meet the AIvontech leadership team engineering Agentic AI Enterprise Solutions, Enterprise RAG & Private LLM platforms, and Cloud-Native AI SaaS Platforms globally.",
  path: "/about",
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
