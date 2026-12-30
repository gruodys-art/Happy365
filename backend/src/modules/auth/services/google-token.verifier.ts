export type GoogleProfile = {
  sub: string;
  email?: string;
  displayName?: string;
};

export interface GoogleTokenVerifier {
  verify(idToken: string): Promise<GoogleProfile>;
}
