"use client";

import { motion } from "framer-motion";

export function StreamingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-4">
      <span className="text-sm text-gray-500 mr-2">Analyzing</span>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="h-2 w-2 rounded-full bg-primary-500"
          animate={{ y: [0, -6, 0] }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
