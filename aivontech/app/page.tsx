import { ArrowRight, Code, Cpu, ChevronRight, Layers, Users, ShieldCheck } from "lucide-react";
import { ProductCarousel } from "@/components/product-carousel";
import { AnimatedSection } from "@/components/animated-section";
import { AnimatedHeading } from "@/components/animated-heading";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Agentic AI Enterprise Solutions & Custom AI Software Development",
  description:
    "AIvontech builds Agentic AI Enterprise Solutions, AI Workflow Automation, Enterprise RAG & Private LLM pipelines, Custom AI Software Development, and Cloud-Native AI SaaS Platforms.",
  path: "/",
});

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans">
      {/* 1. Hero Section */}
      <section className="relative pt-24 pb-12 md:pt-32 md:pb-20 px-6 lg:px-8 border-b border-slate-100 bg-[#F8FAFC] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-60"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16">
            <div className="w-full lg:w-[46%] text-left">
              <AnimatedSection delay={0.1}>
                <span className="text-[#00B4D8] font-bold tracking-[0.2em] uppercase text-sm mb-6 block">
                  Agentic AI &amp; Software Studio
                </span>
              </AnimatedSection>

              <AnimatedHeading />

              <AnimatedSection delay={0.2}>
                <TextGenerateEffect
                  words="AIvontech delivers AI Workflow Automation, Enterprise RAG & Private LLM systems, Custom AI Software Development, and Cloud-Native SaaS platforms from Depalpur, Okara to teams worldwide."
                  className="text-lg md:text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed !font-light mt-0"
                />
              </AnimatedSection>

              <AnimatedSection delay={0.3}>
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                  <Link href="/contact" className="w-full sm:w-auto">
                    <button className="px-8 py-4 bg-[#1A365D] hover:bg-[#0c1f3a] text-white font-medium rounded-sm transition-all tracking-wide w-full flex items-center justify-center gap-2 group">
                      Get Started <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </Link>
                  <Link href="/services" className="w-full sm:w-auto">
                    <button className="px-8 py-4 bg-transparent border border-slate-300 hover:border-[#1A365D] text-[#1A365D] font-medium rounded-sm transition-all tracking-wide w-full flex items-center justify-center">
                      Explore Services
                    </button>
                  </Link>
                </div>
              </AnimatedSection>
            </div>

            <AnimatedSection delay={0.2} className="w-full lg:w-[54%]">
              <div className="w-full relative aspect-[4/3] flex items-center justify-center">
                <ProductCarousel />
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* 2. Authentic Engineering Commitments */}
      <section className="border-b border-slate-200 bg-white relative">
        <AnimatedSection className="max-w-7xl mx-auto px-6 lg:px-8 py-10 md:py-14">
          <p className="text-center text-sm font-bold tracking-widest text-slate-500 uppercase mb-8">
            How AIvontech Works With Every Client
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100 text-center border-y border-slate-100 py-8">
            <div className="flex flex-col items-center justify-center px-4 py-4">
              <p className="text-xl md:text-2xl font-extrabold text-[#1A365D] tracking-tight">Direct CEO Access</p>
              <p className="text-slate-600 mt-1 text-xs md:text-sm font-medium">Hussnain Mulazam leads every engagement</p>
            </div>
            <div className="flex flex-col items-center justify-center px-4 py-4">
              <p className="text-xl md:text-2xl font-extrabold text-[#1A365D] tracking-tight">Full Code Ownership</p>
              <p className="text-slate-600 mt-1 text-xs md:text-sm font-medium">100% repository &amp; IP handoff to you</p>
            </div>
            <div className="flex flex-col items-center justify-center px-4 py-4">
              <p className="text-xl md:text-2xl font-extrabold text-[#1A365D] tracking-tight">Security By Design</p>
              <p className="text-slate-600 mt-1 text-xs md:text-sm font-medium">Argon2 auth, HttpOnly cookies &amp; RBAC</p>
            </div>
            <div className="flex flex-col items-center justify-center px-4 py-4">
              <p className="text-xl md:text-2xl font-extrabold text-[#1A365D] tracking-tight">24h Response</p>
              <p className="text-slate-600 mt-1 text-xs md:text-sm font-medium">Depalpur, Okara HQ • Global Remote</p>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* 3. Services / Core Solutions with Real Matched Service Imagery */}
      <section className="py-24 md:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <AnimatedSection className="mb-20 max-w-3xl">
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight mb-6">Our Services &amp; Solutions</h2>
            <p className="text-xl text-slate-600 font-light leading-relaxed">
              Practical, production-ready engineering across custom web software, Agentic AI &amp; RAG systems, mobile apps, and modern UI/UX design.
            </p>
          </AnimatedSection>

          <div className="space-y-28">
            {/* Service 1 */}
            <AnimatedSection>
              <div className="flex flex-col lg:flex-row items-center gap-14 group">
                <div className="flex-1 w-full relative aspect-[5/4] overflow-hidden rounded-2xl border border-slate-200 shadow-lg bg-slate-100">
                  <Image
                    src="/images/services/web-app.jpg"
                    alt="Custom AI software and Next.js web application development"
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-3xl md:text-4xl font-extrabold text-[#1A365D] mb-6">Custom AI Software &amp; Cloud-Native SaaS</h3>
                  <p className="text-lg text-slate-600 mb-8 font-light leading-relaxed">
                    High-performance Custom AI Software Development and Cloud-Native AI SaaS Platforms engineered with Next.js, FastAPI, PostgreSQL, and clean multi-tenant architectures.
                  </p>
                  <Link href="/services/web-app" className="inline-flex items-center text-[#00B4D8] font-bold text-lg group/link">
                    Explore Web &amp; SaaS Services <ChevronRight className="w-5 h-5 ml-1 group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </AnimatedSection>

            {/* Service 2 */}
            <AnimatedSection>
              <div className="flex flex-col lg:flex-row-reverse items-center gap-14 group">
                <div className="flex-1 w-full relative aspect-[5/4] overflow-hidden rounded-2xl border border-slate-200 shadow-lg bg-slate-900">
                  <Image
                    src="/images/services/ai-automation.jpg"
                    alt="Agentic AI workflow automation and RAG neural architecture"
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-3xl md:text-4xl font-extrabold text-[#1A365D] mb-6">Agentic AI, RAG &amp; Workflow Automation</h3>
                  <p className="text-lg text-slate-600 mb-8 font-light leading-relaxed">
                    Deploy Agentic AI Enterprise Solutions, AI Workflow Automation, and Enterprise RAG &amp; Private LLM pipelines grounded in your proprietary data with strict security guardrails.
                  </p>
                  <Link href="/services/agentic-ai" className="inline-flex items-center text-[#00B4D8] font-bold text-lg group/link">
                    Explore Agentic AI Solutions <ChevronRight className="w-5 h-5 ml-1 group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </AnimatedSection>

            {/* Service 3 */}
            <AnimatedSection>
              <div className="flex flex-col lg:flex-row items-center gap-14 group">
                <div className="flex-1 w-full relative aspect-[5/4] overflow-hidden rounded-2xl border border-slate-200 shadow-lg bg-slate-100">
                  <Image
                    src="/images/services/ui-ux.jpg"
                    alt="UI UX wireframing and product interface design"
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-3xl md:text-4xl font-extrabold text-[#1A365D] mb-6">UI/UX Engineering</h3>
                  <p className="text-lg text-slate-600 mb-8 font-light leading-relaxed">
                    Clean, accessible interfaces designed in Figma and built into responsive React and Tailwind components for desktop and mobile users.
                  </p>
                  <Link href="/services/ui-ux" className="inline-flex items-center text-[#00B4D8] font-bold text-lg group/link">
                    Explore UI/UX Engineering <ChevronRight className="w-5 h-5 ml-1 group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* 4. Why Choose Us Section */}
      <section className="py-24 bg-[#1A365D] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.05] pointer-events-none"></div>

        <AnimatedSection className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Why Choose AivonTech</h2>
            <p className="text-xl text-[#BEE3F8] font-light max-w-2xl">
              Clean codebases, honest communication, and engineering aligned strictly with your business goals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="border border-[#2a4a7f] p-10 hover:bg-[#2a4a7f]/50 transition-colors rounded-sm group overflow-hidden relative">
              <div className="w-12 h-12 bg-[#00B4D8] flex items-center justify-center mb-6 rounded-sm relative z-10 group-hover:scale-110 transition-transform">
                <Code className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 relative z-10">Modern Proven Stack</h3>
              <p className="text-[#8EACCD] font-light leading-relaxed relative z-10">
                Built with battle-tested frameworks—Next.js, TypeScript, Python FastAPI, PostgreSQL, Docker, and OpenAI Agents SDK—with zero unnecessary bloat.
              </p>
            </div>

            <div className="border border-[#2a4a7f] p-10 hover:bg-[#2a4a7f]/50 transition-colors rounded-sm group overflow-hidden relative">
              <div className="w-12 h-12 bg-[#00B4D8] flex items-center justify-center mb-6 rounded-sm relative z-10 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 relative z-10">Direct Leadership</h3>
              <p className="text-[#8EACCD] font-light leading-relaxed relative z-10">
                Work directly with Founder &amp; CEO Hussnain Mulazam (<a href="mailto:hussnainmulazam@gmail.com" className="underline text-[#BEE3F8]">hussnainmulazam@gmail.com</a>) without layers of middlemen.
              </p>
            </div>

            <div className="border border-[#2a4a7f] p-10 hover:bg-[#2a4a7f]/50 transition-colors rounded-sm group overflow-hidden relative">
              <div className="w-12 h-12 bg-[#00B4D8] flex items-center justify-center mb-6 rounded-sm relative z-10 group-hover:scale-110 transition-transform">
                <Cpu className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 relative z-10">Reliable Sprint Delivery</h3>
              <p className="text-[#8EACCD] font-light leading-relaxed relative z-10">
                Transparent milestone reviews, automated testing, and staging previews so you see real working software at every stage.
              </p>
            </div>

            <div className="border border-[#2a4a7f] p-10 hover:bg-[#2a4a7f]/50 transition-colors rounded-sm group overflow-hidden relative">
              <div className="w-12 h-12 bg-[#00B4D8] flex items-center justify-center mb-6 rounded-sm relative z-10 group-hover:scale-110 transition-transform">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 relative z-10">Transparent Scoping</h3>
              <p className="text-[#8EACCD] font-light leading-relaxed relative z-10">
                Clear milestone estimates tailored to your budget and roadmap—never inflated retainers or hidden platform lock-in.
              </p>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* 5. About Us & Authentic Engineering Workflow (Replaced Fake Projects Section) */}
      <section className="py-24 md:py-32 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-16 lg:gap-20 items-start">
            {/* About */}
            <AnimatedSection className="flex-1">
              <span className="text-slate-500 font-bold tracking-widest uppercase text-sm mb-4 block">Who We Are</span>
              <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight mb-8">Engineering From Depalpur, Okara to the World.</h2>
              <p className="text-lg text-slate-600 mb-8 font-light leading-relaxed">
                Headquartered in Depalpur, Okara, Pakistan, AivonTech builds reliable AI systems, custom software platforms, and full-stack web &amp; mobile products for startups and businesses worldwide. Reach our CEO directly at{" "}
                <a href="mailto:hussnainmulazam@gmail.com" className="font-semibold text-[#00B4D8] hover:underline">hussnainmulazam@gmail.com</a>{" "}
                or call <a href="tel:+923704570873" className="font-semibold text-[#1A365D] hover:underline">03704570873</a>.
              </p>
              <Link href="/about" className="inline-flex items-center text-[#1A365D] border-b-2 border-[#1A365D] pb-1 font-bold text-lg hover:text-[#00B4D8] hover:border-[#00B4D8] transition-colors">
                About AivonTech
              </Link>
            </AnimatedSection>

            {/* Engineering Delivery Process */}
            <AnimatedSection className="flex-[1.4] w-full" delay={0.15}>
              <div className="flex justify-between items-end mb-8">
                <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A365D] tracking-tight">How We Deliver</h2>
                <Link href="/services" className="hidden sm:inline-flex items-center text-[#00B4D8] font-bold group">
                  All 12 Services <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  {
                    step: "01",
                    title: "Discovery & Scoping",
                    desc: "Define exact requirements, technical constraints, and delivery milestones before writing code.",
                  },
                  {
                    step: "02",
                    title: "Architecture & UI/UX",
                    desc: "Design PostgreSQL schemas, API contracts, and responsive Figma/Tailwind interfaces.",
                  },
                  {
                    step: "03",
                    title: "Full-Stack & AI Build",
                    desc: "Implement tested Next.js, FastAPI, mobile, and RAG/Agentic workflows cleanly.",
                  },
                  {
                    step: "04",
                    title: "Security QA & Launch",
                    desc: "Verify end-to-end flows, deploy to production, and hand over full repository ownership.",
                  },
                ].map((phase) => (
                  <div key={phase.step} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-[#00B4D8]/40 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-black tracking-widest uppercase text-[#00B4D8] bg-[#00B4D8]/10 px-2.5 py-1 rounded-full">
                        Step {phase.step}
                      </span>
                      <ShieldCheck className="w-4 h-4 text-[#1A365D]" />
                    </div>
                    <h3 className="text-xl font-bold text-[#1A365D] mb-2">{phase.title}</h3>
                    <p className="text-slate-600 text-sm font-light leading-relaxed">{phase.desc}</p>
                  </div>
                ))}
              </div>

              <Link href="/services" className="sm:hidden mt-6 inline-flex items-center text-[#00B4D8] font-bold group">
                Explore All Services <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </div>
  );
}
