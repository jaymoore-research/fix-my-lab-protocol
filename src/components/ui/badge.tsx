import { cn } from "@/lib/utils/cn";

const variantStyles = {
  critical: "bg-red-100 text-red-800 border-red-200",
  error: "bg-red-100 text-red-800 border-red-200",
  warning: "bg-amber-100 text-amber-800 border-amber-200",
  info: "bg-blue-100 text-blue-800 border-blue-200",
  pass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  premium: "bg-purple-100 text-purple-800 border-purple-200",
};

interface BadgeProps {
  variant: keyof typeof variantStyles;
  children: React.ReactNode;
  className?: string;
}

function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export { Badge };
export type { BadgeProps };
