"use client";

import { AnimatedSection } from "@/components/animated-section";
import { HeroHighlight } from "@/components/ui/hero-highlight";
import { 
  Mail, 
  PhoneCall, 
  Clock, 
  CheckCircle2, 
  Settings, 
  Globe2, 
  MessageSquare,
  ArrowRight,
  ShieldCheck,
  Zap
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { UserCheck } from "lucide-react";

export default function ContactPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [serviceNeeded, setServiceNeeded] = useState("");
  const [estimatedBudget, setEstimatedBudget] = useState("");
  const [message, setMessage] = useState("");
  const [websiteHp, setWebsiteHp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await api.contact.submit({
        full_name: fullName,
        email,
        phone: phone || undefined,
        company: company || undefined,
        service_needed: serviceNeeded,
        estimated_budget: estimatedBudget || undefined,
        message,
        website_hp: websiteHp || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Unable to send your inquiry right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const services = [
    "Mobile App Development",
    "Web App Development",
    "AI & Automation Solutions",
    "Agentic AI Systems",
    "IoT Solutions",
    "SaaS Products",
    "DevOps & Cloud Solutions",
    "Custom Software Solutions",
    "Cybersecurity & Data Protection",
    "UI/UX Design",
    "Digital Marketing",
    "Emerging Tech / R&D"
  ];

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans">
      
      {/* 1. HERO SECTION */}
      <section className="relative w-full border-b border-slate-100 bg-[#F8FAFC] overflow-hidden">
        {/* Antigravity Dotted Background matching Home */}
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-60"></div>
        
        <HeroHighlight containerClassName="py-24 md:py-32 px-6 lg:px-8 bg-transparent">
          <AnimatedSection className="max-w-6xl w-full mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-14">
            <div className="lg:col-span-6 text-left">
               <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A365D]/5 border border-[#1A365D]/10 text-[#00B4D8] font-bold tracking-[0.2em] uppercase text-xs mb-6">
                  <span className="w-2 h-2 rounded-full bg-[#00B4D8] animate-pulse"></span>
                  Contact AivonTech
               </span>
               <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 text-[#1A365D] leading-[1.12]">
                 Let&apos;s build the <br className="hidden sm:block"/>
                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1A365D] to-[#00B4D8]">future together.</span>
               </h1>
               <p className="mt-4 text-lg md:text-xl text-slate-500 max-w-xl font-light leading-relaxed">
                 Whether you need custom software architecture, AI automation, or a responsive web platform, reach our team directly at contact@aivontech.com or hussnainmulazam@gmail.com.
               </p>
            </div>
            <div className="lg:col-span-6 w-full relative aspect-[4/3]">
              <Image
                src="/images/services/contact-hero.jpg"
                alt="AivonTech engineering team collaborating near cloud servers"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover rounded-3xl shadow-[0_20px_60px_-15px_rgba(26,54,93,0.3)] border-4 border-white"
              />
              <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm p-3.5 rounded-2xl shadow-xl flex items-center gap-3 border border-slate-100">
                <div className="bg-[#00B4D8]/10 p-2.5 rounded-full text-[#00B4D8]">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#1A365D]">24-Hour Response</h4>
                  <p className="text-xs text-slate-500 font-medium">Depalpur, Okara HQ</p>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </HeroHighlight>
      </section>

      {/* 2. SPLIT CONTACT SECTION (Form + Info) */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
           
           {/* Trust Banner - Response Time */}
           <div className="w-full bg-[#1A365D] rounded-2xl p-6 md:p-8 mb-16 flex flex-col md:flex-row items-center justify-between shadow-lg relative overflow-hidden">
             <div className="absolute right-0 top-1/2 -translate-y-1/2 w-64 h-64 bg-[#00B4D8] opacity-20 blur-[80px] rounded-full pointer-events-none"></div>
             <div className="flex items-center gap-4 relative z-10 mb-4 md:mb-0">
                <div className="bg-white/10 p-3 rounded-xl border border-white/20 backdrop-blur-sm">
                   <Clock className="w-8 h-8 text-[#00B4D8]" />
                </div>
                <div>
                   <h3 className="text-white font-bold text-xl">Priority Handling</h3>
                   <p className="text-[#BEE3F8] font-light">We typically respond to enterprise inquiries within 24 hours.</p>
                </div>
             </div>
             <div className="flex items-center gap-6 relative z-10">
                <div className="flex flex-col items-center">
                   <div className="text-2xl font-extrabold text-white">100%</div>
                   <div className="text-[#8EACCD] text-xs uppercase tracking-widest font-bold">Confidentiality</div>
                </div>
                <div className="w-[1px] h-10 bg-white/20"></div>
                <div className="flex flex-col items-center">
                   <div className="text-2xl font-extrabold text-white">0</div>
                   <div className="text-[#8EACCD] text-xs uppercase tracking-widest font-bold">Obligations</div>
                </div>
             </div>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 lg:gap-20">
              
              {/* LEFT: Contact Form */}
              <div className="lg:col-span-3">
                 <div className="bg-white border border-slate-200 rounded-[2rem] p-8 md:p-12 shadow-[0_10px_40px_rgba(26,54,93,0.05)] relative overflow-hidden">
                    {/* Decorative form glass element */}
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#00B4D8]/5 rounded-full blur-3xl pointer-events-none"></div>
                    
                    <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A365D] mb-2 relative z-10">Start Your Project</h2>
                    <p className="text-slate-500 mb-10 font-light relative z-10">Fill out this secure form and our architectural team will reach out directly.</p>
                    
                    {submitted ? (
                      <AnimatedSection className="flex flex-col items-center justify-center text-center py-20">
                         <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle2 className="w-10 h-10 text-green-500" />
                         </div>
                         <h3 className="text-3xl font-extrabold text-[#1A365D] mb-4">Message Sent Successfully!</h3>
                         <p className="text-slate-600 font-light max-w-md mx-auto">
                           Thank you for reaching out. A highly technical representative from AivonTech will review your requirements and contact you within 24 hours.
                         </p>
                      </AnimatedSection>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                        <input
                          type="text"
                          name="website_hp"
                          value={websiteHp}
                          onChange={(e) => setWebsiteHp(e.target.value)}
                          tabIndex={-1}
                          autoComplete="off"
                          aria-hidden="true"
                          className="hidden"
                        />

                        {errorMessage && (
                          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {errorMessage}
                          </div>
                        )}

                        {/* Name & Email */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-2">
                             <label className="text-sm font-bold text-[#1A365D] tracking-wide block">Full Name <span className="text-[#00B4D8]">*</span></label>
                             <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jane Doe" className="w-full h-14 bg-[#F8FAFC] border border-slate-200 text-slate-800 rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-[#00B4D8] focus:border-transparent transition-all placeholder:text-slate-400 group hover:border-slate-300" />
                           </div>
                           <div className="space-y-2">
                             <label className="text-sm font-bold text-[#1A365D] tracking-wide block">Work Email <span className="text-[#00B4D8]">*</span></label>
                             <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@company.com" className="w-full h-14 bg-[#F8FAFC] border border-slate-200 text-slate-800 rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-[#00B4D8] focus:border-transparent transition-all placeholder:text-slate-400 hover:border-slate-300" />
                           </div>
                        </div>

                        {/* Phone & Company */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-2">
                             <label className="text-sm font-bold text-[#1A365D] tracking-wide block">Phone Number <span className="text-slate-400 font-normal text-xs">(Optional)</span></label>
                             <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+92 370 4570873" className="w-full h-14 bg-[#F8FAFC] border border-slate-200 text-slate-800 rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-[#00B4D8] focus:border-transparent transition-all placeholder:text-slate-400 hover:border-slate-300" />
                           </div>
                           <div className="space-y-2">
                             <label className="text-sm font-bold text-[#1A365D] tracking-wide block">Company Name <span className="text-slate-400 font-normal text-xs">(Optional)</span></label>
                             <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Your Company Name" className="w-full h-14 bg-[#F8FAFC] border border-slate-200 text-slate-800 rounded-xl px-4 focus:outline-none focus:ring-2 focus:ring-[#00B4D8] focus:border-transparent transition-all placeholder:text-slate-400 hover:border-slate-300" />
                           </div>
                        </div>

                        {/* Dropdowns */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-2">
                             <label className="text-sm font-bold text-[#1A365D] tracking-wide block">Primary Service Needed <span className="text-[#00B4D8]">*</span></label>
                             <div className="relative">
                               <select required value={serviceNeeded} onChange={(e) => setServiceNeeded(e.target.value)} className="w-full h-14 bg-[#F8FAFC] border border-slate-200 text-slate-800 rounded-xl px-4 appearance-none focus:outline-none focus:ring-2 focus:ring-[#00B4D8] focus:border-transparent transition-all hover:border-slate-300">
                                 <option value="" disabled className="text-slate-400">Select a specialized service</option>
                                 {services.map((service, idx) => (
                                   <option key={idx} value={service}>{service}</option>
                                 ))}
                               </select>
                               <Settings className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                             </div>
                           </div>
                           <div className="space-y-2">
                             <label className="text-sm font-bold text-[#1A365D] tracking-wide block">Estimated Budget <span className="text-slate-400 font-normal text-xs">(Optional)</span></label>
                             <select value={estimatedBudget} onChange={(e) => setEstimatedBudget(e.target.value)} className="w-full h-14 bg-[#F8FAFC] border border-slate-200 text-slate-800 rounded-xl px-4 appearance-none focus:outline-none focus:ring-2 focus:ring-[#00B4D8] focus:border-transparent transition-all hover:border-slate-300">
                               <option value="" disabled>Select a budget range</option>
                               <option value="< $10,000">Less than $10,000</option>
                               <option value="$10k - $50k">$10,000 - $50,000</option>
                               <option value="$50k - $100k">$50,000 - $100,000</option>
                               <option value="$100k - $250k">$100,000 - $250,000</option>
                               <option value="$250k+">More than $250,000</option>
                             </select>
                           </div>
                        </div>

                        {/* Message */}
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-[#1A365D] tracking-wide block">Project Details <span className="text-[#00B4D8]">*</span></label>
                          <textarea required rows={5} minLength={10} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us about the massive scalability issue you want to solve..." className="w-full bg-[#F8FAFC] border border-slate-200 text-slate-800 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-[#00B4D8] focus:border-transparent transition-all resize-none placeholder:text-slate-400 hover:border-slate-300"></textarea>
                        </div>

                        {/* Submit CTA */}
                        <button 
                          type="submit" 
                          disabled={isSubmitting}
                          className="w-full h-16 bg-[#1A365D] hover:bg-[#0c1f3a] text-white font-bold rounded-xl text-lg transition-all flex justify-center items-center gap-3 shadow-lg hover:shadow-[0_10px_30px_rgba(26,54,93,0.2)] hover:-translate-y-1 relative overflow-hidden group disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                        >
                           <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00B4D8]/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                           {isSubmitting ? (
                             <>Processing Secure Request <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span></>
                           ) : (
                             <>Send Secure Message <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></>
                           )}
                        </button>
                        <p className="text-xs text-center text-slate-500 font-light mt-4">
                          By submitting this form, you agree to our strict enterprise confidentiality terms and data protection policies.
                        </p>
                      </form>
                    )}
                 </div>
              </div>

              {/* RIGHT: Contact Information & Why Us */}
              <div className="lg:col-span-2 space-y-12">
                 
                 {/* Quick Contact Info */}
                 <div className="bg-[#F8FAFC] border border-slate-200 rounded-[2rem] p-8 md:p-10 shadow-sm relative">
                    <h3 className="text-2xl font-extrabold text-[#1A365D] mb-8">Direct Access</h3>
                    
                    <div className="space-y-8">
                       <div className="flex items-start gap-5 group">
                          <div className="w-14 h-14 bg-white border border-slate-200 shadow-[0_5px_15px_rgba(26,54,93,0.05)] rounded-2xl flex items-center justify-center text-[#1A365D] group-hover:bg-[#00B4D8] group-hover:text-white transition-colors duration-300 group-hover:-translate-y-1 shrink-0">
                             <Mail className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Company Email</p>
                            <a href="mailto:contact@aivontech.com" className="text-lg font-bold text-[#1A365D] hover:text-[#00B4D8] transition-colors">contact@aivontech.com</a>
                          </div>
                       </div>

                       <div className="flex items-start gap-5 group">
                          <div className="w-14 h-14 bg-white border border-slate-200 shadow-[0_5px_15px_rgba(26,54,93,0.05)] rounded-2xl flex items-center justify-center text-[#1A365D] group-hover:bg-[#00B4D8] group-hover:text-white transition-colors duration-300 group-hover:-translate-y-1 shrink-0">
                             <UserCheck className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">CEO Direct Email (Hussnain Mulazam)</p>
                            <a href="mailto:hussnainmulazam@gmail.com" className="text-lg font-bold text-[#1A365D] hover:text-[#00B4D8] transition-colors break-all">hussnainmulazam@gmail.com</a>
                          </div>
                       </div>
                       
                       <div className="flex items-start gap-5 group">
                          <div className="w-14 h-14 bg-white border border-slate-200 shadow-[0_5px_15px_rgba(26,54,93,0.05)] rounded-2xl flex items-center justify-center text-[#1A365D] group-hover:bg-[#00B4D8] group-hover:text-white transition-colors duration-300 group-hover:-translate-y-1 shrink-0">
                             <PhoneCall className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Phone / WhatsApp</p>
                            <a href="tel:+923704570873" className="text-lg font-bold text-[#1A365D] hover:text-[#00B4D8] transition-colors">03704570873 (+92 370 4570873)</a>
                          </div>
                       </div>
                       
                       <div className="flex items-start gap-5 group">
                          <div className="w-14 h-14 bg-white border border-slate-200 shadow-[0_5px_15px_rgba(26,54,93,0.05)] rounded-2xl flex items-center justify-center text-[#1A365D] group-hover:bg-[#00B4D8] group-hover:text-white transition-colors duration-300 group-hover:-translate-y-1 shrink-0">
                             <Globe2 className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Office Address</p>
                            <p className="text-lg font-bold text-[#1A365D]">Depalpur, Okara, Pakistan</p>
                            <span className="inline-flex items-center gap-1.5 mt-1 bg-green-50 text-green-600 text-xs font-bold px-2 py-1 rounded-sm border border-green-200">
                               <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Serving clients globally
                            </span>
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Why Partner With Us */}
                 <div className="px-4">
                    <h3 className="text-xl font-extrabold text-[#1A365D] mb-6 border-b border-slate-100 pb-4">Why Partner With Us?</h3>
                    <ul className="space-y-5">
                       <li className="flex items-start gap-4">
                          <div className="mt-1 bg-[#1A365D]/5 p-1 rounded-full text-[#00B4D8]"><ShieldCheck className="w-5 h-5" /></div>
                          <div>
                             <h4 className="text-slate-800 font-bold mb-1">Elite Architect Team</h4>
                             <p className="text-slate-500 text-sm font-light">Senior engineers building universally scalable and fully secure platforms.</p>
                          </div>
                       </li>
                       <li className="flex items-start gap-4">
                          <div className="mt-1 bg-[#1A365D]/5 p-1 rounded-full text-[#00B4D8]"><Zap className="w-5 h-5" /></div>
                          <div>
                             <h4 className="text-slate-800 font-bold mb-1">Extreme Velocity</h4>
                             <p className="text-slate-500 text-sm font-light">Rapid communication lines mapped with agile, high-speed delivery cycles.</p>
                          </div>
                       </li>
                       <li className="flex items-start gap-4">
                          <div className="mt-1 bg-[#1A365D]/5 p-1 rounded-full text-[#00B4D8]"><CheckCircle2 className="w-5 h-5" /></div>
                          <div>
                             <h4 className="text-slate-800 font-bold mb-1">Client-Focused Dedication</h4>
                             <p className="text-slate-500 text-sm font-light">Complete dedication to generating hyper-profitable business outcomes.</p>
                          </div>
                       </li>
                    </ul>
                 </div>

              </div>

           </div>
        </div>
      </section>
      
    </div>
  );
}
