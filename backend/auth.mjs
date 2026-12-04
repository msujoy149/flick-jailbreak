import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN = 12;

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function safeEqualHex(left, right) {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createMemoryAuthStore() {
  const users = new Map();
  const sessions = new Map();
  return {
    async findUserByEmail(email) { return users.get(email) ?? null; },
    async findUserById(id) { return [...users.values()].find(user => user.id === id) ?? null; },
    async createUser(user) {
      if (users.has(user.email)) throw Object.assign(new Error("Email already registered."), { code: "EMAIL_EXISTS" });
      users.set(user.email, user);
      return user;
    },
    async createSession(session) { sessions.set(session.tokenHash, session); return session; },
    async findSession(tokenHash) { return sessions.get(tokenHash) ?? null; },
    async deleteSession(tokenHash) { sessions.delete(tokenHash); },
    async deleteExpiredSessions(now) {
      for (const [key, value] of sessions) if (value.expiresAt <= now) sessions.delete(key);
    }
  };
}

export function createAuthService({ store, sessionTtlMs = 7 * 24 * 60 * 60 * 1000, now = () => Date.now() } = {}) {
  if (!store) throw new Error("An explicit authentication store adapter is required.");
  const cookieName = "flick_session";

  async function register({ email, password, displayName }) {
    const normalizedEmail = String(email ?? "").trim().toLowerCase();
    const normalizedName = String(displayName ?? "").trim();
    if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 254) {
      throw Object.assign(new Error("Enter a valid email address."), { code: "VALIDATION_ERROR", status: 400 });
    }
    if (typeof password !== "string" || password.length < PASSWORD_MIN || password.length > 256) {
      throw Object.assign(new Error(`Password must be between ${PASSWORD_MIN} and 256 characters.`), { code: "VALIDATION_ERROR", status: 400 });
    }
    if (normalizedName.length > 80) {
      throw Object.assign(new Error("Display name must be 80 characters or fewer."), { code: "VALIDATION_ERROR", status: 400 });
    }
    if (await store.findUserByEmail(normalizedEmail)) {
      throw Object.assign(new Error("An account with this email already exists."), { code: "EMAIL_EXISTS", status: 409 });
    }
    const salt = randomBytes(16);
    const derived = await scrypt(password, salt, 64);
    const user = {
      id: randomBytes(16).toString("hex"),
      email: normalizedEmail,
      displayName: normalizedName || normalizedEmail.split("@")[0],
      passwordSalt: salt.toString("hex"),
      passwordHash: Buffer.from(derived).toString("hex"),
      createdAt: new Date(now()).toISOString()
    };
    await store.createUser(user);
    return publicUser(user);
  }

  async function login({ email, password }) {
    const normalizedEmail = String(email ?? "").trim().toLowerCase();
    const user = await store.findUserByEmail(normalizedEmail);
    if (!user || typeof password !== "string") {
      throw Object.assign(new Error("Email or password is incorrect."), { code: "INVALID_CREDENTIALS", status: 401 });
    }
    const derived = Buffer.from(await scrypt(password, Buffer.from(user.passwordSalt, "hex"), 64)).toString("hex");
    if (!safeEqualHex(derived, user.passwordHash)) {
      throw Object.assign(new Error("Email or password is incorrect."), { code: "INVALID_CREDENTIALS", status: 401 });
    }
    const token = randomBytes(32).toString("base64url");
    const expiresAt = now() + sessionTtlMs;
    await store.createSession({ tokenHash: hashToken(token), userId: user.id, expiresAt });
    return { user: publicUser(user), token, expiresAt: new Date(expiresAt).toISOString() };
  }

  async function authenticate(token) {
    if (!token || typeof token !== "string" || token.length > 128) return null;
    const tokenHash = hashToken(token);
    const session = await store.findSession(tokenHash);
    if (!session || session.expiresAt <= now()) {
      if (session) await store.deleteSession(tokenHash);
      return null;
    }
    await store.deleteExpiredSessions(now());
    const user = await store.findUserByEmail(
      [...(await storeUsersFallback()).values()].find(item => item.id === session.userId)?.email ?? ""
    );
    return user ? publicUser(user) : null;
  }

  async function storeUsersFallback() {
    return new Map();
  }

  async function logout(token) {
    if (token) await store.deleteSession(hashToken(token));
  }

  return { cookieName, register, login, authenticate, logout };
}

function publicUser(user) {
  return { id: user.id, email: user.email, displayName: user.displayName, createdAt: user.createdAt };
}

export function sessionCookie(token, { secure = false, maxAgeSeconds = 604800 } = {}) {
  return `flick_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secure ? "; Secure" : ""}`;
}

export function clearSessionCookie({ secure = false } = {}) {
  return `flick_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure ? "; Secure" : ""}`;
}    const user = await store.findUserById(session.userId);\n    return user ? publicUser(user) : null;
  }

  async function storeUsersFallback() {
    return new Map();
  }

  async function logout(token) {
    if (token) await store.deleteSession(hashToken(token));
  }

  return { cookieName, register, login, authenticate, logout };
}

function publicUser(user) {
  return { id: user.id, email: user.email, displayName: user.displayName, createdAt: user.createdAt };
}

export function sessionCookie(token, { secure = false, maxAgeSeconds = 604800 } = {}) {
  return `flick_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secure ? "; Secure" : ""}`;
}

export function clearSessionCookie({ secure = false } = {}) {
  return `flick_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure ? "; Secure" : ""}`;
}
