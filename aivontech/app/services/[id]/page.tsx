import { servicesRegistry } from "@/lib/data/services";
import { notFound } from "next/navigation";
import { AnimatedSection } from "@/components/animated-section";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const service = servicesRegistry.find((s) => s.id === id);
  if (!service) {
    return buildPageMetadata({
      title: "Service Not Found",
      description: "Explore AIvontech's enterprise AI and software engineering services.",
      path: `/services/${id}`,
    });
  }
  const summary = Array.isArray(service.fullDescription)
    ? service.fullDescription[0]
    : service.fullDescription;
  return buildPageMetadata({
    title: `${service.title} — Agentic AI & Custom Software`,
    description: `${service.title} by AIvontech: ${summary.slice(0, 145)}`,
    path: `/services/${service.id}`,
    extraKeywords: [service.title, ...service.offer],
  });
}

export async function generateStaticParams() {
  return servicesRegistry.map((service) => ({
    id: service.id,
  }));
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const service = servicesRegistry.find((s) => s.id === resolvedParams.id);

  if (!service) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900 font-sans">
      {/* 1. Dynamic Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-44 md:pb-28 px-6 lg:px-8 border-b border-slate-100 bg-[#F8FAFC] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-60"></div>

        <div className="max-w-6xl mx-auto relative z-10">
          <Link href="/services" className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-[#00B4D8] transition-colors mb-10 group">
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to Services
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-5 mb-8">
                <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-[#1A365D] shadow-sm shrink-0">
                  <service.icon className="w-8 h-8 text-[#00B4D8]" />
                </div>
                <div>
                  <span className="text-[#00B4D8] font-bold tracking-[0.2em] uppercase text-xs block mb-2">Service Overview</span>
                  <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#1A365D]">
                    {service.title}
                  </h1>
                </div>
              </div>

              <div className="space-y-5">
                {service.fullDescription.map((paragraph, idx) => (
                  <p key={idx} className="text-lg text-slate-600 leading-relaxed font-light">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-slate-200 shadow-xl bg-slate-100">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Building Blocks Section */}
      <section className="py-20 md:py-28 px-6 lg:px-8 bg-white max-w-5xl mx-auto w-full">
        <div className="mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1A365D] mb-4">Engineering Process</h2>
          <p className="text-slate-500 text-lg">How we architect, build, and deploy your solution.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {service.buildingBlocks.map((block, index) => (
            <AnimatedSection key={index} delay={index * 0.1} className="bg-slate-50 border border-slate-100 rounded-2xl p-8 hover:shadow-md transition-shadow">
              <div className="text-4xl font-black text-[#00B4D8]/25 mb-4 tracking-tighter">
                0{index + 1}
              </div>
              <h3 className="text-xl font-bold text-[#1A365D] mb-3">{block.title}</h3>
              <p className="text-slate-600 leading-relaxed font-light">{block.desc}</p>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* 3. Core Capabilities */}
      <section className="py-20 md:py-28 px-6 lg:px-8 bg-[#F8FAFC] border-y border-slate-100 w-full">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-sm font-bold text-[#1A365D] uppercase tracking-[0.15em] mb-6 border-b border-slate-200 pb-4">What We Offer</h3>
            <ul className="space-y-4">
              {service.offer.map((item, i) => (
                <li key={i} className="flex items-start text-slate-600 text-sm leading-relaxed">
                  <CheckCircle2 className="w-5 h-5 text-[#00B4D8] mt-[2px] mr-3 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1A365D] uppercase tracking-[0.15em] mb-6 border-b border-slate-200 pb-4">Business Value</h3>
            <ul className="space-y-4">
              {service.why.map((item, i) => (
                <li key={i} className="flex items-start text-slate-600 text-sm leading-relaxed">
                  <CheckCircle2 className="w-5 h-5 text-[#1A365D] mt-[2px] mr-3 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1A365D] uppercase tracking-[0.15em] mb-6 border-b border-slate-200 pb-4">Deliverables</h3>
            <ul className="space-y-4">
              {service.deliverables.map((item, i) => (
                <li key={i} className="flex items-start text-slate-600 text-sm leading-relaxed">
                  <CheckCircle2 className="w-5 h-5 text-[#1A365D] mt-[2px] mr-3 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Dedicated Technology Stack (Colored Official Icons) */}
      <section className="py-20 md:py-28 px-6 lg:px-8 bg-white max-w-5xl mx-auto w-full text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-[#1A365D] mb-4">Technology Stack</h2>
        <p className="text-slate-500 text-lg mb-12">The proven frameworks powering this service.</p>

        <div className="flex flex-wrap justify-center items-center gap-6">
          {service.technologies.map((tech, index) => (
            <AnimatedSection
              key={index}
              delay={index * 0.1}
              className="flex flex-col items-center justify-center p-6 w-32 md:w-36 bg-slate-50 rounded-2xl border border-slate-200/80 hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
            >
              <Image
                src={tech.iconSrc}
                alt={`${tech.name} logo`}
                width={44}
                height={44}
                unoptimized
                className="w-11 h-11 object-contain mb-4"
              />
              <span className="text-sm font-bold text-[#1A365D] tracking-wide">{tech.name}</span>
            </AnimatedSection>
          ))}
        </div>
      </section>
    </div>
  );
}
