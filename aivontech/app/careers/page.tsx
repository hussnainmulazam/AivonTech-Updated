"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AnimatedSection } from "@/components/animated-section";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { api, ApiError, type JobPosting } from "@/lib/api";
import { 
  ArrowRight, 
  Laptop, 
  Heart, 
  GraduationCap, 
  Clock, 
  Globe, 
  Building2,
  Cpu,
  Users,
  Briefcase,
  Trophy,
  CheckCircle2,
  X,
  UploadCloud,
  FileText,
  Send,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

// --- Data ---
const perks = [
  {
    title: "Remote Work Flexibility",
    description: "Work from anywhere in the world. We value outcomes over hours and office presence.",
    icon: Globe,
    color: "text-blue-500",
    bg: "bg-blue-500/10"
  },
  {
    title: "Competitive Salary & Equity",
    description: "Top-tier compensation packages including generous stock options for all full-time team members.",
    icon: Building2,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10"
  },
  {
    title: "Comprehensive Health",
    description: "Premium medical, dental, and vision coverage for you and your dependents.",
    icon: Heart,
    color: "text-rose-500",
    bg: "bg-rose-500/10"
  },
  {
    title: "Learning Budget",
    description: "Annual stipend for courses, conferences, books, and continuous professional development.",
    icon: GraduationCap,
    color: "text-purple-500",
    bg: "bg-purple-500/10"
  },
  {
    title: "Flexible Hours",
    description: "Build a schedule that works for your life. We support async work environments heavily.",
    icon: Clock,
    color: "text-amber-500",
    bg: "bg-amber-500/10"
  },
  {
    title: "Top-Notch Equipment",
    description: "Your choice of a top-spec MacBook Pro or PC, plus a generous home office setup stipend.",
    icon: Laptop,
    color: "text-cyan-500",
    bg: "bg-cyan-500/10"
  }
];

const jobs = [
  {
    id: 1,
    title: "Lead AI Engineer",
    department: "Engineering",
    location: "Remote",
    type: "Full-Time",
    description: "Drive the architecture of our core LLM integration systems and scalable machine learning infrastructure.",
    requirements: [
      "5+ years of experience in Software Engineering, with a focus on AI/ML.",
      "Deep expertise in Python, PyTorch, or TensorFlow.",
      "Experience optimizing, fine-tuning, and deploying Large Language Models (LLMs) in production.",
      "Strong understanding of vector databases, embeddings, and RAG architectures."
    ],
    responsibilities: [
      "Lead the design and development of advanced agentic autonomous systems.",
      "Collaborate with the Product team to integrate intelligent features into our core SaaS platforms.",
      "Mentor and guide junior engineers in best practices for AI deployment.",
      "Ensure robust scalability, low-latency inferencing, and high availability of model endpoints."
    ]
  },
  {
    id: 2,
    title: "Senior Full Stack App Developer",
    department: "Engineering",
    location: "Remote (EU/US)",
    type: "Full-Time",
    description: "Build robust, high-performance web applications using Next.js, React, and Python microservices.",
    requirements: [
      "5+ years of experience building modern, full-stack web applications.",
      "Deep expertise in Next.js (App Router), React, and TypeScript.",
      "Strong experience developing and integrating robust RESTful and GraphQL APIs.",
      "Familiarity with Tailwind CSS, Framer Motion, and Aceternity UI frameworks."
    ],
    responsibilities: [
      "Develop end-to-end features for large scale enterprise software systems.",
      "Ensure extreme pixel-perfection and high-fidelity animations on client-side interfaces.",
      "Architect and optimize high-throughput server backends.",
      "Review code, participate in sprint planning, and drive engineering excellence."
    ]
  },
  {
    id: 3,
    title: "Product Designer (UI/UX)",
    department: "Design",
    location: "Onsite / Hybrid",
    type: "Full-Time",
    description: "Craft beautiful, intuitive SaaS interfaces and highly engaging interactive user journeys.",
    requirements: [
      "4+ years of experience designing complex web apps and B2B SaaS platforms.",
      "Incredible portfolio demonstrating high-end visual design and interaction details.",
      "Expertise in Figma, including components, variants, and auto-layout manipulation.",
      "Strong understanding of CSS capabilities and modern web constraints."
    ],
    responsibilities: [
      "Translate highly technical workflows into smooth, beautiful, frictionless user experiences.",
      "Collaborate seamlessly with frontend engineers to bring your designs to life.",
      "Build and maintain a scalable design system for enterprise application tiers.",
      "Conduct user research and iterate relentlessly based on product analytics."
    ]
  },
  {
    id: 4,
    title: "DevOps & Cloud Architect",
    department: "Infrastructure",
    location: "Remote",
    type: "Full-Time",
    description: "Design and maintain highly secure, resilient cloud environments spanning AWS and GCP.",
    requirements: [
      "6+ years experience managing highly complex cloud environments (AWS/GCP/Azure).",
      "Expertise in Kubernetes (EKS/GKE), Docker, and container orchestration.",
      "Strong background in Terraform, Pulumi, or other Infrastructure as Code paradigms.",
      "Excellent scripting capabilities (Python, Bash, or Go)."
    ],
    responsibilities: [
      "Design zero-downtime deployment pipelines for microservice arrays.",
      "Ensure robust cybersecurity, IAM policies, and infrastructure hardening.",
      "Monitor global system health and optimize enterprise-tier compute spending.",
      "Respond to infrastructure incidents and create foolproof auto-recovery systems."
    ]
  },
  {
    id: 5,
    title: "Software Engineering Intern",
    department: "Engineering",
    location: "Remote",
    type: "Internship",
    description: "Join us this summer to contribute to real-world impactful enterprise applications and scale.",
    requirements: [
      "Currently pursuing a BS/MS in Computer Science or a related technical field.",
      "Strong understanding of fundamental computer science concepts (Data Structures, Algorithms).",
      "Familiarity with React or Node.js through personal or academic projects.",
      "High agency and an intense passion for learning modern technologies quickly."
    ],
    responsibilities: [
      "Write, test, and deploy code for active internal products or client-facing features.",
      "Work closely with a dedicated mentor to improve architecture skills.",
      "Participate actively in code reviews and agile rituals.",
      "Deliver an end-to-end capstone project by the end of your internship."
    ]
  }
];

const processSteps = [
  { step: "01", title: "Application Review", desc: "Submit your resume. Our team thoroughly reviews applications to find strong alignments with our company goals." },
  { step: "02", title: "Initial Screen", desc: "A brief cultural and high-level technical chat with our hiring manager to ensure mutual fit." },
  { step: "03", title: "Technical Assessment", desc: "A take-home challenge or a collaborative pair-programming session focused on real-world engineering." },
  { step: "04", title: "Final Interview & Offer", desc: "Meet the founders and leadership team. If it's a match, we extend an offer quickly." }
];

// --- Components ---

type CareerJob = Omit<JobPosting, "id" | "employment_type" | "is_active"> & {
  id: string | number;
  employment_type?: string;
  type?: string;
  is_active?: boolean;
};

const JobCard = ({ job, onClick }: { job: CareerJob; onClick: () => void }) => (
  <div onClick={onClick} className="group cursor-pointer relative bg-white border border-slate-200 hover:border-[#00B4D8]/50 p-8 rounded-[1.5rem] shadow-sm hover:shadow-2xl hover:shadow-[#00B4D8]/10 transition-all duration-500 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#00B4D8]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
    
    <div className="flex-1 relative z-10">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-full group-hover:bg-[#00B4D8]/10 group-hover:text-[#00B4D8] transition-colors">
          {job.department}
        </span>
        <span className="flex items-center gap-1.5 text-sm text-slate-500 font-medium">
          <Globe className="w-4 h-4" /> {job.location}
        </span>
        <span className="flex items-center gap-1.5 text-sm text-slate-500 font-medium border-l border-slate-200 pl-3">
          <Briefcase className="w-4 h-4" /> {job.employment_type || job.type}
        </span>
      </div>
      <h3 className="text-2xl font-bold text-[#1A365D] mb-3 group-hover:text-[#00B4D8] transition-colors">
        {job.title}
      </h3>
      <p className="text-slate-600 font-light max-w-2xl leading-relaxed">
        {job.description}
      </p>
    </div>

    <div className="relative z-10 mt-4 md:mt-0">
      <button className="inline-flex items-center px-6 py-3 bg-[#1A365D] group-hover:bg-[#00B4D8] text-white font-semibold rounded-full shadow-md group-hover:shadow-lg transition-all duration-300">
        View Role <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  </div>
);


export default function CareersPage() {
  const [jobListings, setJobListings] = useState<CareerJob[]>(jobs);
  const [selectedJob, setSelectedJob] = useState<CareerJob | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [websiteHp, setWebsiteHp] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    api.careers
      .listJobs()
      .then((res) => {
        if (res.items.length > 0) {
          setJobListings(res.items);
        }
      })
      .catch(() => {
        // Keep static fallback list if backend is offline
      });
  }, []);

  const resetApplicationModal = () => {
    setSelectedJob(null);
    setIsApplying(false);
    setIsSuccess(false);
    setSubmitError(null);
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setPortfolioUrl("");
    setCoverLetter("");
    setResumeFile(null);
    setWebsiteHp("");
  };

  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile) {
      setSubmitError("Please upload your resume in PDF or DOCX format.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const formData = new FormData();
      if (selectedJob?.id && typeof selectedJob.id === "string") {
        formData.append("job_id", selectedJob.id);
      }
      formData.append("first_name", firstName.trim());
      formData.append("last_name", lastName.trim());
      formData.append("email", email.trim());
      if (phone.trim()) formData.append("phone", phone.trim());
      if (portfolioUrl.trim()) formData.append("portfolio_url", portfolioUrl.trim());
      if (coverLetter.trim()) formData.append("cover_letter", coverLetter.trim());
      if (websiteHp) formData.append("website_hp", websiteHp);
      formData.append("resume", resumeFile);

      await api.careers.submitApplication(formData);
      setIsSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError("Failed to submit application. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans">
      
      {/* 1. Hero Section */}
      <section className="relative w-full border-b border-slate-100 bg-[#F8FAFC] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-60"></div>
        
        <HeroHighlight containerClassName="py-32 md:py-48 px-6 lg:px-8 bg-transparent">
          <AnimatedSection className="max-w-4xl mx-auto relative z-10 text-center">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A365D]/5 border border-[#1A365D]/10 text-[#00B4D8] font-bold tracking-[0.2em] uppercase text-xs mb-8">
              <span className="w-2 h-2 rounded-full bg-[#00B4D8] animate-pulse"></span>
              Join Our Mission
            </span>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-8 text-[#1A365D] leading-[1.1]">
              Build the future of <br className="hidden md:block"/>
              <Highlight className="text-white bg-gradient-to-r from-[#1A365D] to-[#00B4D8] rounded-2xl px-5 inline-block mt-4 md:mt-0 xl:mt-4 shadow-lg shadow-[#00B4D8]/20">world-class software</Highlight> with us.
            </h1>
            <p className="mt-8 text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-light leading-relaxed">
              We are an elite team of engineers and designers building highly advanced, massively scalable technological ecosystems. Bring your passion to AivonTech.
            </p>
            <div className="mt-12">
              <button 
                onClick={() => document.getElementById('open-positions')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 bg-[#1A365D] hover:bg-[#0c1f3a] text-white font-bold rounded-full transition-all tracking-wide flex items-center justify-center mx-auto gap-2 group shadow-xl hover:shadow-[0_10px_30px_rgba(26,54,93,0.3)] hover:-translate-y-1"
              >
                View Open Positions <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </AnimatedSection>
        </HeroHighlight>
      </section>

      {/* 2. About Working Here */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
             <AnimatedSection className="flex-1 order-2 lg:order-1 text-left">
                <h2 className="text-3xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight mb-6">Pioneering true digital excellence.</h2>
                <p className="text-lg text-slate-600 mb-6 font-light leading-relaxed">
                  AivonTech is built differently. We believe deeply in engineering perfection, seamless design, and providing absolute impact. Our mission is to remove the complexities of the modern tech landscape for enterprises globally, powering them with AI, cloud infrastructures, and elite software architecture.
                </p>
                <p className="text-lg text-slate-600 mb-8 font-light leading-relaxed">
                  We look for ambitious risk-takers. Those who thrive on solving intricate problems and are hungry to push the boundaries of what&apos;s technically possible.
                </p>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-full bg-[#00B4D8]/10 flex items-center justify-center text-[#00B4D8]"><Cpu className="w-5 h-5" /></div>
                     <span className="text-slate-800 font-semibold">Scaling intricate AI & Machine Learning infrastructures</span>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-full bg-[#00B4D8]/10 flex items-center justify-center text-[#00B4D8]"><Building2 className="w-5 h-5" /></div>
                     <span className="text-slate-800 font-semibold">Architecting mass enterprise-level SaaS solutions</span>
                  </div>
                </div>
             </AnimatedSection>
             <AnimatedSection delay={0.2} className="flex-1 order-1 lg:order-2 w-full">
                <div className="relative w-full aspect-square md:aspect-[4/3] rounded-[2rem] bg-gradient-to-tr from-slate-100 to-slate-200 border border-slate-200 overflow-hidden group shadow-2xl">
                   <div className="absolute inset-0 bg-blue-500/[0.03] group-hover:bg-blue-500/[0.08] transition-colors duration-700"></div>
                   
                   <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 flex items-center justify-center">
                     <div className="w-full h-full bg-white rounded-3xl shadow-xl border border-slate-100 p-8 flex flex-col gap-4 relative overflow-hidden transform group-hover:scale-105 transition-transform duration-700">
                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#00B4D8] rounded-full blur-[50px] opacity-20"></div>
                        <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-indigo-500 rounded-full blur-[50px] opacity-20"></div>
                        <div className="w-full h-12 bg-slate-50 rounded-xl mb-4 border border-slate-100 flex items-center px-4"><div className="w-20 h-4 bg-slate-200 rounded-md"></div></div>
                        <div className="w-2/3 h-6 bg-slate-100 rounded-lg mb-2"></div>
                        <div className="w-1/2 h-6 bg-slate-100 rounded-lg mb-8"></div>
                        <div className="flex-1 grid grid-cols-2 gap-4">
                           <div className="bg-slate-50 border border-slate-100 rounded-xl"></div>
                           <div className="bg-slate-50 border border-slate-100 rounded-xl"></div>
                        </div>
                     </div>
                   </div>
                </div>
             </AnimatedSection>
          </div>
        </div>
      </section>

      {/* 3. Why Join Us */}
      <section className="py-24 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16 max-w-3xl mx-auto">
             <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight mb-6">Why You&apos;ll Love It Here</h2>
             <p className="text-lg text-slate-600 font-light">We foster an environment of creative freedom, technical excellence, and rapid professional growth.</p>
          </AnimatedSection>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatedSection delay={0.1} className="bg-white p-8 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-6"><Cpu className="w-6 h-6" /></div>
              <h3 className="text-xl font-bold text-[#1A365D] mb-3">Work with Advanced Tech</h3>
              <p className="text-slate-600 font-light leading-relaxed">From powerful AI agents models to complex distributed architectures. You will constantly use bleeding-edge technology natively.</p>
            </AnimatedSection>

            <AnimatedSection delay={0.2} className="bg-white p-8 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-14 h-14 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mb-6"><Trophy className="w-6 h-6" /></div>
              <h3 className="text-xl font-bold text-[#1A365D] mb-3">Ownership & Leadership</h3>
              <p className="text-slate-600 font-light leading-relaxed">No red tape. If you build it, you own it. We heavily promote from within and encourage high levels of individual architectural autonomy.</p>
            </AnimatedSection>

            <AnimatedSection delay={0.3} className="bg-white p-8 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
              <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-6"><Users className="w-6 h-6" /></div>
              <h3 className="text-xl font-bold text-[#1A365D] mb-3">Collaborative Culture</h3>
              <p className="text-slate-600 font-light leading-relaxed">Join a highly welcoming async culture that supports pair-programming, open documentation transparently, and ego-less peer reviews.</p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* 4. Benefits & Perks */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
           <AnimatedSection className="mb-16">
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A365D] tracking-tight">Perks & Benefits</h2>
              <p className="text-slate-600 mt-2 font-light text-lg">Everything you need to do your best work.</p>
           </AnimatedSection>

           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {perks.map((perk, i) => (
                 <AnimatedSection key={i} delay={0.1 * i} className="group p-8 rounded-[1.5rem] bg-slate-50 hover:bg-[#F8FAFC] border border-slate-100 hover:border-[#00B4D8]/30 transition-all duration-300">
                    <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110", perk.bg, perk.color)}>
                       <perk.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#1A365D] mb-3">{perk.title}</h3>
                    <p className="text-slate-600 font-light leading-relaxed text-sm md:text-base">{perk.description}</p>
                 </AnimatedSection>
              ))}
           </div>
        </div>
      </section>

      {/* 5. Open Positions */}
      <section id="open-positions" className="py-24 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
           <AnimatedSection className="mb-16 text-center">
              <h2 className="text-4xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight mb-4">Open Positions</h2>
              <p className="text-lg text-slate-600 font-light max-w-2xl mx-auto">Discover your next career leap. We are actively hiring for the roles below globally.</p>
           </AnimatedSection>

           <div className="flex flex-col gap-6 max-w-5xl mx-auto">
             {jobListings.map((job, idx) => (
                <AnimatedSection key={job.id} delay={0.1 * idx}>
                   <JobCard job={job} onClick={() => setSelectedJob(job)} />
                </AnimatedSection>
             ))}
           </div>
        </div>
      </section>

      {/* 6. Hiring Process */}
      <section className="py-24 bg-[#1A365D] text-white overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.05] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
           <AnimatedSection className="text-center mb-16">
              <h2 className="text-4xl font-extrabold tracking-tight mb-4">Our Hiring Process</h2>
              <p className="text-[#BEE3F8] font-light max-w-2xl mx-auto">Transparent, respectful, and designed to move quickly without unnecessary barriers.</p>
           </AnimatedSection>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {processSteps.map((step, index) => (
                <AnimatedSection key={index} delay={0.1 * index} className="relative group">
                   {index < processSteps.length - 1 && (
                     <div className="hidden lg:block absolute top-[2.5rem] left-[5rem] w-full h-[2px] bg-[#2a4a7f]">
                        <div className="absolute top-0 left-0 h-full bg-[#00B4D8] w-0 group-hover:w-full transition-all duration-700"></div>
                     </div>
                   )}
                   <div className="w-20 h-20 bg-[#0c1f3a] border-2 border-[#2a4a7f] rounded-full flex flex-col items-center justify-center mb-6 relative z-10 group-hover:border-[#00B4D8] transition-colors duration-300">
                      <span className="text-[#00B4D8] font-bold text-xl">{step.step}</span>
                   </div>
                   <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                   <p className="text-[#8EACCD] font-light text-sm leading-relaxed">{step.desc}</p>
                </AnimatedSection>
              ))}
           </div>
        </div>
      </section>

      {/* --- Overlay Modal Logic --- */}
      <AnimatePresence>
        {selectedJob && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-6 bg-slate-900/60 backdrop-blur-md overflow-hidden"
            onPointerDown={resetApplicationModal}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onPointerDown={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-3xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] md:max-h-[85vh] relative"
            >
              {/* Modal Header */}
              <div className="p-6 md:p-8 border-b border-slate-100 flex items-start justify-between bg-white relative shrink-0">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-slate-100 rounded-full blur-[80px] opacity-50 pointer-events-none"></div>
                 <div className="relative z-10 pr-4">
                   <div className="flex flex-wrap items-center gap-3 mb-3">
                     <span className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider rounded-full shadow-sm">
                       {selectedJob.department}
                     </span>
                     <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                       <Globe className="w-3.5 h-3.5" /> {selectedJob.location}
                     </span>
                     <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium border-l border-slate-200 pl-3">
                       <Briefcase className="w-3.5 h-3.5" /> {selectedJob.employment_type || selectedJob.type}
                     </span>
                   </div>
                   <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A365D] tracking-tight">{selectedJob.title}</h2>
                 </div>
                 <button 
                    onClick={resetApplicationModal} 
                    className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors shrink-0 z-10"
                 >
                    <X className="w-5 h-5" />
                 </button>
              </div>

              {/* Modal Body (Scrollable region) */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50/50">
                 {isSuccess ? (
                    <div className="py-16 flex flex-col items-center justify-center text-center pb-20">
                      <div className="w-24 h-24 bg-emerald-50 border border-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-8 shadow-sm">
                        <CheckCircle2 className="w-12 h-12" />
                      </div>
                      <h3 className="text-3xl font-extrabold text-[#1A365D] mb-4">Application Submitted</h3>
                      <p className="text-slate-600 font-light max-w-md leading-relaxed text-lg">
                        Thank you for your interest in AivonTech! We&apos;ve received your application and our team will be in touch shortly.
                      </p>
                      <button 
                        onClick={resetApplicationModal} 
                        className="mt-10 px-8 py-4 bg-slate-200 hover:bg-slate-300 text-[#1A365D] font-bold rounded-full transition-colors"
                      >
                        Close Window
                      </button>
                    </div>
                 ) : isApplying ? (
                    <form 
                      onSubmit={handleApplicationSubmit} 
                      className="flex flex-col gap-6 max-w-2xl mx-auto"
                    >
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

                       <div className="bg-[#00B4D8]/5 border border-[#00B4D8]/20 rounded-2xl p-6 mb-2">
                         <h4 className="text-[#1A365D] font-bold text-xl mb-2 flex items-center gap-2">
                           <FileText className="w-5 h-5 text-[#00B4D8]"/>
                           Submit your Application
                         </h4>
                         <p className="text-sm font-light text-slate-600">Please provide your details below. Attachments should be in PDF format.</p>
                       </div>

                       {submitError && (
                         <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                           {submitError}
                         </div>
                       )}

                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">First Name <span className="text-rose-500">*</span></label>
                            <input required type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#00B4D8]/50 focus:ring-4 focus:ring-[#00B4D8]/10 transition-all shadow-sm" placeholder="John" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">Last Name <span className="text-rose-500">*</span></label>
                            <input required type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#00B4D8]/50 focus:ring-4 focus:ring-[#00B4D8]/10 transition-all shadow-sm" placeholder="Doe" />
                          </div>
                       </div>

                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">Email Address <span className="text-rose-500">*</span></label>
                            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#00B4D8]/50 focus:ring-4 focus:ring-[#00B4D8]/10 transition-all shadow-sm" placeholder="you@example.com" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">Phone Number</label>
                            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#00B4D8]/50 focus:ring-4 focus:ring-[#00B4D8]/10 transition-all shadow-sm" placeholder="+92 370 4570873" />
                          </div>
                       </div>

                       <div className="space-y-2">
                         <label className="text-sm font-semibold text-slate-700 ml-1">LinkedIn / Portfolio URL</label>
                         <input type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#00B4D8]/50 focus:ring-4 focus:ring-[#00B4D8]/10 transition-all shadow-sm" placeholder="https://..." />
                       </div>

                       <div className="space-y-2">
                         <label className="text-sm font-semibold text-slate-700 ml-1">Resume / CV <span className="text-rose-500">*</span></label>
                         <label className="w-full border-2 border-dashed border-slate-200 bg-white hover:bg-slate-50 hover:border-[#00B4D8]/50 rounded-2xl p-8 flex flex-col items-center justify-center text-slate-400 hover:text-[#00B4D8] transition-all cursor-pointer group shadow-sm">
                            <input
                              type="file"
                              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                              onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                              className="sr-only"
                            />
                            <UploadCloud className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
                            <span className="font-semibold text-sm mb-1 text-slate-600 group-hover:text-[#00B4D8]">
                              {resumeFile ? resumeFile.name : "Click to upload your resume"}
                            </span>
                            <span className="text-xs font-light">
                              {resumeFile
                                ? `${(resumeFile.size / 1024).toFixed(0)} KB`
                                : "PDF, DOCX up to 5MB"}
                            </span>
                         </label>
                       </div>
                       
                       <div className="space-y-2">
                         <label className="text-sm font-semibold text-slate-700 ml-1">Cover Letter (Optional)</label>
                         <textarea value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} className="w-full h-32 p-4 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#00B4D8]/50 focus:ring-4 focus:ring-[#00B4D8]/10 transition-all shadow-sm resize-none" placeholder="Tell us why you are a great fit..."></textarea>
                       </div>

                       <div className="flex flex-col sm:flex-row items-center gap-4 py-4">
                         <button type="button" onClick={() => setIsApplying(false)} disabled={isSubmitting} className="w-full sm:w-1/3 h-14 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-colors disabled:opacity-50">
                            Back
                         </button>
                         <button type="submit" disabled={isSubmitting} className="w-full sm:w-2/3 h-14 bg-[#1A365D] hover:bg-[#00B4D8] text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">
                            {isSubmitting ? (
                               <><Loader2 className="w-5 h-5 animate-spin" /> Submitting...</>
                            ) : (
                               <><Send className="w-5 h-5" /> Submit Application</>
                            )}
                         </button>
                       </div>
                    </form>
                 ) : (
                    <div className="space-y-10 max-w-3xl mx-auto pb-4">
                      <div className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm">
                        <h3 className="text-xl font-bold text-[#1A365D] mb-4">About the Role</h3>
                        <p className="text-slate-600 text-lg font-light leading-relaxed">{selectedJob.description}</p>
                      </div>
                      
                      <div className="px-2">
                        <h3 className="text-xl font-bold text-[#1A365D] mb-6 flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-[#00B4D8]/10 flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4 text-[#00B4D8]"/>
                          </div>
                          Key Responsibilities
                        </h3>
                        <ul className="space-y-4">
                          {selectedJob.responsibilities.map((r: string, i: number) => (
                             <li key={i} className="flex items-start gap-4">
                               <div className="w-1.5 h-1.5 rounded-full bg-[#00B4D8] mt-[0.6rem] shrink-0"></div>
                               <span className="text-slate-600 font-light text-[15px] leading-relaxed">{r}</span>
                             </li>
                          ))}
                        </ul>
                      </div>

                      <div className="px-2 border-t border-slate-100 pt-8">
                        <h3 className="text-xl font-bold text-[#1A365D] mb-6 flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-[#1A365D]/5 flex items-center justify-center">
                            <FileText className="w-4 h-4 text-[#1A365D]"/>
                          </div>
                          Requirements
                        </h3>
                        <ul className="space-y-4">
                          {selectedJob.requirements.map((r: string, i: number) => (
                             <li key={i} className="flex items-start gap-4">
                               <div className="w-1.5 h-1.5 rounded-full bg-[#1A365D] mt-[0.6rem] shrink-0"></div>
                               <span className="text-slate-600 font-light text-[15px] leading-relaxed">{r}</span>
                             </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                 )}
              </div>

              {/* Bottom Sticky Action Bar (Only shows in Details view) */}
              {!isApplying && !isSuccess && (
                <div className="p-6 md:px-8 md:py-6 bg-white border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.03)] z-10 relative">
                  <div>
                     <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider hidden md:block">Ready to make an impact?</p>
                  </div>
                  <button onClick={() => setIsApplying(true)} className="w-full md:w-auto px-10 py-4 bg-[#1A365D] hover:bg-[#00B4D8] text-white font-extrabold rounded-full transition-colors flex items-center justify-center gap-3 shadow-xl hover:shadow-[0_10px_30px_rgba(0,180,216,0.2)] hover:-translate-y-1 transform duration-300">
                    Apply for this role <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
