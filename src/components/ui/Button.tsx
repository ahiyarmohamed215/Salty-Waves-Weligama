import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "light" | "outline-light" | "whatsapp";
type Size = "sm" | "md" | "lg";

const base =
  "btn-wave inline-flex items-center justify-center gap-2 rounded-full font-semibold disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap text-center";

const variants: Record<Variant, string> = {
  primary:
    "btn-wave-primary bg-sunset text-white shadow-[0_12px_30px_-10px_rgb(238_120_69/0.72)] hover:shadow-[0_18px_42px_-10px_rgb(201_77_27/0.85)]",
  secondary:
    "btn-wave-secondary bg-ocean text-white shadow-soft hover:shadow-[0_18px_38px_-12px_rgb(35_127_131/0.6)]",
  ghost: "btn-wave-ghost text-ocean",
  light: "btn-wave-light bg-white text-ocean shadow-soft hover:shadow-lift",
  "outline-light":
    "btn-wave-outline border border-white/45 bg-white/[0.06] text-white backdrop-blur-md hover:border-teal-200/80",
  whatsapp:
    "btn-wave-whatsapp bg-[#25D366] text-white shadow-[0_12px_30px_-10px_rgb(37_211_102/0.7)] hover:shadow-[0_18px_38px_-10px_rgb(22_156_73/0.8)]",
};

const sizes: Record<Size, string> = {
  sm: "min-h-[2.45rem] px-4 py-2 text-sm",
  md: "min-h-[2.85rem] px-6 py-3 text-[0.95rem]",
  lg: "min-h-[3.35rem] px-7 py-3.5 text-base sm:px-8 sm:py-4",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  external,
  ...rest
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  external?: boolean;
} & Omit<ComponentProps<"a">, "href">) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass(variant, size, className)}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}
