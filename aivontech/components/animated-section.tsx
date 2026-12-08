"use client";
import { motion } from "framer-motion";
import { ReactNode } from "react";

export const AnimatedSection = ({ 
    children, 
    className = "", 
    delay = 0,
    id,
}: { 
    children: ReactNode, 
    className?: string,
    delay?: number,
    id?: string,
}) => {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
