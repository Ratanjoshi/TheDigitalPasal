import { jwtDecode } from "jwt-decode";
import { deleteToken, getToken } from "./tokenHandler";

let loggingOut = false;

export function isTokenExpired(token?: string | null): boolean {
  if (!token) return true;

  try {
    const { exp } = jwtDecode<{ exp: number }>(token);
    return !exp || exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

export function isLoginRequest(url?: string): boolean {
  if (!url) return false;
  return url.includes("auth/login");
}

export function isSessionExpiredApiError(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("status" in error)) {
    return false;
  }

  const status = Number((error as { status: number }).status);
  const data = (error as { data?: { msg?: string; message?: string } }).data;
  const message = `${data?.msg ?? ""} ${data?.message ?? ""}`.trim();

  if (status === 401) {
    return /user info not found/i.test(message);
  }

  if (status === 403) {
    if (/permission/i.test(message) || /access denied/i.test(message)) {
      return false;
    }

    return /session expired|token expired|token not found|malformed token|authentication failed|non authorized/i.test(
      message,
    );
  }

  return false;
}

function clearPersistedAuth() {
  try {
    const persistRoot = localStorage.getItem("persist:root");
    if (!persistRoot) return;

    const parsed = JSON.parse(persistRoot) as Record<string, string>;
    if (!parsed.auth) return;

    parsed.auth = JSON.stringify({
      clientAccess: [],
      roleId: null,
      roleType: "",
      id: null,
      serverAccess: [],
      token: "",
      username: "",
      expiry: null,
    });
    localStorage.setItem("persist:root", JSON.stringify(parsed));
  } catch {
    // ignore corrupt persist payload
  }
}

export function forceLogout(options?: { message?: string }) {
  if (loggingOut) return;
  loggingOut = true;

  deleteToken("token");
  clearPersistedAuth();

  if (options?.message) {
    sessionStorage.setItem("auth:logout-message", options.message);
  }

  if (window.location.pathname.startsWith("/admin")) {
    window.location.replace("/");
    return;
  }

  loggingOut = false;
}

export function getStoredToken(): string | null {
  return getToken("token");
}
