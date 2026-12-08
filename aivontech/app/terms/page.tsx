"use client";

import { useState, useEffect } from "react";
import { Scale, FileText, ShieldAlert, Code, Globe, Zap, AlertTriangle } from "lucide-react";
import { AnimatedSection } from "@/components/animated-section";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";

const sections = [
  { id: "services", title: "1. Algorithmic Provision of Services", icon: Zap },
  { id: "ip", title: "2. Intellectual Property & Code Sovereignty", icon: Code },
  { id: "financial", title: "3. Financial Commitments & Compute", icon: Globe },
  { id: "acceptable", title: "4. Zero-Tolerance Acceptable Use", icon: ShieldAlert },
  { id: "liability", title: "5. Limitation of Liability", icon: AlertTriangle }
];

export default function TermsPage() {
  const [activeSection, setActiveSection] = useState(sections[0].id);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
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
        <div className="absolute top-0 right-1/2 translate-x-1/2 w-full max-w-4xl h-[400px] bg-indigo-500 rounded-full blur-[150px] opacity-20 pointer-events-none"></div>

        <AnimatedSection className="max-w-4xl mx-auto text-center relative z-10 flex flex-col items-center">
           <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(99,102,241,0.3)] backdrop-blur-md hover:scale-110 transition-transform duration-500">
              <Scale className="w-10 h-10 text-indigo-400" />
           </div>
           <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight mb-6 tracking-tighter">
              Terms of <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-200">Service.</span>
           </h1>
           <p className="text-[#BEE3F8] text-lg md:text-xl font-light max-w-2xl leading-relaxed">
              Legally binding infrastructure constraints governing the utilization of AivonTech&apos;s massive computing ecosystems and algorithms.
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
               <h4 className="text-xs font-black uppercase tracking-widest text-[#1A365D] mb-6 pl-4 border-l-4 border-indigo-400">Sections</h4>
               <ul className="space-y-2">
                 {sections.map((sec) => (
                    <li key={sec.id}>
                       <button 
                         onClick={() => scrollTo(sec.id)}
                         className={cn(
                            "w-full text-left px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm flex items-center gap-3",
                            activeSection === sec.id 
                               ? "bg-indigo-50 text-indigo-600 font-bold shadow-sm" 
                               : "text-slate-500 hover:bg-slate-50 hover:text-[#1A365D]"
                         )}
                       >
                         <sec.icon className={cn("w-4 h-4", activeSection === sec.id ? "text-indigo-500" : "text-slate-400")} />
                         <span className="line-clamp-1">{sec.title.split(" ").slice(1).join(" ")}</span>
                       </button>
                    </li>
                 ))}
               </ul>
               
               <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                 <div className="w-10 h-10 bg-white shadow-sm rounded-full flex items-center justify-center shrink-0">
                   <FileText className="w-4 h-4 text-[#1A365D]" />
                 </div>
                 <div className="overflow-hidden">
                   <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Legal Contact</p>
                   <a href="mailto:contact@aivontech.com" className="text-xs font-bold text-indigo-500 hover:underline truncate block">contact@aivontech.com</a>
                 </div>
               </div>
            </div>
         </div>

         {/* Right: Glassmorphism Glowing Prose Articles */}
         <div className="w-full lg:w-3/4 flex flex-col gap-12">
            
            <AnimatedSection>
               <div className="prose prose-slate prose-lg max-w-none text-slate-600 font-light leading-relaxed">
                  <p className="text-xl">
                     These Terms of Service (&quot;Terms&quot;) constitute a legally binding corporate agreement engineered between yourself and AivonTech Enterprise. By deliberately accessing our digital ecosystems, contracting out high-end AI or architectural engineering frameworks, or authenticating via our API portals, you acknowledge your absolute comprehension and compliance.
                  </p>
               </div>
            </AnimatedSection>

            {/* Services Section */}
            <AnimatedSection id="services" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500",
               activeSection === 'services' ? "border-indigo-400 shadow-lg shadow-indigo-500/5 translate-x-2" : "border-slate-100"
            )}>
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center"><Zap className="w-6 h-6 text-indigo-500" /></div>
                  <h3 className="text-3xl font-extrabold text-[#1A365D]">1. Provision of Services</h3>
               </div>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed">
                  <p>
                     AivonTech reserves the absolute right to perpetually modify, deprecate, or utterly overhaul any facet of our SaaS platforms, deployed software modules, or algorithmic agent behaviors without prior corporate notification. We guarantee functional throughput, not structural stagnancy.
                  </p>
                  <p>
                     When utilizing our massive-scale cloud deployment features, you agree to immediately refrain from weaponizing the compute nodes. The intentional deployment of cryptographic mining algorithms, DDoS botnets, or bypassing automated rate-limiting ingress proxies will trigger an instantaneous, non-refundable termination of your enterprise contract.
                  </p>
               </div>
            </AnimatedSection>

            {/* IP Section */}
            <AnimatedSection id="ip" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500",
               activeSection === 'ip' ? "border-sky-400 shadow-lg shadow-sky-500/5 translate-x-2" : "border-slate-100"
            )}>
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center"><Code className="w-6 h-6 text-sky-500" /></div>
                  <h3 className="text-3xl font-extrabold text-[#1A365D]">2. Intellectual Property Sovereignty</h3>
               </div>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed">
                  <p>
                     Unless specifically overridden by a bespoke Enterprise Development Contract signed physically by executive leadership, AivonTech perpetually retains sole sovereign ownership over all base infrastructural codebase, proprietary machine learning models, deployment scripts, and internal UI/UX component libraries utilized to construct your platform.
                  </p>
                  <p>
                     Conversely, the data you push through our systems, the specific fine-tuning weights applied to the Large Language Models restricted to your tenant, and your unique corporate branding vectors remain your absolute, undisputed intellectual property.
                  </p>
               </div>
            </AnimatedSection>

            {/* Financial Section */}
            <AnimatedSection id="financial" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500 relative overflow-hidden",
               activeSection === 'financial' ? "border-emerald-500/40 shadow-lg shadow-emerald-500/5 translate-x-2" : "border-slate-100"
            )}>
               <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full blur-[100px] opacity-10 pointer-events-none"></div>
               <div className="flex items-center gap-4 mb-6 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center"><Globe className="w-6 h-6 text-emerald-500" /></div>
                  <h3 className="text-3xl font-extrabold text-[#1A365D]">3. Financial Commitments</h3>
               </div>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed relative z-10">
                  <p>
                     AivonTech utilizes dynamic compute billing mechanisms alongside established flat-hierarchy monthly retainers. You explicitly authorize AivonTech to automatically process these compounded equations via your registered financial clearing methods at the completion of standard thirty-day cycles.
                  </p>
                  <p>
                     In the event of a payment processor failure, AivonTech&apos;s automated systems will trigger a graceful degradation of your services. Your databases will be locked into a read-only suspended animation phase, and your API ingress pipelines will return standard HTTP 402 Payment Required headers.
                  </p>
               </div>
            </AnimatedSection>

            {/* Acceptable Use Section */}
            <AnimatedSection id="acceptable" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500",
               activeSection === 'acceptable' ? "border-rose-400 shadow-lg shadow-rose-500/5 translate-x-2" : "border-slate-100"
            )}>
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center"><ShieldAlert className="w-6 h-6 text-rose-500" /></div>
                  <h3 className="text-3xl font-extrabold text-[#1A365D]">4. Zero-Tolerance Acceptable Use</h3>
               </div>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed">
                  <p>
                     Our extremely robust server infrastructure cannot be utilized to host, transmit, or compute highly illegal parameters. Transmitting malicious zero-day exploits through our API funnels, hosting stolen materials, or attempting to brute-force reverse-engineer our machine learning security perimeters represents a catastrophic breach of this agreement.
                  </p>
               </div>
            </AnimatedSection>

            {/* Liability Section */}
            <AnimatedSection id="liability" className={cn(
               "bg-white p-8 md:p-12 border rounded-[2rem] shadow-sm transition-all duration-500",
               activeSection === 'liability' ? "border-amber-400 shadow-lg shadow-amber-500/5 translate-x-2 bg-slate-50" : "border-slate-100"
            )}>
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center"><AlertTriangle className="w-6 h-6 text-amber-500" /></div>
                  <h3 className="text-3xl font-extrabold text-[#1A365D]">5. Limitation of Liability</h3>
               </div>
               <div className="prose prose-slate max-w-none text-slate-600 font-light leading-relaxed">
                  <p>
                     While AivonTech prides itself on crafting impregnable, ultra-reliable codebases utilizing languages like Rust and Go, software architecture inherently contains chaotic, unpredictable vectors. To the absolute maximum threshold permitted by international commercial law, AivonTech shall not be held liable for catastrophic, indirect, algorithmic, or punitive damages resulting inherently from a sudden flaw in the system.
                  </p>
                  <p>
                     This architectural constitution shall be governed, interpreted, and fiercely enforced strictly under the laws residing in the jurisdiction where AivonTech&apos;s global headquarters are legally situated, blatantly disregarding any conflicts of legal principles.
                  </p>
               </div>
            </AnimatedSection>

         </div>
      </section>

    </div>
  );
}
