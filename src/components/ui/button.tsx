import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithRef } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group rounded-none inline-flex min-h-12 items-center justify-center gap-3 px-5 text-sm font-semibold transition-[background-color,color,border-color,transform] duration-[var(--duration-base)] ease-[var(--ease-standard)] focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-45 active:scale-[.985] motion-reduce:transition-none motion-reduce:active:scale-100",
  {
    variants: {
      variant: {
        primary:
          "border border-brand-900 bg-brand-900 text-white hover:border-accent hover:bg-accent",
        secondary:
          "border border-graphite bg-transparent text-graphite hover:bg-graphite hover:text-white",
        ghost:
          "border border-transparent bg-transparent text-graphite hover:border-line hover:bg-surface-muted",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);
/** Native controls such as tabs, gallery thumbnails and menu toggles keep their own layout. */
export function ButtonControl({
  className,
  ...props
}: ComponentPropsWithRef<"button">) {
  return <button className={cn(className, "rounded-none")} {...props} />;
}

type Props = ComponentPropsWithRef<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    arrow?: boolean;
    inverse?: boolean;
  };
export function Button({
  asChild,
  className,
  variant = "primary",
  inverse,
  arrow,
  children,
  ...props
}: Props) {
  const classes = cn(
    buttonVariants({ variant }),
    inverse &&
      (variant === "primary"
        ? "border-white bg-white text-brand-950 hover:border-[#beefd9] hover:bg-[#beefd9]"
        : "border-white bg-transparent text-white hover:bg-white hover:text-brand-950"),
    className,
    "rounded-none",
  );
  if (asChild) {
    return (
      <Slot className={classes} {...props}>
        {children}
      </Slot>
    );
  }
  return (
    <ButtonControl className={classes} {...props}>
      {children}
      {arrow && <ArrowRight aria-hidden className="motion-arrow size-4" />}
    </ButtonControl>
  );
}
export const PrimaryButton = (props: Props) => (
  <Button variant="primary" {...props} />
);
export const SecondaryButton = (props: Props) => (
  <Button variant="secondary" {...props} />
);
export const GhostButton = (props: Props) => (
  <Button variant="ghost" {...props} />
);
