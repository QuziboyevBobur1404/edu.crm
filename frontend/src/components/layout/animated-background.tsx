'use client';

import { motion, useReducedMotion } from 'framer-motion';

type OrbConfig = {
  width: number;
  height: number;
  color: string;
  blur: number;
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
  dx: number[];
  dy: number[];
  duration: number;
};

const ORBS: OrbConfig[] = [
  {
    width: 650,
    height: 650,
    color: 'hsla(220, 82%, 60%, 0.22)',
    blur: 100,
    top: '-10%',
    left: '-8%',
    dx: [0, 90, -50, 0],
    dy: [0, 70, -35, 0],
    duration: 22,
  },
  {
    width: 700,
    height: 700,
    color: 'hsla(270, 70%, 62%, 0.18)',
    blur: 110,
    top: '10%',
    right: '-14%',
    dx: [0, -110, 55, 0],
    dy: [0, 90, -45, 0],
    duration: 28,
  },
  {
    width: 540,
    height: 540,
    color: 'hsla(190, 80%, 58%, 0.18)',
    blur: 90,
    bottom: '-8%',
    left: '28%',
    dx: [0, -70, 95, 0],
    dy: [0, -90, 45, 0],
    duration: 25,
  },
  {
    width: 400,
    height: 400,
    color: 'hsla(245, 75%, 65%, 0.14)',
    blur: 80,
    top: '48%',
    left: '8%',
    dx: [0, 130, -65, 0],
    dy: [0, -70, 90, 0],
    duration: 32,
  },
];

export function AnimatedBackground() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
    >
      <div className="animated-mesh-gradient absolute inset-0" />

      {ORBS.map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: orb.width,
            height: orb.height,
            background: `radial-gradient(circle at center, ${orb.color} 0%, transparent 70%)`,
            filter: `blur(${orb.blur}px)`,
            top: orb.top,
            left: orb.left,
            right: orb.right,
            bottom: orb.bottom,
          }}
          animate={
            shouldReduceMotion
              ? {}
              : { x: orb.dx, y: orb.dy }
          }
          transition={{
            duration: orb.duration,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
