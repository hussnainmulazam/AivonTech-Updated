import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact AIvontech — Start Your Enterprise AI Project",
  description:
    "Request a consultation for Agentic AI Enterprise Solutions, AI Workflow Automation, Enterprise RAG & Private LLMs, or Custom AI Software Development.",
  path: "/contact",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
