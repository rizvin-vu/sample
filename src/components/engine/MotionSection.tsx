"use client";

import { createContext, useContext, type ReactNode } from "react";
import { motion, useReducedMotion, type Transition, type Variants } from "motion/react";
import type { AnimationPreset } from "@/types/template";

const AnimationPresetContext = createContext<AnimationPreset>("SUBTLE");

/**
 * Above-the-fold sections must not be server-rendered in their hidden state, or they stay invisible
 * until hydration (hurting LCP). The renderer marks the first section as eager.
 */
const EagerRevealContext = createContext(false);

export function EagerReveal({ children }: { children: ReactNode }) {
  return <EagerRevealContext.Provider value={true}>{children}</EagerRevealContext.Provider>;
}
export function AnimationProvider({
  preset,
  children,
}: {
  preset: AnimationPreset;
  children: ReactNode;
}) {
  return <AnimationPresetContext.Provider value={preset}>{children}</AnimationPresetContext.Provider>;
}

export function useAnimationPreset(): AnimationPreset {
  return useContext(AnimationPresetContext);
}

interface PresetDefinition {
  stagger: number;
  delayChildren: number;
  hidden: Record<string, string | number>;
  shown: Record<string, string | number>;
  transition: Transition;
}

const PRESETS: Record<Exclude<AnimationPreset, "NONE">, PresetDefinition> = {
  SUBTLE: {
    stagger: 0.06,
    delayChildren: 0,
    hidden: { opacity: 0, y: 16 },
    shown: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: "easeOut" },
  },
  BOUNCY: {
    stagger: 0.08,
    delayChildren: 0.05,
    hidden: { opacity: 0, y: 40, scale: 0.94 },
    shown: { opacity: 1, y: 0, scale: 1 },
    transition: { type: "spring", stiffness: 260, damping: 18, mass: 0.9 },
  },
  CINEMATIC: {
    stagger: 0.12,
    delayChildren: 0.1,
    hidden: { opacity: 0, y: 60, filter: "blur(10px)" },
    shown: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
  },
};

/**
 * The hidden state is identical with or without reduced motion (so SSR markup always matches);
 * reduced motion only makes the reveal instant.
 */
function itemVariants(def: PresetDefinition, reduce: boolean): Variants {
  return {
    hidden: def.hidden,
    show: { ...def.shown, transition: reduce ? { duration: 0 } : def.transition },
  };
}

function containerVariants(def: PresetDefinition, reduce: boolean): Variants {
  return {
    hidden: {},
    show: {
      transition: reduce ? {} : { staggerChildren: def.stagger, delayChildren: def.delayChildren },
    },
  };
}

interface MotionSectionProps {
  id?: string;
  className?: string;
  children: ReactNode;
  /** Defaults to the preset from <AnimationProvider>. */
  preset?: AnimationPreset;
  "aria-label"?: string;
}

/** Section wrapper that reveals its <MotionItem> children once, when 20% of it is in view. */
export function MotionSection({ id, className, children, preset, ...rest }: MotionSectionProps) {
  const contextPreset = useAnimationPreset();
  const eager = useContext(EagerRevealContext);
  const active = preset ?? contextPreset;
  const reduce = useReducedMotion() ?? false;

  if (active === "NONE") {
    return (
      <section id={id} className={className} aria-label={rest["aria-label"]}>
        {children}
      </section>
    );
  }

  return (
    <AnimationPresetContext.Provider value={active}>
      <motion.section
        id={id}
        className={className}
        aria-label={rest["aria-label"]}
        data-motion=""
        {...(eager
          ? { initial: false, animate: "show" }
          : { initial: "hidden", whileInView: "show", viewport: { once: true, amount: 0.2 } })}
        variants={containerVariants(PRESETS[active], reduce)}
      >
        {children}
      </motion.section>
    </AnimationPresetContext.Provider>
  );
}

interface MotionItemProps {
  className?: string;
  children: ReactNode;
}

/** Animated child of <MotionSection>; inherits the reveal (and stagger) from the section. */
export function MotionItem({ className, children }: MotionItemProps) {
  const preset = useAnimationPreset();
  const reduce = useReducedMotion() ?? false;

  if (preset === "NONE") return <div className={className}>{children}</div>;

  return (
    <motion.div className={className} data-motion="" variants={itemVariants(PRESETS[preset], reduce)}>
      {children}
    </motion.div>
  );
}
