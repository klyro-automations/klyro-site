import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

const buttonStyles = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-[color,background-color,border-color,transform,box-shadow] duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-white hover:bg-accent-light hover:shadow-glow-lime",
        secondary:
          "border border-border-strong bg-surface text-foreground hover:border-muted-2 hover:bg-surface-2",
        ghost: "text-foreground hover:text-accent",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-[13px]",
        lg: "h-12 px-7 text-[15px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

type ButtonProps = VariantProps<typeof buttonStyles> &
  (
    | ({ href: string } & Omit<ComponentPropsWithoutRef<typeof Link>, "href">)
    | ({ href?: undefined } & ComponentPropsWithoutRef<"button">)
  );

/** A link when it has an href, otherwise a button. Either way it keeps everything else it is given, such as onClick. */
export function Button({ className, variant, size, ...props }: ButtonProps) {
  const classes = cn(buttonStyles({ variant, size }), className);

  if (props.href !== undefined) return <Link {...props} className={classes} />;
  return <button {...props} className={classes} />;
}
