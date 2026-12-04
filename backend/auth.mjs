import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN = 12;
const DEFAULT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function tokenDigest(token) {
  return createHash("sha256").update(token).digest("hex");
}

function equalHex(left, right) {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}

function authError(code, message, status) {
  return Object.assign(new Error(message), { code, status });
}

export function createMemoryAuthStore() {
  const usersByEmail = new Map();
  const usersById = new Map();
  const sessions = new Map();

  return {
    async findUserByEmail(email) { return usersByEmail.get(email) ?? null; },
    async findUserById(id) { return usersById.get(id) ?? null; },
    async createUser(user) {
      if (usersByEmail.has(user.email)) throw authError("EMAIL_EXISTS", "An account with this email already exists.", 409);
      usersByEmail.set(user.email, user);
      usersById.set(user.id, user);
      return user;
    },
    async createSession(session) { sessions.set(session.tokenHash, session); return session; },
    async findSession(tokenHash) { return sessions.get(tokenHash) ?? null; },
    async deleteSession(tokenHash) { sessions.delete(tokenHash); },
    async deleteExpiredSessions(now) {
      for (const [key, session] of sessions) if (session.expiresAt <= now) sessions.delete(key);
    }
  };
}

export function createAuthService({ store, sessionTtlMs = DEFAULT_SESSION_TTL_MS, now = () => Date.now() } = {}) {
  if (!store) throw new Error("An authentication store adapter is required.");
  if (!Number.isSafeInteger(sessionTtlMs) || sessionTtlMs < 60_000) throw new Error("Session TTL must be at least 60 seconds.");
  const cookieName = "flick_session";

  async function register({ email, password, displayName } = {}) {
    const normalizedEmail = String(email ?? "").trim().toLowerCase();
    const normalizedName = String(displayName ?? "").trim();
    if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 254) {
      throw authError("VALIDATION_ERROR", "Enter a valid email address.", 400);
    }
    if (typeof password !== "string" || password.length < PASSWORD_MIN || password.length > 256) {
      throw authError("VALIDATION_ERROR", `Password must be between ${PASSWORD_MIN} and 256 characters.`, 400);
    }
    if (normalizedName.length > 80) throw authError("VALIDATION_ERROR", "Display name must be 80 characters or fewer.", 400);
    if (await store.findUserByEmail(normalizedEmail)) {
      throw authError("EMAIL_EXISTS", "An account with this email already exists.", 409);
    }

    const salt = randomBytes(16);
    const passwordHash = Buffer.from(await scrypt(password, salt, 64)).toString("hex");
    const user = {
      id: randomBytes(16).toString("hex"),
      email: normalizedEmail,
      displayName: normalizedName || normalizedEmail.split("@")[0],
      passwordSalt: salt.toString("hex"),
      passwordHash,
      createdAt: new Date(now()).toISOString()
    };
    await store.createUser(user);
    return publicUser(user);
  }

  async function login({ email, password } = {}) {
    const normalizedEmail = String(email ?? "").trim().toLowerCase();
    const user = await store.findUserByEmail(normalizedEmail);
    if (!user || typeof password !== "string") {
      throw authError("INVALID_CREDENTIALS", "Email or password is incorrect.", 401);
    }
    const candidate = Buffer.from(await scrypt(password, Buffer.from(user.passwordSalt, "hex"), 64)).toString("hex");
    if (!equalHex(candidate, user.passwordHash)) {
      throw authError("INVALID_CREDENTIALS", "Email or password is incorrect.", 401);
    }

    const token = randomBytes(32).toString("base64url");
    const expiresAt = now() + sessionTtlMs;
    await store.createSession({ tokenHash: tokenDigest(token), userId: user.id, expiresAt });
    return { user: publicUser(user), token, expiresAt: new Date(expiresAt).toISOString() };
  }

  async function authenticate(token) {
    if (typeof token !== "string" || token.length < 32 || token.length > 128) return null;
    const digest = tokenDigest(token);
    const session = await store.findSession(digest);
    if (!session || session.expiresAt <= now()) {
      if (session) await store.deleteSession(digest);
      return null;
    }
    const user = await store.findUserById(session.userId);
    if (!user) {
      await store.deleteSession(digest);
      return null;
    }
    await store.deleteExpiredSessions(now());
    return publicUser(user);
  }

  async function logout(token) {
    if (typeof token === "string" && token.length >= 32 && token.length <= 128) {
      await store.deleteSession(tokenDigest(token));
    }
  }

  return { cookieName, register, login, authenticate, logout };
}

function publicUser(user) {
  return { id: user.id, email: user.email, displayName: user.displayName, createdAt: user.createdAt };
}

export function sessionCookie(token, { secure = false, maxAgeSeconds = 604800 } = {}) {
  const secureAttribute = secure ? "; Secure" : "";
  return `${"flick_session"}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secureAttribute}`;
}

export function clearSessionCookie({ secure = false } = {}) {
  return `flick_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure ? "; Secure" : ""}`;
}

/** Development/test-only fixed-window limiter. Production should use the PostgreSQL adapter. */
export function createMemoryRateLimitStore({ now = () => Date.now() } = {}) {
  const buckets = new Map();
  return {
    async consume({ key, limit, windowMs }) {
      const current = now();
      const windowStart = Math.floor(current / windowMs) * windowMs;
      const bucketId = key + ":" + windowStart;
      for (const [id, bucket] of buckets) if (bucket.resetAt <= current) buckets.delete(id);
      const previous = buckets.get(bucketId);
      const count = (previous?.count ?? 0) + 1;
      const resetAt = windowStart + windowMs;
      buckets.set(bucketId, { count, resetAt });
      return { allowed: count <= limit, remaining: Math.max(0, limit - count), resetAt };
    }
  };
}

