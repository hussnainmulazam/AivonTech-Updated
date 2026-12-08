"use client";

import { AnimatedSection } from "@/components/animated-section";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { CheckCircle2, ArrowRight, Server } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const pricingTiers = [
  {
    name: "MVP & Sprint Build",
    price: "Custom",
    period: "fixed milestone",
    description: "Focused scope for founders launching a production Next.js, FastAPI, or mobile MVP with clear deliverables.",
    features: [
      "Full UI/UX & Responsive Frontend",
      "PostgreSQL Schema & Auth APIs",
      "Clean Staging Preview Deployments",
      "Complete Source Code Handoff",
      "Direct Founder Communication"
    ],
    buttonText: "Request MVP Quote",
    popular: false,
    cardClass: "bg-white border-slate-200 text-slate-800",
    buttonClass: "bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold",
    checkClass: "text-slate-400"
  },
  {
    name: "AI & Full-Stack Growth",
    price: "Scoped",
    period: "by deliverables",
    description: "End-to-end engineering for products integrating Agentic AI, RAG pipelines, payments, and scalable APIs.",
    features: [
      "Custom Next.js + FastAPI Architecture",
      "OpenAI Agents SDK & Private RAG Setup",
      "HttpOnly Session Auth & RBAC Roles",
      "Dockerized Cloud & Neon DB Config",
      "End-to-End Automated Test Suite",
      "Priority CEO & Architect Support"
    ],
    buttonText: "Book Discovery Call",
    popular: true,
    cardClass: "bg-[#1A365D] border-[#1A365D] text-white/90 shadow-[0_20px_60px_rgba(26,54,93,0.3)]",
    buttonClass: "bg-gradient-to-r from-[#00B4D8] to-blue-500 hover:from-blue-400 hover:to-blue-600 text-white shadow-xl shadow-[#00B4D8]/20",
    checkClass: "text-[#00B4D8]"
  },
  {
    name: "Dedicated Partner",
    price: "Monthly",
    period: "retainer",
    description: "Continuous engineering bandwidth for businesses needing ongoing AI features, cloud maintenance, and rapid iteration.",
    features: [
      "Ongoing Full-Stack & AI Sprints",
      "Security Audits & Dependency Hygiene",
      "Performance & Technical SEO Tuning",
      "Direct WhatsApp & Email Channel",
      "Flexible Weekly Priority Roadmap",
      "Zero Lock-In — Pause Anytime"
    ],
    buttonText: "Discuss Retainer",
    popular: false,
    cardClass: "bg-gradient-to-b from-white to-slate-50 border-[#00B4D8]/20 text-slate-800 shadow-[0_0_40px_rgba(0,180,216,0.1)]",
    buttonClass: "bg-white border-2 border-slate-200 hover:border-[#00B4D8] text-[#1A365D] hover:text-[#00B4D8]",
    checkClass: "text-[#00B4D8]"
  }
];

export default function PricingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      
      {/* 1. Hero */}
      <section className="relative w-full overflow-hidden bg-white border-b border-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>
        {/* Dynamic Abstract Beams */}
        <div className="absolute top-0 right-0 w-[800px] h-[500px] bg-gradient-to-l from-[#00B4D8]/10 to-transparent blur-[120px] rounded-bl-full pointer-events-none"></div>

        <HeroHighlight containerClassName="py-32 md:py-48 px-6 lg:px-8 bg-transparent">
          <AnimatedSection className="max-w-4xl mx-auto relative z-10 text-center">
             <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00B4D8]/10 border border-[#00B4D8]/20 text-[#00B4D8] font-bold tracking-[0.2em] uppercase text-[10px] mb-8 shadow-sm">
               Transparent Enterprise Pricing
             </span>
             <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight mb-8 text-[#1A365D] leading-[1.1]">
               Invest in absolute <Highlight className="text-white bg-gradient-to-r from-[#1A365D] to-[#00B4D8] rounded-2xl px-5 inline-block shadow-xl shadow-[#00B4D8]/20 mt-4 xl:mt-0">system reliability.</Highlight>
             </h1>
             <p className="mt-8 text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-light leading-relaxed">
               No hidden compute costs. No arbitrary API rate limits. Just transparent, high-performance engineering designed for global multi-region scale.
             </p>
          </AnimatedSection>
        </HeroHighlight>
      </section>

      {/* 2. Super Premium Pricing Tiers */}
      <section className="py-24 relative z-20">
         <div className="max-w-7xl mx-auto px-6 lg:px-8 relative">
            
            <div className="flex flex-col lg:flex-row items-center justify-center gap-8 -mt-20 md:-mt-32 items-stretch">
               {pricingTiers.map((tier, idx) => (
                  <AnimatedSection key={idx} delay={0.1 * idx} className={cn(
                     "flex-1 w-full rounded-[2.5rem] p-[2px] transition-all duration-500 relative group",
                     tier.popular ? "lg:-translate-y-8 z-30" : "hover:-translate-y-2 z-10"
                  )}>
                     
                     {/* Outer Hover Gradient Border Wrap */}
                     <div className={cn(
                        "absolute inset-0 rounded-[2.5rem] bg-gradient-to-br opacity-50 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none",
                        tier.popular ? "from-[#00B4D8] via-purple-500 to-blue-600 animate-gradient-xy opacity-100" : "from-slate-200 to-slate-100"
                     )}></div>

                     {/* Inner Card Card Body */}
                     <div className={cn(
                        "relative w-full h-full rounded-[2.4rem] p-10 flex flex-col backdrop-blur-xl border-none z-10 overflow-hidden",
                        tier.cardClass
                     )}>
                        {/* Glow inside popular card */}
                        {tier.popular && (
                          <div className="absolute top-0 right-0 w-64 h-64 bg-[#00B4D8] rounded-full blur-[80px] opacity-20 pointer-events-none"></div>
                        )}

                        {tier.popular && (
                           <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-[#00B4D8] text-white px-8 py-1.5 rounded-b-2xl font-black text-xs tracking-widest shadow-lg">
                              MOST POPULAR
                           </div>
                        )}
                        
                        <div className="mb-8 mt-4 relative z-10">
                           <h3 className={cn("text-2xl font-black mb-4", tier.popular ? "text-white" : "text-[#1A365D]")}>{tier.name}</h3>
                           <p className={cn("font-light h-16 leading-relaxed text-[15px]", tier.popular ? "text-indigo-200" : "text-slate-500")}>
                              {tier.description}
                           </p>
                        </div>

                        <div className="mb-10 relative z-10">
                           <span className={cn("text-5xl font-black tracking-tight", tier.popular ? "text-white" : "text-[#1A365D]")}>{tier.price}</span>
                           <span className={cn("text-lg ml-2 font-medium", tier.popular ? "text-indigo-300" : "text-slate-400")}>{tier.period}</span>
                        </div>

                        <ul className="space-y-4 mb-12 flex-1 relative z-10">
                           {tier.features.map((feat, i) => (
                              <li key={i} className="flex items-start gap-4">
                                 <CheckCircle2 className={cn("w-5 h-5 flex-shrink-0", tier.checkClass)} />
                                 <span className={cn("font-medium text-[15px]", tier.popular ? "text-slate-200" : "text-slate-600")}>{feat}</span>
                              </li>
                           ))}
                        </ul>

                        <Link href="/contact" className="w-full relative z-10">
                           <button className={cn(
                              "w-full py-4.5 h-14 rounded-full font-extrabold text-[15px] transition-all duration-300 flex items-center justify-center gap-3",
                              tier.buttonClass
                           )}>
                              {tier.buttonText} <ArrowRight className="w-5 h-5 flex-shrink-0" />
                           </button>
                        </Link>
                     </div>
                  </AnimatedSection>
               ))}
            </div>

         </div>
      </section>

      {/* 3. Deep Dive Enterprise Value Analysis */}
      <section className="py-24 bg-white mt-12 mb-24 border-y border-slate-100">
         <div className="max-w-4xl mx-auto px-6 lg:px-8">
            <AnimatedSection>
               <div className="flex items-center gap-5 mb-10">
                  <div className="w-14 h-14 rounded-[1.5rem] bg-[#00B4D8]/10 border border-[#00B4D8]/20 flex items-center justify-center transform -rotate-3 hover:rotate-0 transition-transform">
                     <Server className="w-7 h-7 text-[#00B4D8]" />
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black text-[#1A365D] tracking-tight">The AivonTech Value Proposition</h2>
               </div>
               
               <div className="bg-slate-50 border border-slate-100 rounded-[2.5rem] p-8 md:p-14 shadow-sm prose prose-slate prose-lg max-w-none text-slate-600 font-light leading-relaxed space-y-6">
                   <p>
                      AivonTech scopes projects transparently around concrete milestones or predictable monthly retainers. Before writing code, we align on exact technical requirements, architecture, third-party hosting accounts, and delivery timelines so there are zero surprise fees.
                   </p>
                   <p>
                      For AI workloads (OpenAI APIs, vector indexing, or Neon/AWS compute), your organization keeps direct billing control over cloud provider keys and infrastructure usage rather than paying hidden vendor markups.
                   </p>
                   <p>
                      Every engagement includes clean repository structure, documented environment configuration, automated security hygiene checks, and direct communication with Founder &amp; CEO Hussnain Mulazam (<a href="mailto:hussnainmulazam@gmail.com">hussnainmulazam@gmail.com</a>) or our main inbox at <a href="mailto:contact@aivontech.com">contact@aivontech.com</a>.
                   </p>
               </div>
            </AnimatedSection>
         </div>
      </section>

    </div>
  );
}
