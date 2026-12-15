import { type RefObject, useEffect, useRef } from "react";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

// Open modals, innermost last: only the top one reacts to Tab/Escape, so a
// confirmation opened over a form dialog does not close both at once.
const modalStack: object[] = [];
let scrollLocks = 0;
let savedOverflow = "";

export function focusableWithin(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((element) => !element.closest("[inert]"));
}

interface ModalFocusOptions {
  /** Called on Escape; omit for modals that must be answered explicitly. */
  onEscape?: () => void;
  /** "first" focuses the first control (menus, single-button alerts);
   * "container" focuses the dialog itself so its title is announced first. */
  initialFocus?: "first" | "container";
}

/** Modal behaviour shared by Dialog, the mobile navigation drawer and the
 * unprotected-instance warning: moves focus inside on open, keeps Tab
 * cycling within, handles Escape, locks page scroll and returns focus to
 * whatever opened the modal once it closes. */
export function useModalFocus(open: boolean, ref: RefObject<HTMLElement | null>, { onEscape, initialFocus = "container" }: ModalFocusOptions = {}) {
  // Callers pass inline closures; keeping the latest in a ref stops every
  // parent re-render from re-running the effect (which would steal focus).
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    if (!open) return;
    const container = ref.current;
    if (!container) return;
    const token = {};
    modalStack.push(token);
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (initialFocus === "first" && focusableWithin(container)[0]) {
      focusableWithin(container)[0].focus();
    } else {
      if (!container.hasAttribute("tabindex")) container.setAttribute("tabindex", "-1");
      container.focus();
    }

    if (scrollLocks === 0) {
      savedOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    scrollLocks += 1;

    const onKeyDown = (event: KeyboardEvent) => {
      if (modalStack[modalStack.length - 1] !== token) return;
      if (event.key === "Escape") {
        if (onEscapeRef.current) {
          event.preventDefault();
          onEscapeRef.current();
        }
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = focusableWithin(container);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === container || !container.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !container.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const index = modalStack.indexOf(token);
      if (index >= 0) modalStack.splice(index, 1);
      scrollLocks -= 1;
      if (scrollLocks === 0) document.body.style.overflow = savedOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open, ref, initialFocus]);
}
