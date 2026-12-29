"use client";

import React, { useEffect, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from "framer-motion";

/**
 * Global Scroll Progress Aurora Ribbon + Velocity Direction Glow
 * Smoothly advances when scrolling DOWN and rewinds when scrolling UP.
 */
export function GlobalScrollTelemetry() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress, scrollY } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.0005,
  });

  const scrollVelocity = useVelocity(scrollY);
  const [direction, setDirection] = useState<"down" | "up">("down");
  const [isMoving, setIsMoving] = useState(false);

  useEffect(() => {
    let idleTimer: number | null = null;
    const unsub = scrollVelocity.on("change", (v) => {
      if (Math.abs(v) > 25) {
        setDirection(v > 0 ? "down" : "up");
        setIsMoving(true);
        if (idleTimer) window.clearTimeout(idleTimer);
        idleTimer = window.setTimeout(() => setIsMoving(false), 450);
      }
    });
    return () => {
      unsub();
      if (idleTimer) window.clearTimeout(idleTimer);
    };
  }, [scrollVelocity]);

  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[3px]"
    >
      {/* Subtle full-width track */}
      <div className="absolute inset-0 bg-white/[0.04]" />

      {/* Bidirectional spring-damped progress bar */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className={`relative h-full w-full origin-left transition-[filter] duration-300 ${
          direction === "down"
            ? "bg-gradient-to-r from-[#5b52ff] via-[#2be6c8] to-[#fde68a]"
            : "bg-gradient-to-r from-[#f97316] via-[#fbbf24] to-[#7c6cff]"
        } ${isMoving ? "brightness-125" : "brightness-100"}`}
      >
        {/* Glowing traveling spark tip */}
        <span
          className={`absolute right-0 top-1/2 -translate-y-1/2 h-2.5 w-8 rounded-full blur-[4px] transition-opacity duration-300 ${
            isMoving ? "opacity-100" : "opacity-55"
          } ${
            direction === "down"
              ? "bg-[#5eead4]"
              : "bg-[#fbbf24]"
          }`}
        />
      </motion.div>
    </div>
  );
}

interface BidirectionalRevealProps {
  children: React.ReactNode;
  className?: string;
  direction?: "up" | "down" | "left" | "right" | "scale";
  delay?: number;
  duration?: number;
  distance?: number;
  blur?: boolean;
  amount?: number;
}

/**
 * Bidirectional Scroll Reveal (HyperFrames motion.md optical focus-in):
 * Animates smoothly whether scrolling DOWN into a section OR scrolling BACK UP into it!
 */
export function BidirectionalReveal({
  children,
  className,
  direction = "up",
  delay = 0,
  duration = 0.68,
  distance = 28,
  blur = true,
  amount = 0.16,
}: BidirectionalRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initialOffset =
    direction === "up"
      ? { y: distance, x: 0, scale: 0.985 }
      : direction === "down"
        ? { y: -distance, x: 0, scale: 0.985 }
        : direction === "left"
          ? { x: -distance, y: 0, scale: 0.985 }
          : direction === "right"
            ? { x: distance, y: 0, scale: 0.985 }
            : { x: 0, y: 16, scale: 0.93 };

  return (
    <motion.div
      initial={{
        opacity: 0,
        ...initialOffset,
        ...(blur ? { filter: "blur(6px)" } : {}),
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        ...(blur ? { filter: "blur(0px)" } : {}),
      }}
      viewport={{
        once: false,
        amount,
        margin: "-3% 0px -3% 0px",
      }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
