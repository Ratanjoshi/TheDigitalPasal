import { LangType } from "../locale/language";
export const currentLanguage: LangType = "en";
export const CurrencySign = "Rs. ";

function browserOrigin() {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

function browserWsBase() {
  if (typeof window === "undefined") return "";
  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  return `${protocol}://${window.location.host}`;
}

// Prefer build-time env; fall back to same-origin so one production build
// works on cloth.servecafe.app, togssic.yourhousing.com, etc.
export const BACKEND_BASE_URL =
  import.meta.env.VITE_BACKEND_BASE_URL || `${browserOrigin()}/api/v1/`;
export const IMAGE_BASE_URL =
  import.meta.env.VITE_IMAGE_BASE_URL || browserOrigin();
export const FRONTEND_BASE_URL =
  import.meta.env.VITE_FRONTEND_BASE_URL || browserOrigin();
export const WEBSOCKET_URL =
  import.meta.env.VITE_WEBSOCKET_BASE_URL || browserWsBase();
export const sk = import.meta.env.VITE_SITE_KEY;
