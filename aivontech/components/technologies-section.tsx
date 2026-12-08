"use client";

import Image from "next/image";
import { AnimatedSection } from "@/components/animated-section";

const technologies = [
  { name: "Next.js", iconSrc: "/icons/tech/nextjs.svg", category: "Frontend" },
  { name: "React", iconSrc: "/icons/tech/react.svg", category: "Frontend" },
  { name: "Vue.js", iconSrc: "/icons/tech/vuejs.svg", category: "Frontend" },
  { name: "Svelte", iconSrc: "/icons/tech/svelte.svg", category: "Frontend" },
  { name: "Tailwind CSS", iconSrc: "/icons/tech/tailwindcss.svg", category: "Frontend" },
  { name: "TypeScript", iconSrc: "/icons/tech/typescript.svg", category: "Frontend" },
  { name: "Node.js", iconSrc: "/icons/tech/nodejs.svg", category: "Backend" },
  { name: "Python", iconSrc: "/icons/tech/python.svg", category: "Backend & AI" },
  { name: "Golang", iconSrc: "/icons/tech/golang.svg", category: "Backend" },
  { name: "GraphQL", iconSrc: "/icons/tech/graphql.svg", category: "API Design" },
  { name: "Stripe", iconSrc: "/icons/tech/stripe.svg", category: "Payments" },
  { name: "Supabase", iconSrc: "/icons/tech/supabase.svg", category: "Database" },
  { name: "Firebase", iconSrc: "/icons/tech/firebase.svg", category: "Database" },
  { name: "MongoDB", iconSrc: "/icons/tech/mongodb.svg", category: "Database" },
  { name: "MySQL", iconSrc: "/icons/tech/mysql.svg", category: "Database" },
  { name: "Prisma", iconSrc: "/icons/tech/prisma.svg", category: "Database ORM" },
  { name: "AWS", iconSrc: "/icons/tech/aws.svg", category: "Cloud & DevOps" },
  { name: "Docker", iconSrc: "/icons/tech/docker.svg", category: "Cloud & DevOps" },
  { name: "Vercel", iconSrc: "/icons/tech/vercel.svg", category: "Cloud & DevOps" },
  { name: "GitHub", iconSrc: "/icons/tech/github.svg", category: "Cloud & DevOps" },
  { name: "GitLab", iconSrc: "/icons/tech/gitlab.svg", category: "Cloud & DevOps" },
  { name: "OpenAI", iconSrc: "/icons/tech/openai.svg", category: "AI Models" },
  { name: "Android", iconSrc: "/icons/tech/android.svg", category: "Mobile Apps" },
  { name: "iOS Core", iconSrc: "/icons/tech/apple.svg", category: "Mobile Apps" },
  { name: "Figma", iconSrc: "/icons/tech/figma.svg", category: "UI/UX Design" },
  { name: "Framer", iconSrc: "/icons/tech/framer.svg", category: "UI/UX Design" },
];

export const TechnologiesSection = () => {
  return (
    <section className="py-20 md:py-32 px-6 lg:px-8 bg-[#F8FAFC] border-y border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <AnimatedSection className="text-center mb-16">
          <span className="text-[#00B4D8] font-bold tracking-[0.2em] uppercase text-sm mb-4 block">Tech Stack</span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#1A365D] tracking-tight">Technologies We Master</h2>
          <p className="mt-4 text-slate-500 max-w-2xl mx-auto">
            We build software using proven, full-stack frameworks across AI, cloud infrastructure, mobile, and modern web engineering.
          </p>
        </AnimatedSection>

        <div className="flex flex-wrap justify-center items-center gap-6 md:gap-8 lg:gap-10">
          {technologies.map((tech, index) => (
            <AnimatedSection
              key={tech.name}
              delay={0.05 + index * 0.02}
              className="flex flex-col items-center justify-center p-6 w-32 md:w-36 lg:w-40 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-2 hover:border-[#00B4D8]/40 transition-all duration-300 group"
            >
              <div className="w-12 h-12 md:w-14 md:h-14 mb-4 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                <Image
                  src={tech.iconSrc}
                  alt={`${tech.name} logo`}
                  width={52}
                  height={52}
                  unoptimized
                  className="w-11 h-11 md:w-12 md:h-12 object-contain"
                />
              </div>
              <span className="text-sm font-bold text-[#1A365D] tracking-wide">{tech.name}</span>
              <span className="text-[0.65rem] text-slate-500 font-medium uppercase tracking-widest mt-1">{tech.category}</span>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
};
