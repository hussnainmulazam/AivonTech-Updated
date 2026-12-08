"use client";
import { useEffect } from "react";
import { motion, stagger, useAnimate } from "framer-motion";

export const AnimatedHeading = () => {
  const [scope, animate] = useAnimate();
  
  useEffect(() => {
    animate(
      "span.reveal-word",
      { opacity: 1, filter: "blur(0px)", y: 0 },
      { duration: 0.8, delay: stagger(0.12, { startDelay: 0.2 }), ease: "easeOut" }
    );
  }, [animate]);

  return (
    <h1 ref={scope} className="text-4xl md:text-[4rem] font-extrabold tracking-tight mb-8 text-[#1A365D] leading-[1.1]">
      <motion.span initial={{opacity:0, filter:"blur(12px)", y: 10}} className="reveal-word inline-block mr-3 md:mr-4">We</motion.span>
      <motion.span initial={{opacity:0, filter:"blur(12px)", y: 10}} className="reveal-word inline-block mr-3 md:mr-4">build</motion.span>
      <motion.span initial={{opacity:0, filter:"blur(12px)", y: 10}} className="reveal-word inline-block">smart</motion.span>
      <br className="hidden xl:block"/>
      <motion.span initial={{opacity:0, filter:"blur(12px)", y: 10}} className="reveal-word inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#1A365D] to-[#00B4D8] mr-3 md:mr-4 mt-2 xl:mt-0">AI</motion.span>
      <motion.span initial={{opacity:0, filter:"blur(12px)", y: 10}} className="reveal-word inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#1A365D] to-[#00B4D8] mr-3 md:mr-4">&</motion.span>
      <motion.span initial={{opacity:0, filter:"blur(12px)", y: 10}} className="reveal-word inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#1A365D] to-[#00B4D8]">Software</motion.span>
      <br />
      <motion.span initial={{opacity:0, filter:"blur(12px)", y: 10}} className="reveal-word inline-block mt-2 xl:mt-0">Solutions.</motion.span>
    </h1>
  );
};
