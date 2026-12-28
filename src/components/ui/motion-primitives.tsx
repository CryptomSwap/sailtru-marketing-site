"use client";

import {
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
  type HTMLMotionProps,
  type Transition,
  type Variants,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SmoothScroll } from "@/components/harbor/smooth-scroll";

/** Global reduced-motion gate for Framer Motion components sitewide. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Signature Sailtru easing: decisive launch, weightless architectural settle. */
export const EASE_SILK = [0.22, 1, 0.36, 1] as const;

/** Tight, critically damped spring for sliding indicators and tactile pills. */
export const SPRING_INDICATOR: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 36,
  mass: 0.85,
};

/** Standard viewport trigger for below-the-fold editorial reveals. */
export const VIEWPORT_REVEAL = {
  once: true,
  amount: 0.16,
  margin: "0px 0px -40px 0px",
} as const;

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  scale?: number;
  as?: "div" | "header" | "section" | "article" | "footer" | "figure";
} & Omit<HTMLMotionProps<"div">, "children" | "className" | "initial" | "whileInView" | "viewport" | "transition">;

/** Viewport-triggered silk rise; renders immediately under reduced motion. */
export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.72,
  y = 22,
  scale = 1,
  as = "div",
  ...rest
}: RevealProps) {
  const reduced = useReducedMotion();
  const Component = motion[as] as typeof motion.div;

  // Keep the initial styles identical on the server and client. With
  // reduced motion, reveal immediately without waiting for the viewport.
  const shown = { opacity: 1, y: 0, scale: 1 };
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y, scale }}
      animate={reduced ? shown : undefined}
      whileInView={reduced ? undefined : shown}
      viewport={VIEWPORT_REVEAL}
      transition={reduced ? { duration: 0 } : { duration, delay, ease: EASE_SILK }}
      {...rest}
    >
      {children}
    </Component>
  );
}

/** Staggered container for lists, grids, and editorial ledgers. */
export function StaggerGroup({
  children,
  className,
  stagger = 0.085,
  delayChildren = 0.04,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
  as?: "div" | "ol" | "ul";
}) {
  const reduced = useReducedMotion();
  const Component = motion[as] as typeof motion.div;

  return (
    <Component
      className={className}
      initial="hidden"
      animate={reduced ? "show" : undefined}
      whileInView={reduced ? undefined : "show"}
      viewport={VIEWPORT_REVEAL}
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduced ? 0 : stagger,
            delayChildren: reduced ? 0 : delayChildren,
          },
        },
      }}
    >
      {children}
    </Component>
  );
}

const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.64, ease: EASE_SILK },
  },
};

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "article" | "blockquote";
}) {
  const reduced = useReducedMotion();
  const Component = motion[as] as typeof motion.div;

  const variants = reduced
    ? { hidden: staggerItemVariants.hidden, show: { opacity: 1, y: 0, transition: { duration: 0 } } }
    : staggerItemVariants;
  return (
    <Component className={className} variants={variants}>
      {children}
    </Component>
  );
}

/**
 * Counts up the primary numeric value inside a localized metric string
 * (e.g., "+275% traffic" or "+275% תנועה") once it scrolls into view.
 */
export function AnimatedMetric({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const match = value.match(/^([^0-9]*)(\d+(?:[.,]\d+)?)(.*)$/);
  const targetNum = match ? Number(match[2].replace(/,/g, "")) : null;
  const [animated, setAnimated] = useState<string | null>(null);

  useEffect(() => {
    if (!inView || reduced || targetNum === null || !match) return;

    const [, prefix, rawNum, suffix] = match;
    const hasDecimal = rawNum.includes(".");
    const decimals = hasDecimal ? rawNum.split(".")[1].length : 0;
    const useComma = rawNum.includes(",");
    const duration = 1250;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Quartic ease-out for a luxurious decelerating count settle
      const eased = 1 - Math.pow(1 - t, 4);
      const current = targetNum * eased;
      const formatted = hasDecimal
        ? current.toFixed(decimals)
        : useComma
          ? Math.round(current).toLocaleString("en-US")
          : String(Math.round(current));
      setAnimated(t < 1 ? `${prefix}${formatted}${suffix}` : value);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- match derives deterministically from value
  }, [inView, reduced, value, targetNum]);

  const shown = !inView || reduced || targetNum === null || !match || animated === null ? value : animated;

  return (
    <p ref={ref} className={className} aria-label={value}>
      {shown}
    </p>
  );
}

/** Mounts Lenis smooth scrolling on inner marketing pages (shared with harbor). */
export function SiteSmoothScroll() {
  useEffect(() => SmoothScroll.mount(), []);
  return null;
}
