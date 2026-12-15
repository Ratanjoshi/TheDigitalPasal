export type SocialAccount = { fullName: string; email: string };
export type SocialProvider = "google" | "facebook";

type GoogleTokenClient = { requestAccessToken: () => void };

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string }) => void;
            error_callback: () => void;
          }) => GoogleTokenClient;
        };
      };
    };
    FB?: {
      init: (config: { appId: string; version: string }) => void;
      login: (
        callback: (response: { authResponse?: unknown }) => void,
        options: { scope: string },
      ) => void;
      api: (
        path: string,
        params: { fields: string },
        callback: (profile: { name?: string; email?: string }) => void,
      ) => void;
    };
  }
}

const clientIds: Record<SocialProvider, string | undefined> = {
  google: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID,
};

const scripts: Record<SocialProvider, string> = {
  google: "https://accounts.google.com/gsi/client",
  facebook: "https://connect.facebook.net/en_US/sdk.js",
};

export const isProviderConfigured = (provider: SocialProvider) => Boolean(clientIds[provider]);

/** Loads the provider script early, so the sign-in popup opens directly from the click. */
export function loadProvider(provider: SocialProvider) {
  if (!isProviderConfigured(provider) || document.getElementById(`${provider}-sdk`)) return;
  const script = document.createElement("script");
  script.id = `${provider}-sdk`;
  script.src = scripts[provider];
  script.async = true;
  script.onload = () => {
    if (provider === "facebook") {
      window.FB?.init({ appId: clientIds.facebook!, version: "v23.0" });
    }
  };
  script.onerror = () => script.remove();
  document.head.appendChild(script);
}

function signInWithGoogle() {
  return new Promise<SocialAccount>((resolve, reject) => {
    if (!window.google) return reject(new Error("Google is still loading. Please try again."));
    const cancelled = () => reject(new Error("Google sign-in was cancelled."));
    window.google.accounts.oauth2
      .initTokenClient({
        client_id: clientIds.google!,
        scope: "openid email profile",
        error_callback: cancelled,
        callback: async ({ access_token }) => {
          if (!access_token) return cancelled();
          try {
            const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
              headers: { Authorization: `Bearer ${access_token}` },
            });
            if (!response.ok) throw new Error("Could not read your Google profile.");
            const profile = (await response.json()) as { name: string; email: string };
            resolve({ fullName: profile.name, email: profile.email });
          } catch (error) {
            reject(error);
          }
        },
      })
      .requestAccessToken();
  });
}

function signInWithFacebook() {
  return new Promise<SocialAccount>((resolve, reject) => {
    const facebook = window.FB;
    if (!facebook) return reject(new Error("Facebook is still loading. Please try again."));
    facebook.login(
      ({ authResponse }) => {
        if (!authResponse) return reject(new Error("Facebook sign-in was cancelled."));
        facebook.api("/me", { fields: "name,email" }, ({ name, email }) => {
          if (!name) return reject(new Error("Could not read your Facebook profile."));
          resolve({ fullName: name, email: email ?? "" });
        });
      },
      { scope: "public_profile,email" },
    );
  });
}

export const signInWith = (provider: SocialProvider) =>
  provider === "google" ? signInWithGoogle() : signInWithFacebook();
