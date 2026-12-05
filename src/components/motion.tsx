"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from "framer-motion";

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const SPRING_GENTLE = {
  type: "spring" as const,
  stiffness: 320,
  damping: 28,
  mass: 0.8,
};

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 460,
  damping: 32,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.15,
} as const;

export function PageTransition({
  children,
  routeKey,
}: {
  children: React.ReactNode;
  routeKey: string;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={routeKey}
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? { opacity: 1 } : { opacity: 0, y: -4 }}
        transition={{ duration: reduced ? 0 : 0.2, ease: EASE_EDITORIAL }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function Reveal({
  children,
  delay = 0,
  y = 16,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: reduced ? 0 : 0.42, delay, ease: EASE_EDITORIAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  stagger = 0.045,
  delayChildren = 0.04,
  className = "",
  inView = false,
}: {
  children: React.ReactNode;
  stagger?: number;
  delayChildren?: number;
  className?: string;
  inView?: boolean;
}) {
  const reduced = useReducedMotion();
  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduced ? 0 : stagger,
        delayChildren: reduced ? 0 : delayChildren,
      },
    },
  };

  if (inView) {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
  y = 14,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      variants={{
        hidden: reduced ? { opacity: 1 } : { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: reduced ? 0 : 0.36, ease: EASE_EDITORIAL },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 120, damping: 22, mass: 0.7 });
  const [display, setDisplay] = useState<number>(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    if (inView) {
      mv.set(value);
    }
  }, [value, inView, mv, reduced]);

  useEffect(() => {
    if (reduced) return;
    const unsub = spring.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
    return () => unsub();
  }, [spring, reduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
      {suffix}
    </span>
  );
}

export function AnimatedProgress({
  percent,
  barClassName = "bg-indigo-600",
  trackClassName = "bg-stone-100",
  heightClassName = "h-1.5",
  delay = 0,
}: {
  percent: number;
  barClassName?: string;
  trackClassName?: string;
  heightClassName?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div className={`w-full overflow-hidden rounded-full ${trackClassName} ${heightClassName}`}>
      <motion.div
        className={`h-full rounded-full ${barClassName}`}
        initial={reduced ? { width: `${clamped}%` } : { width: "0%" }}
        whileInView={{ width: `${clamped}%` }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: reduced ? 0 : 0.65, delay, ease: EASE_EDITORIAL }}
      />
    </div>
  );
}

export function HoverCard({
  children,
  className = "",
  layout = false,
}: {
  children: React.ReactNode;
  className?: string;
  layout?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      layout={layout}
      whileHover={reduced ? undefined : { y: -3 }}
      transition={SPRING_GENTLE}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionButton({
  children,
  className = "",
  ...props
}: HTMLMotionProps<"button">) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      whileHover={reduced || props.disabled ? undefined : { y: -1 }}
      whileTap={reduced || props.disabled ? undefined : { scale: 0.975 }}
      transition={SPRING_SNAPPY}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function MotionToast({
  message,
  tone = "success",
}: {
  message: { text: string; type?: "success" | "info" | "error" } | null;
  tone?: "success" | "info" | "error";
}) {
  const resolved = message?.type || tone;
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
          className={`rounded-xl border px-4 py-3 text-xs font-medium shadow-xs ${
            resolved === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : resolved === "info"
              ? "border-sky-200 bg-sky-50 text-sky-900"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {message.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function MotionModal({
  open,
  onClose,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: reduced ? 0 : 0.22, ease: EASE_EDITORIAL }}
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl`}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
