/** Auth domain types — `docs/claude/TECHNICAL_ARCHITECTURE.md` §8 and §16. */
export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface Session {
  user: AuthUser;
  accessToken: string;
  refreshToken?: string;
  /** ISO 8601. */
  expiresAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}
