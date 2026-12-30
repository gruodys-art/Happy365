export type IdentityKind = "guest" | "google";

export type GuestIdentity = {
  kind: "guest";
  userId: string;
  browserId: string;
};

export type GoogleIdentity = {
  kind: "google";
  userId: string;
  email?: string;
  displayName?: string;
};

export type RequestIdentity = GuestIdentity | GoogleIdentity;

export type StoredUser = {
  id: string;
  kind: IdentityKind;
  browserId?: string;
  googleSub?: string;
  email?: string;
  displayName?: string;
};
