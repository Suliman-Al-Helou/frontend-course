"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SilkHeroBackground } from "@/components/landing/SilkHeroBackground";

export interface PageHeroProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export function PageHero({ title, description, children }: PageHeroProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <header className="relative overflow-hidden border-b border-border/60 bg-background pt-28 pb-16 px-4 text-center">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <SilkHeroBackground />
      </div>

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 mx-auto max-w-4xl"
      >
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-3">
          {title}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">{description}</p>
        {children && <div className="mt-8">{children}</div>}
      </motion.div>
    </header>
  );
}
