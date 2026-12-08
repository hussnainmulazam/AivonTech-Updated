import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Frequently Asked Questions — Enterprise AI, RAG & Architecture",
  description:
    "Answers about AIvontech's Agentic AI Enterprise Solutions, Enterprise RAG hallucination prevention, zero-downtime migrations, and Cloud-Native AI SaaS billing.",
  path: "/faq",
});

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return children;
}
