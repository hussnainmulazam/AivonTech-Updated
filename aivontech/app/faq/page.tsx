"use client";

import { useState } from "react";
import { AnimatedSection } from "@/components/animated-section";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { ChevronDown, HelpCircle, Search, ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

const faqCategories = [
  {
    title: "Engineering & Architecture",
    items: [
      {
        q: "Do you build monolithic structures or rely strictly on Microservices?",
        a: "While historically some use-cases justified monoliths, AivonTech almost exclusively builds scalable, decoupled microservice architectures for enterprise clients. By utilizing Docker containers orchestrated by Kubernetes, we ensure that an isolated failure in a rendering node won't crash your core database functions. Furthermore, microservices allow us to independently scale the exact logical components under stress—such as an AI inference layer—without wasting compute billing on scaling the entire application."
      },
      {
        q: "How do you handle zero-downtime database migrations?",
        a: "Database transformations at a massive scale require extreme precision. We utilize advanced Blue/Green deployment protocols coupled with dual-write ingestion techniques. This means that while migrating from a legacy SQL warehouse to a modern distributed PostgreSQL cluster, both databases are synchronized natively. Code transitions are mapped dynamically via load balancers so the live user base never experiences a 503 outage during the absolute transition phase."
      },
      {
        q: "What programming languages constitute your primary tech stack?",
        a: "We deploy the exact language parameters required to achieve the lowest latency for the specific task. The front-end ecosystems strictly utilize React/Next.js layered with Tailwind CSS and Framer Motion for pixel-perfect UX. Backend massive-throughput API systems are generally engineered in Go or Rust due to their incredible memory-safety and processing speeds. AI predictive modality integrations and deep learning matrix formulations are locked into Python utilizing PyTorch."
      }
    ]
  },
  {
    title: "Artificial Intelligence & Agents",
    items: [
      {
        q: "Are the AI models you build public or extremely private?",
        a: "Absolute corporate privacy is mandatory. When we fine-tune a Large Language Model (LLM) using your highly proprietary company data, we deploy it into a completely isolated, private Virtual Private Cloud (VPC) environment. The weights of the model and the vector embeddings generated from your data never interface with public models (like OpenAI's main ChatGPT engine). Your localized AI agent remains strictly your sovereign intellectual property."
      },
      {
        q: "How do you prevent AI 'Hallucinations' in enterprise apps?",
        a: "We heavily constrain predictive generation using strict Retrieval-Augmented Generation (RAG) paradigms. Before the model generates a text response, it queries a highly-dense local Vector Database completely loaded with verifiable, indexed corporate documentation. The model is algorithmically handcuffed to only compose answers utilizing this directly retrieved internal context. Furthermore, we implement secondary 'evaluator' AI supervisor models to cross-reference outputs against logic parameters."
      }
    ]
  },
  {
    title: "Pricing & Engagement Logistics",
    items: [
      {
        q: "How does AivonTech calculate compute billing?",
        a: "Our pricing structure is entirely transparent. For standard SaaS solutions, we offer flat-rate monthly retainers that aggressively cover server maintenance, security monitoring, and general SLA upkeep. However, for extremely volatile use cases (like generating millions of AI inference queries per day), compute billing is dynamically scaled exactly to AWS/GCP resource consumption without arbitrary third-party markup. You pay for precisely the energy and graphical processing your platform natively ingests."
      },
      {
        q: "Do you offer localized On-Premise deployments?",
        a: "Yes, definitively. While the vast majority of our global deployments leverage massive cloud infrastructure providers (AWS, GCP, Azure), certain defense, medical, or hyper-scale financial organizations require absolute 'bare metal' server ownership. AivonTech engineers are highly adept at architecting customized, secure On-Premise racks utilizing localized Kubernetes structures to guarantee data never leaves the physical parameters of a company's corporate headquarters."
      }
    ]
  }
];

export default function FAQPage() {
  const [openCategory, setOpenCategory] = useState<number>(0);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleAccordion = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  const handleCategorySwitch = (catIdx: number) => {
    setOpenCategory(catIdx);
    setOpenIndex(null);
  };

  // Natively filter if there's a search query
  const filteredCategories = faqCategories.map(cat => {
    if (!searchQuery) return cat;
    const filteredItems = cat.items.filter(item => 
      item.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.a.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return { ...cat, items: filteredItems };
  }).filter(cat => cat.items.length > 0);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans">
      
      {/* 1. Hero */}
      <section className="relative w-full border-b border-slate-200 bg-white overflow-hidden">
        <div className="absolute inset-0 bg-[#00B4D8]/[0.02] pointer-events-none"></div>
        <HeroHighlight containerClassName="py-32 md:py-40 px-6 lg:px-8 bg-transparent">
          <AnimatedSection className="max-w-4xl mx-auto relative z-10 text-center flex flex-col items-center">
             <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center text-blue-500 mb-8 shadow-sm">
                <HelpCircle className="w-8 h-8" />
             </div>
             <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold tracking-tight mb-8 text-[#1A365D] leading-[1.1]">
               Frequently Asked <Highlight className="text-white bg-gradient-to-r from-[#1A365D] to-[#00B4D8] rounded-2xl px-5 inline-block mt-4 lg:mt-0 shadow-lg shadow-[#00B4D8]/20">Questions</Highlight>
             </h1>
             <p className="mt-4 text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-light leading-relaxed">
               Comprehensive answers regarding our architectural formulas, AI models, security matrices, and deployment operations.
             </p>
             
             {/* Interactive Search */}
             <div className="mt-12 w-full max-w-xl relative">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask anything about our tech..." 
                  className="w-full h-16 rounded-full border-2 border-slate-200 pl-14 pr-6 focus:outline-none focus:border-[#00B4D8] focus:ring-4 focus:ring-[#00B4D8]/10 transition-all text-lg shadow-sm font-medium text-slate-700" 
                />
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
             </div>
          </AnimatedSection>
        </HeroHighlight>
      </section>

      {/* 2. Interactive Accordion Layout */}
      <section className="py-24 px-6 lg:px-8 relative z-10">
         <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-20 items-start">
            
            {/* Left Sidebar Categories */}
            <div className="w-full lg:w-1/3 flex flex-col gap-3 sticky top-32">
               <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 ml-4">Categories</h3>
               {faqCategories.map((cat, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleCategorySwitch(idx)}
                    className={cn(
                       "text-left px-6 py-4 rounded-2xl font-bold transition-all flex items-center justify-between border ring-offset-2",
                       openCategory === idx 
                         ? "bg-white text-[#1A365D] shadow-xl border-slate-100 ring-2 ring-[#00B4D8]/30 scale-105" 
                         : "bg-transparent text-slate-500 hover:bg-white hover:shadow-sm border-transparent hover:border-slate-200"
                    )}
                  >
                     {cat.title}
                     {openCategory === idx && <ArrowRight className="w-4 h-4 text-[#00B4D8]" />}
                  </button>
               ))}

               {/* Request help box */}
               <div className="mt-12 bg-gradient-to-br from-[#1A365D] to-[#0c1f3a] p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#00B4D8] rounded-full blur-[40px] opacity-40"></div>
                  <h4 className="text-xl font-bold mb-3">Still have questions?</h4>
                  <p className="text-[#BEE3F8] text-sm font-light leading-relaxed mb-6">
                    Our technical architects are available to deep-dive into your specific ecosystem requirements.
                  </p>
                  <Link href="/contact">
                    <button className="w-full py-4 bg-white text-[#1A365D] font-bold rounded-xl shadow-md hover:bg-slate-50 transition-colors">
                       Contact Engineering
                    </button>
                  </Link>
               </div>
            </div>

            {/* Right Side Accordion Render */}
            <div className="w-full lg:w-2/3">
               {filteredCategories.length === 0 ? (
                  <div className="bg-white border border-slate-100 rounded-3xl p-16 text-center shadow-sm">
                     <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                     <h3 className="text-2xl font-bold text-[#1A365D] mb-2">No algorithms found</h3>
                     <p className="text-slate-500 font-light">We couldn&apos;t find an answer matching your query. Try adjusting your search or contact support.</p>
                  </div>
               ) : (
                  <div className="flex flex-col gap-4">
                     {(searchQuery ? filteredCategories : [faqCategories[openCategory]]).map((cat, catIdx) => (
                        <div key={`cat-${catIdx}`} className="space-y-4">
                           {searchQuery && (
                              <h3 className="text-xl font-bold text-[#1A365D] mt-8 mb-4 tracking-tight border-b border-slate-200 pb-2">{cat.title}</h3>
                           )}
                           {cat.items.map((item, itemIdx) => {
                              // We use absolute indexing to handle open state efficiently
                              const absoluteIdx = catIdx * 100 + itemIdx;
                              const isOpen = openIndex === absoluteIdx;

                              return (
                                 <AnimatedSection key={itemIdx} delay={0.05 * itemIdx}>
                                    <div className={cn(
                                       "bg-white border transition-all duration-300 rounded-[1.5rem] overflow-hidden",
                                       isOpen ? "border-[#00B4D8]/30 shadow-xl" : "border-slate-200 hover:border-slate-300 shadow-sm"
                                    )}>
                                       <button 
                                          onClick={() => toggleAccordion(absoluteIdx)}
                                          className="w-full text-left px-8 py-6 flex items-center justify-between gap-6 focus:outline-none"
                                       >
                                          <span className={cn(
                                             "font-bold text-lg md:text-xl transition-colors", 
                                             isOpen ? "text-[#00B4D8]" : "text-[#1A365D]"
                                          )}>
                                             {item.q}
                                          </span>
                                          <div className={cn(
                                             "flex items-center justify-center w-8 h-8 rounded-full border transition-all duration-300 flex-shrink-0",
                                             isOpen ? "bg-[#00B4D8] border-[#00B4D8] text-white" : "bg-slate-50 border-slate-200 text-slate-400"
                                          )}>
                                             <ChevronDown className={cn("w-4 h-4 transition-transform duration-300", isOpen && "rotate-180")} />
                                          </div>
                                       </button>
                                       
                                       <AnimatePresence>
                                          {isOpen && (
                                             <motion.div 
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                             >
                                                <div className="px-8 pb-8 pt-0 text-slate-600 font-light leading-relaxed text-[16px]">
                                                   <div className="h-[1px] w-full bg-slate-100 mb-6"></div>
                                                   {item.a}
                                                </div>
                                             </motion.div>
                                          )}
                                       </AnimatePresence>
                                    </div>
                                 </AnimatedSection>
                              );
                           })}
                        </div>
                     ))}
                  </div>
               )}
            </div>

         </div>
      </section>

    </div>
  );
}
