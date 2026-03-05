import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

const variantConfig = {
  error: {
    icon: AlertCircle,
    classes: "bg-red-50 border-red-200 text-red-800",
  },
  warning: {
    icon: AlertTriangle,
    classes: "bg-amber-50 border-amber-200 text-amber-800",
  },
  info: {
    icon: Info,
    classes: "bg-blue-50 border-blue-200 text-blue-800",
  },
  success: {
    icon: CheckCircle2,
    classes: "bg-emerald-50 border-emerald-200 text-emerald-800",
  },
};

interface AlertProps {
  variant: keyof typeof variantConfig;
  children: React.ReactNode;
  className?: string;
}

export function Alert({ variant, children, className }: AlertProps) {
  const { icon: Icon, classes } = variantConfig[variant];

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg border p-4",
        classes,
        className
      )}
    >
      <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
      <div className="text-sm">{children}</div>
    </div>
  );
}
