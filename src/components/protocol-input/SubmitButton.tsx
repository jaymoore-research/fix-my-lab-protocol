"use client";

import { motion } from "framer-motion";
import { Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SubmitButtonProps {
  loading: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export function SubmitButton({ loading, disabled, onClick }: SubmitButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={!loading && !disabled ? { scale: 1.02 } : undefined}
      whileTap={!loading && !disabled ? { scale: 0.98 } : undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-base font-medium text-white transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
        "bg-primary-600 hover:bg-primary-700"
      )}
    >
      {loading ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <Send className="h-5 w-5" />
          Analyze Protocol
        </>
      )}
    </motion.button>
  );
}
