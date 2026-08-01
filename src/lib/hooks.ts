import { useEffect } from "react";

/**
 * Set `document.title` on mount and when deps change.
 * Pass `null` to keep the default title ("Nexus").
 */
export function useDocumentTitle(title: string | null, deps: unknown[] = []) {
  useEffect(() => {
    const base = "Nexus";
    document.title = title ? `${title} · ${base}` : base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
