"use client";

import { AnimatedSection } from "@/components/animated-section";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import {
  ArrowRight,
  Lightbulb,
  Target,
  ShieldCheck,
  Lock,
  Users,
  CheckCircle2,
  Globe,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

const servicesOverview = [
  {
    title: "AI & Agentic Systems",
    description: "Custom Agentic AI workflows, RAG pipelines, and OpenAI Agents SDK automation grounded in real company data.",
    link: "/services/agentic-ai",
  },
  {
    title: "Web & Mobile Apps",
    description: "Responsive Next.js web platforms and React Native iOS/Android mobile apps built for speed and scale.",
    link: "/services/web-app",
  },
  {
    title: "SaaS & Cloud Backends",
    description: "Multi-tenant FastAPI & PostgreSQL products with secure OAuth/JWT sessions and Stripe billing.",
    link: "/services/saas",
  },
  {
    title: "DevOps & Security",
    description: "Dockerized deployments, CI/CD pipelines, Argon2/RBAC hardening, and automated regression tests.",
    link: "/services/devops",
  },
  {
    title: "Smart IoT Pipelines",
    description: "Connecting hardware telemetry and sensors to reliable cloud ingestion and operations dashboards.",
    link: "/services/iot-solutions",
  },
  {
    title: "UI/UX Engineering",
    description: "Accessible Figma systems and crisp Tailwind CSS interfaces tailored to real user workflows.",
    link: "/services/ui-ux",
  },
];

const steps = ["Discover", "Design", "Develop", "Deploy", "Scale"];

const values = [
  { title: "Innovation", icon: Lightbulb, color: "text-blue-500", bg: "bg-blue-50", description: "Applying practical AI and modern full-stack patterns to solve real business bottlenecks." },
  { title: "Quality", icon: ShieldCheck, color: "text-emerald-500", bg: "bg-emerald-50", description: "Strict type safety, clean migrations, and automated end-to-end verification before release." },
  { title: "Integrity", icon: Lock, color: "text-purple-500", bg: "bg-purple-50", description: "Honest timelines, zero fake metrics, and full repository & IP ownership for every client." },
  { title: "Direct Access", icon: Users, color: "text-[#00B4D8]", bg: "bg-[#00B4D8]/10", description: "Direct founder communication so architectural decisions move fast without handoff friction." },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans">
      {/* A. Hero Section */}
      <section className="relative w-full border-b border-slate-100 bg-[#F8FAFC] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-60"></div>

        <HeroHighlight containerClassName="py-32 md:py-44 px-6 lg:px-8 bg-transparent">
          <AnimatedSection className="max-w-4xl mx-auto relative z-10 text-center flex flex-col items-center">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A365D]/5 border border-[#1A365D]/10 text-[#00B4D8] font-bold tracking-[0.2em] uppercase text-xs mb-8">
              <span className="w-2 h-2 rounded-full bg-[#00B4D8] animate-pulse"></span>
              About AivonTech
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-8 text-[#1A365D] leading-[1.1]">
              Build the future with <br className="hidden md:block" />
              <Highlight className="text-white bg-gradient-to-r from-[#1A365D] to-[#00B4D8] rounded-2xl px-5 inline-block mt-4 md:mt-0 xl:mt-4 shadow-lg shadow-[#00B4D8]/20">real engineering.</Highlight>
            </h1>
            <p className="mt-6 text-lg md:text-xl text-slate-600 max-w-2xl mx-auto font-light leading-relaxed">
              Based in Depalpur, Okara, Pakistan, AivonTech builds reliable software, AI agents, and cloud-native web &amp; mobile systems.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link href="/services" className="w-full sm:w-auto">
                <button className="px-8 py-4 bg-[#1A365D] hover:bg-[#0c1f3a] text-white font-bold rounded-full transition-all tracking-wide flex items-center justify-center gap-2 group shadow-xl hover:shadow-[0_10px_30px_rgba(26,54,93,0.3)] hover:-translate-y-1 w-full">
                  Our Services <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              <Link href="/contact" className="w-full sm:w-auto">
                <button className="px-8 py-4 bg-transparent border border-slate-300 hover:border-[#1A365D] text-[#1A365D] font-bold rounded-full transition-all w-full flex items-center justify-center hover:bg-slate-50">
                  Contact Us
                </button>
              </Link>
            </div>
          </AnimatedSection>
        </HeroHighlight>
      </section>

      {/* B. Who We Are */}
      <section className="py-20 bg-white">
        <AnimatedSection className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight mb-8">Who We Are</h2>
          <p className="text-lg md:text-2xl text-slate-600 font-light leading-relaxed">
            Founded by <span className="font-semibold text-[#1A365D]">Hussnain Mulazam</span>, AivonTech builds production REST APIs, multi-agent AI workflows, and RAG pipelines with Next.js, FastAPI, OpenAI Agents SDK, and PostgreSQL.
          </p>
        </AnimatedSection>
      </section>

      {/* C. Mission & Vision */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AnimatedSection delay={0.1} className="relative bg-[#F8FAFC] rounded-[2rem] p-10 md:p-14 border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-[#00B4D8]/30 transition-all duration-500 group">
              <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mb-8 transform group-hover:scale-110 transition-transform">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-3xl font-extrabold text-[#1A365D] mb-4">Our Mission</h3>
              <p className="text-lg text-slate-600 font-light leading-relaxed">
                Help ambitious businesses automate manual workflows and launch dependable AI, web, and mobile software built on solid engineering fundamentals.
              </p>
            </AnimatedSection>
            <AnimatedSection delay={0.2} className="relative bg-[#F8FAFC] rounded-[2rem] p-10 md:p-14 border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-[#00B4D8]/30 transition-all duration-500 group">
              <div className="w-16 h-16 bg-cyan-50 text-[#00B4D8] rounded-2xl flex items-center justify-center mb-8 transform group-hover:scale-110 transition-transform">
                <Globe className="w-8 h-8" />
              </div>
              <h3 className="text-3xl font-extrabold text-[#1A365D] mb-4">Our Vision</h3>
              <p className="text-lg text-slate-600 font-light leading-relaxed">
                Bridge engineering talent from Depalpur, Okara to global markets by delivering transparent, maintainable SaaS and Agentic AI products.
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* D. Our Approach (Process) */}
      <section className="py-24 bg-[#F8FAFC] relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight mb-4">Our Approach</h2>
            <p className="text-lg text-slate-600 font-light max-w-2xl mx-auto">A structured delivery cycle engineered for clarity, testability, and steady shipping.</p>
          </AnimatedSection>

          <div className="relative">
            <div className="hidden md:block absolute top-[45%] left-0 w-full h-[2px] bg-slate-200 -z-10"></div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {steps.map((step, index) => (
                <AnimatedSection key={index} delay={0.1 * index} className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-white border-[3px] border-[#00B4D8] flex items-center justify-center text-[#1A365D] font-black text-xl mb-6 shadow-lg shadow-[#00B4D8]/20">
                    {index + 1}
                  </div>
                  <h3 className="text-xl font-bold text-[#1A365D] tracking-tight">{step}</h3>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* E. What We Do */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <AnimatedSection className="text-center mb-10">
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight mb-4">What We Do</h2>
            <p className="text-lg text-slate-600 font-light">Core capabilities across software architecture, AI automation, and cloud engineering.</p>
          </AnimatedSection>
          <HoverEffect items={servicesOverview} />
        </div>
      </section>

      {/* F. Core Values */}
      <section className="py-24 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <AnimatedSection className="mb-16 border-b border-slate-200 pb-10">
            <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight">Core Values</h2>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((val, idx) => (
              <AnimatedSection key={idx} delay={idx * 0.1} className="bg-white p-8 rounded-3xl border border-slate-200/70 hover:border-[#00B4D8]/30 transition-colors">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-6", val.bg, val.color)}>
                  <val.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-[#1A365D] mb-3">{val.title}</h3>
                <p className="text-slate-600 font-light text-sm md:text-base leading-relaxed">{val.description}</p>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* G. Direct Leadership & Office Contact */}
      <section className="py-24 bg-[#1A365D] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[#0c1f3a]/50"></div>
        <div className="absolute right-0 top-0 w-[40rem] h-[40rem] bg-[#00B4D8] opacity-10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            <div className="flex-[1.2]">
              <AnimatedSection>
                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-8">Why Work With Us?</h2>
                <p className="text-[#BEE3F8] font-light text-xl mb-10 max-w-xl">Real accountability from architecture planning through production deployment.</p>

                <ul className="space-y-5">
                  {[
                    "Direct communication with CEO Hussnain Mulazam.",
                    "Full source code ownership with clean documentation and migrations.",
                    "Security-focused backend APIs (Argon2, HttpOnly JWT, rate limits).",
                    "Transparent milestone updates with tested live staging previews.",
                  ].map((point, i) => (
                    <li key={i} className="flex items-start gap-4">
                      <div className="mt-1 bg-[#00B4D8]/20 p-1 rounded-full text-[#00B4D8]">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <span className="text-slate-200 text-lg font-light leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              </AnimatedSection>
            </div>

            <div className="flex-1 w-full">
              <AnimatedSection delay={0.15} className="bg-white/5 border border-white/15 rounded-3xl p-8 md:p-10 backdrop-blur-sm space-y-6">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#00B4D8]/20 text-[#00B4D8] text-xs font-bold uppercase tracking-widest mb-3">
                    Company Contact
                  </span>
                  <h3 className="text-2xl md:text-3xl font-black text-white">AivonTech</h3>
                  <p className="text-[#BEE3F8] font-medium">Depalpur, Okara, Pakistan</p>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/10 text-sm md:text-base">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-[#00B4D8] shrink-0" />
                    <a href="mailto:hussnainmulazam@gmail.com" className="text-white hover:text-[#00B4D8] transition-colors">
                      hussnainmulazam@gmail.com
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-[#00B4D8] shrink-0" />
                    <a href="mailto:contact@aivontech.com" className="text-white hover:text-[#00B4D8] transition-colors">
                      contact@aivontech.com
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-[#00B4D8] shrink-0" />
                    <a href="tel:+923704570873" className="text-white hover:text-[#00B4D8] transition-colors">
                      03704570873 (+92 370 4570873)
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-5 h-5 text-[#00B4D8] shrink-0" />
                    <span className="text-slate-200">Depalpur, Okara, Pakistan</span>
                  </div>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      {/* H. Brand Identity Suite */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <AnimatedSection className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A365D] tracking-tight mb-3">
              Brand Identity Suite
            </h2>
            <p className="text-slate-600 font-light max-w-2xl mx-auto">
              Official AIvontech marks across light, dark, stacked, monochrome, and icon formats.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { label: "Horizontal (Light)", src: "/companylogo/aivontech-logo-horizontal.svg", w: 380, h: 90, darkBg: false },
              { label: "Horizontal (Dark)", src: "/companylogo/aivontech-logo-horizontal-dark.svg", w: 380, h: 90, darkBg: true },
              { label: "Stacked Brand Mark", src: "/companylogo/aivontech-logo-stacked.svg", w: 300, h: 240, darkBg: false },
              { label: "Monochrome White", src: "/companylogo/aivontech-logo-white.svg", w: 380, h: 90, darkBg: true },
              { label: "Monochrome Black", src: "/companylogo/aivontech-logo-black.svg", w: 380, h: 90, darkBg: false },
              { label: "Primary App Icon", src: "/companylogo/aivontech-icon-512.png", w: 512, h: 512, darkBg: false },
              { label: "Horizontal PNG (Light)", src: "/companylogo/aivontech-logo-horizontal.png", w: 1520, h: 360, darkBg: false },
              { label: "Horizontal PNG (Dark)", src: "/companylogo/aivontech-logo-horizontal-dark.png", w: 1520, h: 360, darkBg: true },
              { label: "Stacked PNG", src: "/companylogo/aivontech-logo-stacked.png", w: 1200, h: 960, darkBg: false },
            ].map((asset) => (
              <div
                key={asset.src}
                className={cn(
                  "rounded-2xl border p-6 flex flex-col items-center justify-between gap-4",
                  asset.darkBg
                    ? "bg-[#0B1B3A] border-slate-800 text-white"
                    : "bg-[#F8FAFC] border-slate-200 text-[#1A365D]",
                )}
              >
                <div className="h-24 flex items-center justify-center">
                  <Image
                    src={asset.src}
                    alt={`AIvontech ${asset.label}`}
                    width={asset.w}
                    height={asset.h}
                    unoptimized
                    className="max-h-20 w-auto object-contain"
                  />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest opacity-80">
                  {asset.label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
            {[
              { label: "Icon SVG", src: "/companylogo/aivontech-icon.svg", size: 64 },
              { label: "Favicon SVG", src: "/companylogo/aivontech-favicon.svg", size: 64 },
              { label: "Favicon 32px", src: "/companylogo/favicon-32.png", size: 32 },
              { label: "Apple Touch 180px", src: "/companylogo/favicon-180.png", size: 180 },
              { label: "App Icon 512px", src: "/companylogo/favicon-512.png", size: 512 },
            ].map((ico) => (
              <div key={ico.src} className="flex items-center gap-3">
                <Image
                  src={ico.src}
                  alt={`AIvontech ${ico.label}`}
                  width={ico.size}
                  height={ico.size}
                  unoptimized
                  className="h-10 w-10 object-contain rounded-lg"
                />
                <span className="text-xs font-semibold text-slate-600">{ico.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
