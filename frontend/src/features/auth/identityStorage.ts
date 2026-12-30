const BROWSER_ID_KEY = "happy365.browserId";
const SESSION_TOKEN_KEY = "happy365.sessionToken";

const memory = new Map<string, string>();

export function getOrCreateBrowserId(): string {
  const existing = readItem(BROWSER_ID_KEY);
  if (existing) {
    return existing;
  }

  const browserId = createUuid();
  writeItem(BROWSER_ID_KEY, browserId);
  return browserId;
}

export function getSessionToken(): string | null {
  return readItem(SESSION_TOKEN_KEY);
}

export function setSessionToken(token: string): void {
  writeItem(SESSION_TOKEN_KEY, token);
}

export function clearSessionToken(): void {
  removeItem(SESSION_TOKEN_KEY);
}

export function identityHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "X-Browser-Id": getOrCreateBrowserId(),
  };
  const sessionToken = getSessionToken();
  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`;
  }
  return headers;
}

function readItem(key: string): string | null {
  try {
    if (typeof localStorage !== "undefined") {
      return localStorage.getItem(key);
    }
  } catch {
    // Fall through to memory storage when the browser blocks localStorage.
  }
  return memory.get(key) ?? null;
}

function writeItem(key: string, value: string): void {
  memory.set(key, value);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, value);
    }
  } catch {
    // Keep the in-memory copy when persistence is unavailable.
  }
}

function removeItem(key: string): void {
  memory.delete(key);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage removal failures.
  }
}

function createUuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}
