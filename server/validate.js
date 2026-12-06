import { collections, generalFields, themeFields } from "../lib/schema.js";
import { defaultGeneral, defaultTheme } from "../lib/defaults.js";

const flat = (groups) => groups.flatMap((g) => g.fields);
const COLOR = /^(#[0-9a-fA-F]{3,8}|rgba?\([\d\s.,%/]+\))$/;
const FONT = /^[A-Za-z0-9 \-]{1,60}$/;
const SIZE = /^\d{2,4}(px|rem)$/;
const MEDIA_URL = /^\/api\/media\/[0-9a-f-]{8,40}$/i;

export class ValidationError extends Error {}

function cleanString(value, max) {
  return (typeof value === "string" ? value : value == null ? "" : String(value)).trim().slice(0, max);
}

function cleanUrl(value) {
  const v = cleanString(value, 500);
  if (!v) return "";
  if (!/^(https?:\/\/|mailto:)/i.test(v)) throw new ValidationError("Links must start with https://, http:// or mailto:");
  return v;
}

function cleanImage(value) {
  const v = cleanString(value, 500);
  if (!v) return "";
  if (MEDIA_URL.test(v) || /^https:\/\//i.test(v)) return v;
  throw new ValidationError("Images must be uploaded here or be an https:// link.");
}

function cleanList(value, max) {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split("\n") : [];
  return raw.map((v) => cleanString(v, max || 100)).filter(Boolean).slice(0, 40);
}

function cleanField(field, value) {
  switch (field.type) {
    case "textarea": return cleanString(value, field.max || 2000);
    case "list": return cleanList(value, field.max);
    case "url": return cleanUrl(value);
    case "image": return cleanImage(value);
    case "bool": return value === true || value === "true";
    case "select": return field.options.some((o) => o.value === value) ? value : field.options[0].value;
    case "color": {
      const v = cleanString(value, 60);
      if (!COLOR.test(v)) throw new ValidationError(field.label + " must be a hex colour such as #f97316.");
      return v;
    }
    case "font": {
      const v = cleanString(value, 60);
      if (!FONT.test(v)) throw new ValidationError(field.label + " may only contain letters, numbers, spaces and hyphens.");
      return v;
    }
    case "size": {
      const v = cleanString(value, 12);
      if (!SIZE.test(v)) throw new ValidationError(field.label + " must look like 1120px or 70rem.");
      return v;
    }
    default: return cleanString(value, field.max || 200);
  }
}

export function cleanItem(collection, input) {
  const def = collections[collection];
  if (!def) throw new ValidationError("Unknown collection.");
  const data = {};
  for (const field of def.fields) {
    data[field.name] = cleanField(field, input?.[field.name]);
    if (field.required && !data[field.name]) throw new ValidationError(field.label + " is required.");
  }
  return data;
}

export function cleanSetting(key, input) {
  if (key === "customCss") {
    // "<" is stripped so the CSS can never close the <style> tag it is injected into.
    return cleanString(input, 60000).replace(/</g, "");
  }
  const fields = key === "general" ? flat(generalFields) : key === "theme" ? flat(themeFields) : null;
  const base = key === "general" ? defaultGeneral : defaultTheme;
  if (!fields) throw new ValidationError("Unknown setting.");
  const out = {};
  for (const field of fields) {
    const value = input && field.name in input ? input[field.name] : base[field.name];
    if (field.name === "fontsUrl") {
      const v = cleanString(value, 600);
      if (v && !/^https:\/\/fonts\.googleapis\.com\//.test(v)) throw new ValidationError("Fonts URL must start with https://fonts.googleapis.com/");
      out[field.name] = v;
    } else out[field.name] = cleanField(field, value);
  }
  return out;
}
