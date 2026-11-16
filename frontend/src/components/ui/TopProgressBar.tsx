"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

/**
 * Top progress bar — shows during page transitions.
 * Animates from 0 → 90% quickly, then completes. Bright gradient + glow
 * so it stays visible on both light and dark backgrounds.
 */
export function TopProgressBar() {
  const [loading, setLoading] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {loading && !reducedMotion && (
        <motion.div
          className="fixed left-0 top-0 z-[100] h-1 w-full"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="h-full rounded-r-full bg-[#2b438c]"
            style={{ transformOrigin: 'left center' }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: [0, .7, 1] }}
            transition={{
              duration: 0.85,
              times: [0, 0.6, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
