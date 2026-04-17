import { createHash } from "node:crypto";

import { getDemoUserByRole, getUserById, type Role, type User, verifyUserCredentials } from "@/lib/store";

const TOKEN_SECRET = process.env.AUTH_TOKEN_SECRET ?? "journeyplay-dev-secret";

function toBase64(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function fromBase64(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signToken(payload: string) {
  return createHash("sha256").update(`${payload}.${TOKEN_SECRET}`).digest("base64url");
}

export function createAuthToken(user: Pick<User, "id" | "role">) {
  const payload = JSON.stringify({ userId: user.id, role: user.role, issuedAt: Date.now() });
  const encodedPayload = toBase64(payload);
  const signature = signToken(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function parseAuthToken(token: string | null | undefined): { userId: string; role: Role } | null {
  if (!token) {
    return null;
  }

  const [payload, signature] = token.split(".");
  if (!payload || !signature || signToken(payload) !== signature) {
    return null;
  }

  try {
    const parsed = JSON.parse(fromBase64(payload)) as { userId?: string; role?: Role };
    if (!parsed.userId || !parsed.role) {
      return null;
    }

    if (parsed.role !== "traveler" && parsed.role !== "partner" && parsed.role !== "admin") {
      return null;
    }

    return { userId: parsed.userId, role: parsed.role };
  } catch {
    return null;
  }
}

export async function getRequestUser(headers: Pick<Headers, "get">): Promise<User> {
  const roleHeader = headers.get("x-user-role") as Role | null;
  const userId = headers.get("x-user-id");
  const authHeader = headers.get("authorization");

  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : headers.get("x-auth-token");
  const tokenUser = parseAuthToken(token);

  if (tokenUser) {
    const user = await getUserById(tokenUser.userId);
    if (user) {
      return user;
    }
  }

  if (userId) {
    const user = await getUserById(userId);
    if (user) {
      return user;
    }
  }

  if (roleHeader === "traveler" || roleHeader === "partner" || roleHeader === "admin") {
    return getDemoUserByRole(roleHeader);
  }

  return getDemoUserByRole("traveler");
}

export async function getRequestRole(headers: Pick<Headers, "get">): Promise<Role> {
  const user = await getRequestUser(headers);
  return user.role;
}

export function canAccessRole(user: User | null | undefined, allowedRoles: Role[]) {
  return Boolean(user && allowedRoles.includes(user.role));
}

export function assertRoleAccess(user: User | null | undefined, allowedRoles: Role[]) {
  if (!user) {
    throw new Error("Unauthenticated");
  }

  if (!allowedRoles.includes(user.role)) {
    throw new Error("Forbidden");
  }

  return user;
}

export function buildManusLoginUrl() {
  const authBaseUrl = process.env.MANUS_AUTH_BASE_URL;
  if (!authBaseUrl) {
    return null;
  }

  const clientId = process.env.MANUS_CLIENT_ID ?? "demo-manus-client";
  const redirectUri = process.env.MANUS_REDIRECT_URI ?? "http://localhost:3000/api/auth/login";

  return `${authBaseUrl.replace(/\/$/, "")}/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}`;
}

export async function authenticateUser(email: string, password: string) {
  const user = await verifyUserCredentials(email, password);
  if (!user) {
    return null;
  }

  const token = createAuthToken({ id: user.id, role: user.role });
  return {
    user,
    token
  };
}