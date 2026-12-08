import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Zero-Trust Security & Data Protection Architecture",
  description:
    "How AIvontech secures Enterprise RAG & Private LLM deployments with Zero-Trust Architecture, AES-256 encryption, TLS 1.3, and SOC 2 / HIPAA / GDPR compliance.",
  path: "/security",
});

export default function SecurityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
