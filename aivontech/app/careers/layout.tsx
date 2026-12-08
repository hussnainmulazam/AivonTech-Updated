import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Careers at AIvontech — Build Agentic AI & Cloud Software",
  description:
    "Join AIvontech's global remote engineering team building Agentic AI Enterprise Solutions, Enterprise RAG pipelines, and Custom AI Software Development.",
  path: "/careers",
});

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
