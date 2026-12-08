"use client";

import { useState, useEffect } from "react";
import { ShieldCheck, Mail, Lock, Database, Eye } from "lucide-react";
import { AnimatedSection } from "@/components/animated-section";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

const sections = [
  { id: "ingestion", title: "1. Information Collection & Ingestion", icon: Database },
  { id: "utilization", title: "2. Operational Utilization of Data", icon: Eye },
  { id: "storage", title: "3. Cryptographic Storage & Sovereign Transfer", icon: Lock },
  { id: "zero-trust", title: "4. Zero-Trust Access & Integrations", icon: ShieldCheck },
  { id: "rights", title: "5. Your Sovereign User Rights", icon: ShieldCheck }
];

export default function PrivacyPage() {
  const [activeSection, setActiveSection] = useState(sections[0].id);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200; // Offset for header
      sections.forEach((sec) => {
        const element = document.getElementById(sec.id);
        if (element && element.offsetTop <= scrollPosition && (element.offsetTop + element.offsetHeight) > scrollPosition) {
          setActiveSection(sec.id);
        }
      });
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({ top: el.offsetTop - 100, behavior: "smooth" });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-[#00B4D8]/30">
      
      {/* 1. Interactive Header */}
      <section className="w-full bg-[#1A365D] text-white py-32 px-6 relative overflow-hidden">
        {/* Dynamic Abstract Background Mesh */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.05] pointer-events-none"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-[#00B4D8] rounded-full blur-[150px] opacity-20 pointer-events-none"></div>

        <AnimatedSection className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center">
           <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(0,180,216,0.3)] backdrop-blur-md hover:scale-110 transition-transform duration-500">
              <ShieldCheck className="w-10 h-10 text-[#00B4D8]" />
           </div>
           <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight mb-6 tracking-tighter">
              Privacy <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00B4D8] to-blue-200">Policy.</span>
           </h1>
           <p className="text-[#BEE3F8] text-lg md:text-xl font-light max-w-2xl leading-relaxed">
              Absolute structural transparency. Discover exactly how AivonTech encrypts, routes, and protects your enterprise telemetry globally.
           </p>
           <div className="mt-8 px-6 py-2 bg-white/10 border border-white/20 rounded-full text-sm font-medium tracking-widest uppercase">
             Last Updated: December 2026
           </div>
        </AnimatedSection>
      </section>

      {/* 2. Dual Layout Content Body */}
      <section className="py-24 px-6 lg:px-8 w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-16 relative">
         
         {/* Left: Sticky Floating Sidebar Navigation */}
         <div className="hidden lg:block w-1/4 shrink-0 relative">
            <div className="sticky top-32 bg-white border border-slate-200 rounded-[2rem] p-6 shadow-xl shadow-slate-200/50">
               <Logo variant="black" className="h-6 w-auto mb-5 opacity-85" />
               <h4 className="text-xs font-black uppercase tracking-widest text-[#1A365D] mb-6 pl-4 border-l-4 border-[#00B4D8]">Contents</h4>
               <ul className="space-y-2">
                 {sections.map((sec) => (
                    <li key={sec.id}>
                       <button 
                         onClick={() => scrollTo(sec.id)}
                         className={cn(
                            "w-full text-left px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm flex items-center gap-3",
                            activeSection === sec.id 
                               ? "bg-[#00B4D8]/10 text-[#00B4D8] font-bold shadow-sm" 
                               : "text-slate-500 hover:bg-slate-50 hover:text-[#1A365D]"
                         )}
                       >
                         <sec.icon className={cn("w-4 h-4", activeSection === sec.id ? "text-[#00B4D8]" : "text-slate-400")} />
                         {sec.title.split(" ")[0]}&nbsp;{sec.title.split(" ").slice(1).join(" ")}
                       </button>
                    </li>
                 ))}
               </ul>
               
               <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                 <div className="w-10 h-10 bg-white shadow-sm rounded-full flex items-center justify-center shrink-0">
                   <Mail className="w-4 h-4 text-[#1A365D]" />
                 </div>
                 <div>
                   <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Legal Contact</p>
                   <a href="mailto:contact@aivontech.com" className="text-xs font-bold text-[#00B4D8] hover:underline">contact@aivontech.com</a>
                 </div>
               </div>
            </div>
         </div>

         {/* Right: Glassmorphism Glowing Prose Articles */}
         <div className="w-full lg:w-3/4 flex flex-col gap-12">
            
            <AnimatedSection>
               <div className="prose prose-slate prose-lg max-w-none text-slate-600 font-light leading-relaxed">
                  <p className="text-xl">
                     At AivonTech Enterprise, the privacy, security, and absolute sovereignty of your data constitute the foundational architecture of our operations. This comprehensive policy defines how we algorithmically construct our data pipelines, how your telemetry is collected, and the rigorous zero-trust mechanisms we employ.
                  </p>
               </div>
            </AnimatedSection>

            {/* Ingestion Section */}
            <AnimatedSection id="ingestion" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500",
               activeSection === 'ingestion' ? "border-[#00B4D8]/40 shadow-lg shadow-[#00B4D8]/5 translate-x-2" : "border-slate-100"
            )}>
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center"><Database className="w-6 h-6 text-blue-500" /></div>
                  <h3 className="text-3xl font-extrabold text-[#1A365D]">1. Information Collection & Ingestion</h3>
               </div>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed">
                  <p>
                     Our data ingestion protocols are designed to be extremely surgical; we actively collect only the telemetry strictly required to operate, secure, and hyper-scale your platform. The data we automatically collect generally encompasses routing IP addresses, browser architectural fingerprints, HTTP authentication logging tokens, and precise interaction heatmaps utilized to calculate UI/UX component load speeds.
                  </p>
                  <p>
                     Furthermore, interactions with our AI-driven Support Sentinels or automated Contact architecture may be persistently logged. All ingested strings are aggressively parsed and scrubbed of Personally Identifiable Information (PII) before being committed to our permanent machine learning training data-lakes.
                  </p>
               </div>
            </AnimatedSection>

            {/* Utilization Section */}
            <AnimatedSection id="utilization" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500",
               activeSection === 'utilization' ? "border-[#00B4D8]/40 shadow-lg shadow-[#00B4D8]/5 translate-x-2" : "border-slate-100"
            )}>
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center"><Eye className="w-6 h-6 text-purple-500" /></div>
                  <h3 className="text-3xl font-extrabold text-[#1A365D]">2. Operational Utilization of Data</h3>
               </div>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed">
                  <p>
                     The fundamental purpose of data aggregation at AivonTech is operational stability. Through constant ingestion of server load telemetrics, latency spike matrices, and edge-node performance vectors, we train our internal auto-scaling formulas to predict bandwidth requirements.
                  </p>
                  <p>
                     <strong>We absolutely reject the monetization paradigms favored by ubiquitous advertising platforms.</strong> Under no circumstances within any jurisdiction globally does AivonTech sell, lease, or rent your corporate data, architectural blueprints, or end-user telemetry matrices to algorithmic data brokers or market-makers.
                  </p>
               </div>
            </AnimatedSection>

            {/* Storage Section */}
            <AnimatedSection id="storage" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500 relative overflow-hidden",
               activeSection === 'storage' ? "border-emerald-500/40 shadow-lg shadow-emerald-500/5 translate-x-2" : "border-slate-100"
            )}>
               <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full blur-[100px] opacity-10 pointer-events-none"></div>
               <div className="flex items-center gap-4 mb-6 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center"><Lock className="w-6 h-6 text-emerald-500" /></div>
                  <h3 className="text-3xl font-extrabold text-[#1A365D]">3. Cryptographic Storage & Sovereign Transfer</h3>
               </div>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed relative z-10">
                  <p>
                     Because AivonTech develops globally borderless SaaS products, your associated data may route dynamically across various isolated container zones. Regardless of geographical placement, all persistent data is strictly encrypted at rest employing AES-256 block methodologies, while telemetry traversing our networks utilizes TLS 1.3 cryptographic handshakes exclusively. 
                  </p>
                  <p>
                     To actively comply with international frameworks like the Global Data Protection Regulation (GDPR) and the CCPA, AivonTech incorporates hardened Data Sovereignty parameters into our Enterprise architectures. Clients operating under strict national compliance scopes may natively restrict their data cluster processing to distinctly geofenced regional availability zones.
                  </p>
               </div>
            </AnimatedSection>

            {/* Zero Trust Section */}
            <AnimatedSection id="zero-trust" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500",
               activeSection === 'zero-trust' ? "border-[#00B4D8]/40 shadow-lg shadow-[#00B4D8]/5 translate-x-2" : "border-slate-100"
            )}>
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center"><ShieldCheck className="w-6 h-6 text-amber-500" /></div>
                  <h3 className="text-3xl font-extrabold text-[#1A365D]">4. Zero-Trust Access & Integrations</h3>
               </div>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed">
                  <p>
                     Internal accessibility protocols within the AivonTech engineering campus operate strictly on a verified Zero-Trust, Least-Privilege hierarchy. Human engineers cannot unilaterally query centralized client database nodes without explicit, localized, time-limited cryptographic tokens approved by upper management layer logging systems.
                  </p>
                  <p>
                     When integrating with mandatory third-party vendors, data transmission occurs unilaterally through strictly authenticated Webhook architectures or hardened GraphQL endpoints.
                  </p>
               </div>
            </AnimatedSection>

            {/* Sovereign Rights Section */}
            <AnimatedSection id="rights" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500",
               activeSection === 'rights' ? "border-[#1A365D]/40 shadow-lg shadow-[#1A365D]/10 translate-x-2 bg-slate-50" : "border-slate-100"
            )}>
               <h3 className="text-3xl font-extrabold text-[#1A365D] mb-6">5. Your Sovereign User Rights</h3>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed">
                  <p>
                     You retain absolute, unquestionable dominion over your data. At any given moment, your system administrators may execute an authenticated request via our primary communication endpoints to trigger an absolute data destruction matrix covering your endpoints and log structures. 
                  </p>
                  <p>
                     Because the cybersecurity and legal compliance landscape evolves at a hyper-rapid pace, AivonTech routinely patches this Privacy Policy without initiating manual notification cascades. Your continuous, uninterrupted utilization of AivonTech engineering platforms mathematically constitutes your agreement with these evolutionary changes.
                  </p>
               </div>
            </AnimatedSection>

         </div>
      </section>

    </div>
  );
}
