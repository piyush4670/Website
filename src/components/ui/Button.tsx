"use client";

import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-steel-100 text-carbon-950 hover:bg-white hover:shadow-glow active:scale-[0.98]",
  secondary:
    "border border-carbon-500 text-steel-100 hover:border-accent-500 hover:text-accent-400 active:scale-[0.98]",
  ghost: "text-steel-300 hover:text-steel-100 hover:bg-carbon-800",
  danger:
    "border border-danger/40 text-danger hover:bg-danger/10 active:scale-[0.98]",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-8 text-sm md:h-14 md:px-10",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[0.14em] uppercase transition-all duration-300 disabled:opacity-40 disabled:pointer-events-none select-none";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  href?: string;
  loading?: boolean;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = "primary", size = "md", href, loading, className, children, ...props },
    ref,
  ) {
    const classes = cn(baseClasses, variantClasses[variant], sizeClasses[size], className);
    if (href) {
      return (
        <Link href={href} className={classes} data-cursor="pointer">
          {children}
        </Link>
      );
    }
    return (
      <button ref={ref} className={classes} data-cursor="pointer" {...props}>
        {loading && (
          <span
            aria-hidden
            className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {children}
      </button>
    );
  },
);
