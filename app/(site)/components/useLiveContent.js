"use client";

import { useCallback, useEffect, useState } from "react";
import { themeToCss } from "../../../lib/theme.js";

export function useLiveContent(initialContent) {
  const [content, setContent] = useState(initialContent);
  const [syncState, setSyncState] = useState("connecting");

  const refreshContent = useCallback(async () => {
    try {
      const response = await fetch("/api/content", { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      setContent((prev) => {
        const nextTheme = { ...prev.theme, ...(data.settings?.theme ?? {}) };
        const nextCustomCss = data.settings?.customCss ?? prev.customCss;

        if (typeof document !== "undefined") {
          const themeStyle = document.getElementById("theme-variables");
          if (themeStyle) themeStyle.textContent = themeToCss(nextTheme);

          let customStyle = document.getElementById("custom-css");
          if (nextCustomCss) {
            if (!customStyle) {
              customStyle = document.createElement("style");
              customStyle.id = "custom-css";
              document.body.appendChild(customStyle);
            }
            customStyle.textContent = nextCustomCss;
          } else if (customStyle) {
            customStyle.remove();
          }

          if (data.settings?.general?.siteTitle) {
            document.title = data.settings.general.siteTitle;
          }
        }

        return {
          general: { ...prev.general, ...(data.settings?.general ?? {}) },
          theme: nextTheme,
          customCss: nextCustomCss,
          projects: data.collections?.projects ?? prev.projects,
          services: data.collections?.services ?? prev.services,
          steps: data.collections?.steps ?? prev.steps,
          reasons: data.collections?.reasons ?? prev.reasons,
          quote: data.collections?.quote ?? prev.quote,
          faqs: data.collections?.faqs ?? prev.faqs,
          metrics: data.collections?.metrics ?? prev.metrics,
        };
      });
      setSyncState("synced");
      setTimeout(() => setSyncState("live"), 2200);
    } catch {
      /* keep existing content if transient network error occurs */
    }
  }, []);

  useEffect(() => {
    let closed = false;
    const source = new EventSource("/api/events");

    source.addEventListener("connected", () => {
      if (!closed) setSyncState("live");
    });

    source.addEventListener("contentUpdated", () => {
      if (!closed) {
        void refreshContent();
      }
    });

    source.onerror = () => {
      if (!closed) setSyncState("connecting");
    };

    return () => {
      closed = true;
      source.close();
    };
  }, [refreshContent]);

  return { content, syncState, refreshContent };
}
