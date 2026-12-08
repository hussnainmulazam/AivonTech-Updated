"use client";

import { AnimatedSection } from "@/components/animated-section";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { TechnologiesSection } from "@/components/technologies-section";
import { ArrowRight, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { servicesRegistry } from "@/lib/data/services";

// Array imported from global registry to enable dynamic routing

type ServiceItem = (typeof servicesRegistry)[number];

// Extracted Interactive Card Component to handle isolated tab states
const ServiceCardInteractive = ({ service, index }: { service: ServiceItem; index: number }) => {
  const [activeTab, setActiveTab] = useState<"offer" | "why" | "deliverables">("offer");

  const tabs = [
    { id: "offer", label: "Offer", data: service.offer },
    { id: "why", label: "Why Need It", data: service.why },
    { id: "deliverables", label: "Deliverables", data: service.deliverables },
  ] as const;

  return (
    <AnimatedSection 
      delay={0.1 + (index * 0.05)} 
      className="group relative flex flex-col min-h-[34rem] bg-white border border-slate-200/60 rounded-[1.5rem] overflow-hidden hover:shadow-2xl hover:shadow-[#00B4D8]/10 hover:border-[#00B4D8]/40 transition-all duration-500"
    >
      {/* Real Service Photography Header */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-100 shrink-0">
        <Image
          src={service.image}
          alt={service.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A365D]/70 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between">
          <div className="w-11 h-11 bg-white/95 backdrop-blur-sm rounded-xl flex items-center justify-center text-[#1A365D] shadow-md">
            <service.icon className="w-5 h-5 text-[#00B4D8]" />
          </div>
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white/90 group-hover:bg-[#00B4D8] transition-colors duration-300 shadow-sm">
            <ArrowRight className="w-4 h-4 text-[#1A365D] group-hover:text-white group-hover:-rotate-45 transition-all duration-300" />
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-7">
        {/* Decorative Glow on Hover */}
        <div className="absolute top-44 right-0 w-32 h-32 bg-gradient-to-bl from-[#00B4D8]/10 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

        <h3 className="text-[1.35rem] font-bold text-[#1A365D] mb-5 relative z-10 group-hover:translate-x-1 transition-transform tracking-tight leading-tight">{service.title}</h3>
      
      {/* Interactive Tabs */}
      <div className="flex space-x-1 p-1 bg-slate-100/80 rounded-lg mb-6 relative z-10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={(e) => { e.preventDefault(); setActiveTab(tab.id); }}
            className={cn(
              "flex-1 text-[0.65rem] md:text-[0.7rem] uppercase tracking-wider font-bold py-2 rounded-md transition-all duration-300 text-center",
              activeTab === tab.id 
                ? "bg-white text-[#00B4D8] shadow-sm" 
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content Area with Framer Motion AnimatePresence */}
      <div className="flex-grow relative z-10 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.ul
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {tabs.find(t => t.id === activeTab)?.data.map((item: string, i: number) => (
              <li key={i} className="flex items-start text-slate-600 text-[0.9rem] leading-relaxed group-hover:text-slate-800 transition-colors">
                <ChevronRight className="w-4 h-4 text-[#00B4D8] mt-[2px] mr-2 flex-shrink-0 opacity-80" />
                <span>{item}</span>
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
      
      {/* Footer Action */}
      <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between relative z-10 w-full group/btn">
        <span className="text-xs font-semibold text-slate-500 group-hover:text-[#00B4D8] transition-colors duration-300 uppercase tracking-widest flex items-center">
          Explore Service
          <ChevronRight className="w-4 h-4 ml-1 opacity-0 group-hover/btn:opacity-100 group-hover/btn:translate-x-1 transition-all" />
        </span>
      </div>
      </div>
    </AnimatedSection>
  );
};


export default function ServicesPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans">
      
      {/* 1. Hero Section - Elegantly High-End Tech */}
      <section className="relative w-full border-b border-slate-100 bg-[#F8FAFC] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-60"></div>
        
        <HeroHighlight containerClassName="py-32 md:py-48 px-6 lg:px-8 bg-transparent">
          <AnimatedSection className="max-w-4xl mx-auto relative z-10 text-center">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/5 border border-slate-900/10 text-[#00B4D8] font-bold tracking-[0.2em] uppercase text-xs mb-8">
              <span className="w-2 h-2 rounded-full bg-[#00B4D8] animate-pulse"></span>
              Our Expertise
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-8 text-[#1A365D] leading-[1.1]">
              Innovative software, AI, IoT, and <br className="hidden md:block"/>
              <Highlight className="text-white bg-gradient-to-r from-[#1A365D] to-[#00B4D8] rounded-2xl px-5 inline-block mt-4 md:mt-0 xl:mt-4 shadow-lg shadow-[#00B4D8]/20">digital solutions</Highlight> built to transform your business.
            </h1>
            <p className="mt-8 text-lg text-slate-500 max-w-2xl mx-auto font-light">
              We engineer scalable enterprise architectures and autonomous systems designed to outpace industry standards.
            </p>
          </AnimatedSection>
        </HeroHighlight>
      </section>

      {/* 2. Massive Interactive Grid Section */}
      <section className="py-20 md:py-32 px-6 lg:px-8 bg-white max-w-[90rem] mx-auto w-full relative">
        <HoverEffect 
          items={servicesRegistry.map(s => ({ ...s, link: `/services/${s.id}` }))} 
          renderItem={(service, index) => <ServiceCardInteractive service={service} index={index} />} 
        />
      </section>

      {/* 3. Technologies Section */}
      <TechnologiesSection />

    </div>
  );
}
