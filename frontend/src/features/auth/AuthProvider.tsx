import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fetchMe, loginWithGoogle, logout } from "../../api/auth.api";
import type { AuthMeResponse } from "../../types/api";
import {
  clearSessionToken,
  getOrCreateBrowserId,
  getSessionToken,
  setSessionToken,
} from "./identityStorage";
import { isGoogleSignInConfigured, requestGoogleIdToken } from "./googleSignIn";

const SIGN_IN_ERROR =
  "Google sign-in did not finish. You can keep going on this browser, or try again.";
const SIGN_IN_UNAVAILABLE =
  "Google sign-in is unavailable right now. You can keep going on this browser.";
const SIGN_OUT_ERROR = "Sign out did not finish. You can try again.";
const SIGN_IN_CONFIRMATION =
  "Days from this browser were added where this Google account did not already have them. Days saved on this browser stay here if you sign out.";
const SIGN_OUT_CONFIRMATION =
  "You’re signed out. Days saved on this browser are still here.";
const PROFILE_LOAD_ERROR = "Your profile could not be opened just now.";

type AuthContextValue = {
  me: AuthMeResponse | null;
  meLoading: boolean;
  meError: string | null;
  identityKey: string;
  signingIn: boolean;
  signingOut: boolean;
  googleAvailable: boolean;
  error: string | null;
  confirmation: string | null;
  refreshMe: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function fallbackIdentityKey(): string {
  const sessionToken = getSessionToken();
  if (sessionToken) {
    return `session:${sessionToken}`;
  }
  return `guest:${getOrCreateBrowserId()}`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<AuthMeResponse | null>(null);
  const [meLoading, setMeLoading] = useState(true);
  const [meError, setMeError] = useState<string | null>(null);
  const [identityKey, setIdentityKey] = useState("guest");
  const [signingIn, setSigningIn] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const googleAvailable = isGoogleSignInConfigured();

  const refreshMe = useCallback(async () => {
    getOrCreateBrowserId();
    setMeLoading(true);
    setMeError(null);
    try {
      const current = await fetchMe();
      setMe(current);
      setIdentityKey(
        current.kind === "google"
          ? `google:${current.user.id}`
          : `guest:${current.browserId}`,
      );
    } catch {
      setMe(null);
      setMeError(PROFILE_LOAD_ERROR);
      setIdentityKey(fallbackIdentityKey());
    } finally {
      setMeLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setError(null);
    setConfirmation(null);
    try {
      if (!googleAvailable) {
        setError(SIGN_IN_UNAVAILABLE);
        return;
      }
      const idToken = await requestGoogleIdToken();
      const result = await loginWithGoogle({
        idToken,
        browserId: getOrCreateBrowserId(),
      });
      setSessionToken(result.sessionToken);
      await refreshMe();
      setConfirmation(SIGN_IN_CONFIRMATION);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message.toLowerCase().includes("unavailable") || message.includes("not configured")) {
        setError(SIGN_IN_UNAVAILABLE);
      } else {
        setError(SIGN_IN_ERROR);
      }
    } finally {
      setSigningIn(false);
    }
  }, [googleAvailable, refreshMe]);

  const signOut = useCallback(async () => {
    setSigningOut(true);
    setError(null);
    setConfirmation(null);
    try {
      if (getSessionToken()) {
        await logout();
      }
      clearSessionToken();
      await refreshMe();
      setConfirmation(SIGN_OUT_CONFIRMATION);
    } catch {
      setError(SIGN_OUT_ERROR);
    } finally {
      setSigningOut(false);
    }
  }, [refreshMe]);

  const value = useMemo(
    () => ({
      me,
      meLoading,
      meError,
      identityKey,
      signingIn,
      signingOut,
      googleAvailable,
      error,
      confirmation,
      refreshMe,
      signInWithGoogle,
      signOut,
    }),
    [
      me,
      meLoading,
      meError,
      identityKey,
      signingIn,
      signingOut,
      googleAvailable,
      error,
      confirmation,
      refreshMe,
      signInWithGoogle,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return value;
}
