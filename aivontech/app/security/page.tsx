"use client";

import { AnimatedSection } from "@/components/animated-section";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { Shield, ShieldAlert, Lock, Fingerprint, Database, Code } from "lucide-react";
import { Logo } from "@/components/Logo";

const protocols = [
  {
    title: "Zero-Trust Architecture",
    icon: Shield,
    desc: "Strict 'never trust, always verify' methodologies enforced natively across all microservices via eBPF protocols."
  },
  {
    title: "AES-256 Native Encryption",
    icon: Lock,
    desc: "All data is heavily encrypted at rest using isolated hardware security modules and in transit via TLS 1.3."
  },
  {
    title: "Dynamic IAM RBAC",
    icon: Fingerprint,
    desc: "Granular multi-tenant Identity and Access Management enforcing least-privilege scaling and OAuth 2.1 specifications."
  },
  {
    title: "Real-Time AI Sentinels",
    icon: ShieldAlert,
    desc: "Intelligent threat detection agents constantly surveying the virtual private cloud for algorithmic anomalies and DDoS vectors."
  },
  {
    title: "Compliance-Ready Practices",
    icon: Database,
    desc: "Structured audit trails, input validation, and encrypted storage designed to align with GDPR and HIPAA requirements."
  },
  {
    title: "Static Application Security",
    icon: Code,
    desc: "Relentless SAST and DAST pipelines executed at every CI/CD commit stage to obliterate zero-day vulnerabilities."
  }
];

export default function SecurityPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#020617] text-white font-sans selection:bg-[#00B4D8]/30">
      {/* 1. Hero */}
      <section className="relative w-full border-b border-white/5 overflow-hidden">
        {/* Advanced Radar Rings Effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#00B4D8]/20 rounded-full blur-[150px] opacity-20 pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-[#00B4D8]/30 rounded-full animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite] pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-[#00B4D8]/10 rounded-full animate-[ping_6s_cubic-bezier(0,0,0.2,1)_infinite] pointer-events-none delay-700"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] border border-[#00B4D8]/5 rounded-full pointer-events-none"></div>

        <HeroHighlight containerClassName="py-32 md:py-48 px-6 lg:px-8 bg-transparent">
          <AnimatedSection className="max-w-4xl mx-auto relative z-10 text-center">
             <Logo variant="white" className="h-8 w-auto mx-auto mb-6 rounded-lg" />
             <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00B4D8]/10 border border-[#00B4D8]/20 text-[#00B4D8] font-bold tracking-[0.2em] uppercase text-xs mb-8">
               <Shield className="w-4 h-4" /> Global Security Infrastructure
             </span>
             <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold tracking-tight mb-8 text-white leading-[1.1]">
               Uncompromising <br className="hidden md:block"/>
               <Highlight className="text-[#020617] bg-[#00B4D8] rounded-2xl px-5 inline-block mt-4 md:mt-0 xl:mt-4 shadow-[0_0_40px_rgba(0,180,216,0.5)]">Data Protection.</Highlight>
             </h1>
             <p className="mt-8 text-lg md:text-xl text-slate-400 max-w-2xl mx-auto font-light leading-relaxed">
               We architect absolute resilience. Discover how AivonTech physically and digitally fortifies massive enterprise logic against sophisticated global threat vectors.
             </p>
          </AnimatedSection>
        </HeroHighlight>
      </section>

      {/* 2. Key Protocols Grid */}
      <section className="py-24 relative z-10 border-b border-white/5">
         <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <AnimatedSection className="mb-16">
               <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-white">The Defense Matrix</h2>
               <p className="text-lg text-slate-400 font-light max-w-2xl">A multi-layered, paranoid approach to securing application layers, infrastructure, and user identities.</p>
            </AnimatedSection>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {protocols.map((protocol, i) => (
                  <AnimatedSection key={i} delay={0.1 * i} className="bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] hover:border-[#00B4D8]/40 transition-all duration-300 rounded-[1.5rem] p-8 group">
                     <div className="w-12 h-12 bg-white/[0.05] rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#00B4D8]/20 group-hover:scale-110 transition-all border border-white/5">
                        <protocol.icon className="w-6 h-6 text-[#00B4D8]" />
                     </div>
                     <h3 className="text-xl font-bold text-white mb-3 tracking-tight">{protocol.title}</h3>
                     <p className="text-slate-400 font-light leading-relaxed text-sm md:text-base">{protocol.desc}</p>
                  </AnimatedSection>
               ))}
            </div>
         </div>
      </section>

      {/* 3. Deep Dive Enterprise Value Analysis (10 Paragraph requirement) */}
      <section className="py-24 bg-black/20">
         <div className="max-w-4xl mx-auto px-6 lg:px-8">
            <AnimatedSection className="mb-12">
               <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-xl bg-[#00B4D8]/10 flex items-center justify-center border border-[#00B4D8]/20"><ShieldAlert className="w-6 h-6 text-[#00B4D8]" /></div>
                  <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">Security Architecture Overview</h2>
               </div>
               
               <div className="prose prose-invert prose-lg max-w-none text-slate-400 font-light leading-relaxed space-y-6 prose-headings:text-white prose-a:text-[#00B4D8]">
                  <p>
                     In the modern era of state-sponsored cyber warfare and automated adversarial AI scripts, perimeter-based security is effectively obsolete. The assumption that internal network actors are implicitly safe has resulted in catastrophic enterprise data breaches worldwide. At AivonTech, our core engineering philosophy revolves natively around an absolute Zero-Trust Architecture. Every single API request, internal microservice call, and database query is cryptographically authenticated, authorized, and logged, regardless of its origin within our Virtual Private Clouds.
                  </p>
                  <p>
                     Data encryption forms the hardened baseline of our defense capabilities. All data resting within our clustered PostgreSQL databases, massively scalable S3 blob buckets, and Redis caching layers is obfuscated leveraging AES-256 block ciphers. This encryption is managed strictly by Hardware Security Modules (HSMs) ensuring that cryptographic keys are systematically rotated and physically isolated from the application logic layers, neutralizing lateral memory-scraping attacks.
                  </p>
                  <p>
                     In-transit data flows are equally fortified. We strictly enforce Transport Layer Security (TLS) 1.3 across all edge load balancers. We absolutely disable legacy cipher suites and downgrade-attack vectors. Furthermore, internal container-to-container communication within our Kubernetes arrays is wrapped within an encrypted highly-performant service mesh (e.g., Istio or linkerd). This micro-segmented mesh prevents any compromised container from observing the telemetry or payload of its peers.
                  </p>
                  <p>
                     Identity and Access Management (IAM) is central to mitigating human-factor vulnerabilities. AivonTech implements rigorous Role-Based Access Control (RBAC) schemas coupled intimately with mandatory Multi-Factor Authentication (MFA) utilizing hardware tokens. By defaulting to a paradigm of least-privilege, engineers and automated services are granted only the precise permissions required to execute a targeted function. These permissions operate on a time-to-live (TTL) paradigm, instantly expiring after the task concludes to prevent privilege lingering.
                  </p>
                  <p>
                     Our vulnerability management pipelines are ruthless and highly automated. During the CI/CD integration process, every commit pushed to our version control systems is instantaneously analyzed. Static Application Security Testing (SAST) tools parse the bare syntax for severe software flaws, while Software Composition Analysis (SCA) trackers ensure that no third-party NPM or Python dependency incorporates known Common Vulnerabilities and Exposures (CVEs) into the master build path.
                  </p>
                  <p>
                     Post-deployment, our sentinels do not sleep. Dynamic Application Security Testing (DAST) constantly interacts with the live staging endpoints, fuzzing API limits to map unexpected breaking points. Meanwhile, sophisticated Artificial Intelligence threat-detection models continuously ingest the raw AWS CloudTrail or GCP Audit logs, looking for anomalous behavioral patterns. If a developer account suddenly attempts to access huge repositories of data outside their usual geofence, the AI automatically revokes their session token and alerts our Security Operations Center (SOC).
                  </p>
                  <p>
                     Incident Response at AivonTech operates on automated battle-plans. Should an anomaly trigger a critical threshold, automated SOAR (Security Orchestration, Automation, and Response) playbooks instantly isolate the implicated Kubernetes pods, severing their external connections without crashing the overall web application routing. This contains the blast radius instantaneously, giving human engineers the forensic time necessary to assess the threat vector safely.
                  </p>
                  <p>
                     Compliance and privacy readiness are designed from day one. We configure structured access logs, encrypted storage, least-privilege IAM permissions, and clear data retention policies so regulated teams can meet GDPR and HIPAA operational controls cleanly.
                  </p>
                  <p>
                     Ultimately, security cannot operate as a massive wall of friction that halts development velocity. By baking DevSecOps directly into the architectural blueprints, automating the cryptographic constraints, and leveraging AI models to track anomalous payloads, AivonTech crafts ecosystems that represent the zenith of both computational speed and impregnable stability.
                  </p>
               </div>
            </AnimatedSection>
         </div>
      </section>

    </div>
  );
}
