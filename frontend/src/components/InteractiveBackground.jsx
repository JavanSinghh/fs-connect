import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function InteractiveBackground() {
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);

  const springX = useSpring(mouseX, { damping: 25, stiffness: 150 });
  const springY = useSpring(mouseY, { damping: 25, stiffness: 150 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-slate-950">
      {/* Cursor-reactive radial glow */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: useMotionTemplate(springX, springY),
        }}
      />

      {/* Static tech grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-100"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Subtle corner vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(2,6,23,0.7)_100%)] pointer-events-none" />
    </div>
  );
}

/**
 * Build a reactive radial-gradient string from two MotionValues.
 * We subscribe to the spring values and return a derived motion value.
 */
function useMotionTemplate(x, y) {
  const result = useMotionValue(buildGradient(-1000, -1000));

  useEffect(() => {
    const unsubX = x.on('change', () => {
      result.set(buildGradient(x.get(), y.get()));
    });
    const unsubY = y.on('change', () => {
      result.set(buildGradient(x.get(), y.get()));
    });
    return () => { unsubX(); unsubY(); };
  }, [x, y, result]);

  return result;
}

function buildGradient(px, py) {
  return `radial-gradient(600px circle at ${px}px ${py}px, rgba(79, 70, 229, 0.15), transparent 80%)`;
}
