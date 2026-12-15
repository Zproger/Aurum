import { useTranslation } from "@/lib/i18n";

// First tab stop on every screen: jumps past the menu (or the public-mode
// banner) straight to the page. Rendered above the access gate so nothing
// the gate adds can come before it; every layout names its <main> #main-content.
export function SkipLink() {
  const { t } = useTranslation();
  return (
    <a
      href="#main-content"
      className="sr-only z-50 rounded-lg bg-surface-1 px-4 py-3 text-sm font-medium text-text-primary shadow-elevation-lg focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus-visible:outline-2 focus-visible:outline-focus"
    >
      {t("common.skipToContent")}
    </a>
  );
}
