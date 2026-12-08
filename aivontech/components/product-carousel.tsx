"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const productSlides = [
  {
    src: "/images/services/agentic-ai.jpg",
    title: "Agentic AI Systems",
    subtitle: "Autonomous multi-agent & RAG pipelines",
    href: "/services/agentic-ai",
  },
  {
    src: "/images/services/web-app.jpg",
    title: "Web App Development",
    subtitle: "High-speed Next.js & FastAPI platforms",
    href: "/services/web-app",
  },
  {
    src: "/images/services/mobile-app.jpg",
    title: "Mobile App Development",
    subtitle: "Native iOS, Android & React Native",
    href: "/services/mobile-app",
  },
  {
    src: "/images/services/saas.jpg",
    title: "SaaS Products",
    subtitle: "Multi-tenant cloud software & analytics",
    href: "/services/saas",
  },
  {
    src: "/images/services/devops.jpg",
    title: "DevOps & Cloud",
    subtitle: "Docker, CI/CD & resilient cloud infra",
    href: "/services/devops",
  },
  {
    src: "/images/services/ui-ux.jpg",
    title: "UI/UX Design",
    subtitle: "Human-centered interfaces & systems",
    href: "/services/ui-ux",
  },
];

export const ProductCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % productSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = productSlides[currentIndex];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 shadow-2xl">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0.4, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full"
        >
          <Image
            src={currentSlide.src}
            alt={currentSlide.title}
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            priority={currentIndex === 0}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B3A]/90 via-[#0B1B3A]/20 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <Link
        href={currentSlide.href}
        className="absolute bottom-5 left-5 right-5 z-10 flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#0F172A]/80 px-5 py-4 backdrop-blur-md transition-colors hover:border-[#00B4D8]/60"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#00B4D8]">
            Featured Service
          </p>
          <p className="text-base md:text-lg font-extrabold text-white">
            {currentSlide.title}
          </p>
          <p className="text-xs text-slate-300 font-light">{currentSlide.subtitle}</p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00B4D8] text-white">
          <ArrowUpRight className="w-5 h-5" />
        </span>
      </Link>
    </div>
  );
};
