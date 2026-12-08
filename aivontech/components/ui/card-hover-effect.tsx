"use client";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState, type ReactNode, isValidElement } from "react";

interface HoverItem {
  id?: string | number;
  title?: string;
  description?: string;
  link?: string;
  icon?: ReactNode | unknown;
}

export function HoverEffect<T extends HoverItem>({
  items,
  className,
  renderItem,
}: {
  items: T[];
  className?: string;
  renderItem?: (item: NoInfer<T>, idx: number) => ReactNode;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 py-10",
        className
      )}
    >
      {items.map((item, idx) => {
        const WrapConfig = item.link ? Link : "div";
        return (
          <WrapConfig
            href={item.link || "#"}
            key={item?.id || item?.title || idx}
            className="relative group block p-2 h-full w-full"
            onMouseEnter={() => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <AnimatePresence>
              {hoveredIndex === idx && (
                <motion.span
                  className="absolute inset-0 h-full w-full bg-[#00B4D8]/10 block rounded-3xl"
                  layoutId="hoverBackground"
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    transition: { duration: 0.15 },
                  }}
                  exit={{
                    opacity: 0,
                    transition: { duration: 0.15, delay: 0.2 },
                  }}
                />
              )}
            </AnimatePresence>
            <div className="relative z-10 w-full h-full">
              {renderItem ? renderItem(item, idx) : (
                <Card>
                  {isValidElement(item.icon) && <div className="mb-4">{item.icon}</div>}
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </Card>
              )}
            </div>
          </WrapConfig>
        );
      })}
    </div>
  );
}

const Card = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "rounded-2xl h-full w-full p-4 overflow-hidden bg-white border border-transparent dark:border-white/[0.2] group-hover:border-primary border-slate-200 relative z-20 transition-colors shadow-sm",
        className
      )}
    >
      <div className="relative z-50 flex flex-col h-full">
        <div className="p-4 flex-1">{children}</div>
      </div>
    </div>
  );
};
const CardTitle = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <h4 className={cn("text-primary font-bold tracking-wide mt-4", className)}>
      {children}
    </h4>
  );
};
const CardDescription = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <p
      className={cn(
        "mt-8 text-zinc-500 tracking-wide leading-relaxed text-sm",
        className
      )}
    >
      {children}
    </p>
  );
};
