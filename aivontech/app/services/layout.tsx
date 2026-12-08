import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Services — Agentic AI, Workflow Automation & Custom Software",
  description:
    "Explore AIvontech's Agentic AI Enterprise Solutions, AI Workflow Automation, Enterprise RAG & Private LLM systems, Cloud-Native AI SaaS Platforms, DevOps, IoT, and Cybersecurity.",
  path: "/services",
});

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
