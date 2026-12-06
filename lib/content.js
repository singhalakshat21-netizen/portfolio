import { cache } from "react";
import { defaultCollections, defaultSettings } from "./defaults.js";

const withIds = (items) => items.map((item, index) => ({ id: "default-" + index, ...item }));

// Reads everything the public site shows from the API. If the API is down the
// built-in defaults are used, so the site never goes blank.
export const loadContent = cache(async () => {
  const api = (process.env.API_URL || "http://localhost:4000").replace(/\/$/, "");
  let data = null;
  try {
    const response = await fetch(api + "/api/content", { cache: "no-store" });
    if (response.ok) data = await response.json();
  } catch (error) {
    console.error("Could not load content from the API:", error.message);
  }
  const collections = {};
  for (const name of Object.keys(defaultCollections)) collections[name] = data?.collections?.[name] ?? withIds(defaultCollections[name]);
  return {
    general: { ...defaultSettings.general, ...(data?.settings?.general || {}) },
    theme: { ...defaultSettings.theme, ...(data?.settings?.theme || {}) },
    customCss: data?.settings?.customCss || "",
    ...collections,
  };
});
