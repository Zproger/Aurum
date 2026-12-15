import { useCallback, useEffect, useRef, useState } from "react";

export type LocalStatementDocument = {
  fileName: string;
  // Kept in memory so PDFs can be rendered from their bytes (no blob: fetch).
  file: File;
  kind: "pdf" | "image" | "unsupported";
  url: string;
};

const SAFE_INLINE_IMAGE_TYPES = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

// Browsers that do not report a MIME type for the picked file (Telegram's
// in-app WebView, some Android and Windows file pickers) send "" or a generic
// binary type. Only then is the file's own signature consulted.
const UNTYPED_MIME_TYPES = new Set(["", "application/octet-stream", "binary/octet-stream"]);
const PDF_SIGNATURE = "%PDF-";

/** True when an untyped file starts with the PDF signature. Safe because a
 * PDF is only ever drawn by pdf.js into canvases (see PdfPreview), never
 * loaded as same-origin frame content, so a renamed HTML file gains nothing. */
export async function isUntypedPdf(file: File): Promise<boolean> {
  if (!UNTYPED_MIME_TYPES.has(file.type)) return false;
  const head = new Uint8Array(await file.slice(0, PDF_SIGNATURE.length).arrayBuffer());
  return String.fromCharCode(...head) === PDF_SIGNATURE;
}

export function previewKind(file: File): LocalStatementDocument["kind"] {
  // Trust the browser-provided MIME type, not the extension. A renamed HTML
  // file must never become same-origin iframe content just because it ends in
  // .pdf, and script-capable SVG stays on the download-only fallback path.
  if (file.type === "application/pdf") return "pdf";
  if (SAFE_INLINE_IMAGE_TYPES.has(file.type)) return "image";
  return "unsupported";
}

export function useLocalStatementDocument() {
  const activeUrl = useRef<string | null>(null);
  const [document, setDocument] = useState<LocalStatementDocument | null>(null);

  const clearDocument = useCallback(() => {
    if (activeUrl.current) {
      URL.revokeObjectURL(activeUrl.current);
      activeUrl.current = null;
    }
    setDocument(null);
  }, []);

  const selectDocument = useCallback((file: File) => {
    if (activeUrl.current) URL.revokeObjectURL(activeUrl.current);
    const url = URL.createObjectURL(file);
    activeUrl.current = url;
    const kind = previewKind(file);
    setDocument({ fileName: file.name, file, kind, url });
    if (kind !== "unsupported") return;
    void isUntypedPdf(file).then((pdf) => {
      // Ignore the answer if another file was picked (or cleared) meanwhile.
      if (!pdf || activeUrl.current !== url) return;
      URL.revokeObjectURL(url);
      // Re-typed so "Open in new tab" opens the PDF viewer instead of a download.
      const typedUrl = URL.createObjectURL(new Blob([file], { type: "application/pdf" }));
      activeUrl.current = typedUrl;
      setDocument({ fileName: file.name, file, kind: "pdf", url: typedUrl });
    }).catch(() => undefined);
  }, []);

  useEffect(
    () => () => {
      if (activeUrl.current) URL.revokeObjectURL(activeUrl.current);
    },
    []
  );

  return { document, selectDocument, clearDocument };
}
