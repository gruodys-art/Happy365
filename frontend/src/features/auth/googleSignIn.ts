import { GOOGLE_CLIENT_ID, IS_E2E } from "../../api/client";

const E2E_GOOGLE_TOKEN = "e2e-google:e2e-user:e2e@example.com";

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }) => void;
  prompt: () => void;
  renderButton: (
    parent: HTMLElement,
    options: { type?: string; text?: string; theme?: string; size?: string },
  ) => void;
};

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

export function isGoogleSignInConfigured(): boolean {
  return IS_E2E || GOOGLE_CLIENT_ID.length > 0;
}

export async function requestGoogleIdToken(): Promise<string> {
  if (IS_E2E) {
    return E2E_GOOGLE_TOKEN;
  }

  if (!GOOGLE_CLIENT_ID) {
    throw new Error("Google sign-in is unavailable right now.");
  }

  await loadGoogleIdentityScript();
  const googleId = window.google?.accounts?.id;
  if (!googleId) {
    throw new Error("Google sign-in did not finish.");
  }

  return new Promise((resolve, reject) => {
    const host = document.createElement("div");
    host.style.position = "fixed";
    host.style.left = "-9999px";
    document.body.appendChild(host);

    const finish = (callback: () => void) => {
      host.remove();
      callback();
    };

    googleId.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => {
        if (response.credential) {
          finish(() => resolve(response.credential as string));
          return;
        }
        finish(() => reject(new Error("Google sign-in did not finish.")));
      },
    });

    googleId.renderButton(host, {
      type: "standard",
      text: "continue_with",
      theme: "outline",
      size: "large",
    });

    const button = host.querySelector<HTMLElement>("div[role='button']");
    if (button) {
      button.click();
      return;
    }

    googleId.prompt();
  });
}

function loadGoogleIdentityScript(): Promise<void> {
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      "script[data-happy365-gis='true']",
    );
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () =>
        reject(new Error("Google sign-in did not finish.")),
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.dataset.happy365Gis = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google sign-in did not finish."));
    document.head.appendChild(script);
  });
}
