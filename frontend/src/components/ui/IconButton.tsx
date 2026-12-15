import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Tone = "default" | "danger" | "success";

const TONE_CLASSES: Record<Tone, string> = {
  default: "hover:text-text-primary",
  danger: "hover:text-danger",
  success: "hover:text-success",
};

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  /** Spoken (and tooltip) name. Name the record too — "Edit: Groceries",
   * not a bare "Edit" repeated on every row. */
  label: string;
  tone?: Tone;
}

/** Icon-only row action: a 44px touch target with a visible keyboard focus
 * ring, whatever the icon's own size. */
export function IconButton({ label, tone = "default", className, type = "button", ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}
