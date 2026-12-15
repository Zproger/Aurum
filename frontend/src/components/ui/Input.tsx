import type { InputHTMLAttributes, LabelHTMLAttributes, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// Same 44px height as Button; a visible focus ring (not just a border tint)
// for keyboard users; 16px text on phones so iOS Safari does not zoom the
// page when a field gets focus, the usual 14px from sm up.
const FIELD_CLASSES =
  "h-11 w-full rounded-lg border border-border bg-surface-1 px-3 text-base text-text-primary outline-none focus:border-focus focus-visible:ring-2 focus-visible:ring-focus/50 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        FIELD_CLASSES,
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        FIELD_CLASSES,
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Label({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1 block text-xs font-medium text-text-secondary", className)} {...props} />;
}
