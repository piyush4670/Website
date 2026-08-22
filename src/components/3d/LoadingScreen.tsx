"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Cinematic first-visit loading overlay. Progress is simulated smoothly and
 * synchronised with actual page readiness — it never blocks longer than the
 * timeout even if assets hang.
 */
export function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Skip entirely on subsequent client-side navigations this session.
    if (sessionStorage.getItem("apex-loaded")) {
      setDone(true);
      return;
    }
    let value = 0;
    const interval = setInterval(() => {
      value = Math.min(value + Math.random() * 16 + 6, 96);
      setProgress(Math.round(value));
    }, 160);

    const finish = () => {
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setDone(true);
        sessionStorage.setItem("apex-loaded", "1");
      }, 450);
    };

    const timeout = setTimeout(finish, 2400);
    if (document.readyState === "complete") {
      setTimeout(finish, 1200);
    } else {
      window.addEventListener("load", finish, { once: true });
    }
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
      window.removeEventListener("load", finish);
    };
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          exit={{ opacity: 0, transition: { duration: 0.6, ease: "easeInOut" } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-carbon-950"
          aria-label="Loading"
        >
          <motion.p
            initial={{ opacity: 0, letterSpacing: "0.2em" }}
            animate={{ opacity: 1, letterSpacing: "0.5em" }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-display text-3xl font-light text-steel-100"
          >
            APEX
          </motion.p>
          <p className="mt-4 text-[10px] uppercase tracking-[0.4em] text-steel-400">
            Loading experience
          </p>
          <div className="mt-8 h-px w-48 overflow-hidden bg-carbon-700">
            <motion.div
              className="h-full bg-accent-500"
              animate={{ width: `${progress}%` }}
              transition={{ ease: "easeOut" }}
            />
          </div>
          <p className="mt-3 font-mono text-xs text-steel-400">{progress}%</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
