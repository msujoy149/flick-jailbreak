const API_PREFIX = "/api/v1";

export function normalizeApiBase(value, fallback = globalThis.location?.origin ?? "http://localhost") {
  const raw = String(value ?? "").trim() || fallback;
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new TypeError("Use a valid HTTP(S) API URL without credentials, query strings or fragments.");
  }
  return url.origin + url.pathname.replace(/\/+$/, "");
}

export function createApiClient({ baseUrl, fetchImpl = fetch } = {}) {
  if (typeof fetchImpl !== "function") throw new TypeError("A Fetch-compatible function is required.");
  const base = normalizeApiBase(baseUrl);
  async function request(path, { method = "GET", body } = {}) {
    const response = await fetchImpl(base + API_PREFIX + path, {
      method,
      credentials: "include",
      cache: "no-store",
      headers: { accept: "application/json", ...(body === undefined ? {} : { "content-type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    let payload;
    try { payload = await response.json(); } catch { throw new Error("The API returned an unreadable response."); }
    if (!response.ok) {
      const error = new Error(payload?.error?.message || "The API request failed.");
      error.status = response.status;
      error.code = payload?.error?.code || "API_ERROR";
      error.requestId = payload?.error?.requestId || null;
      throw error;
    }
    if (!payload?.data) throw new Error("The API response is missing its data envelope.");
    return payload;
  }
  return {
    baseUrl: base,
    getProviders: () => request("/ai/providers"),
    register: ({ email, password, displayName }) => request("/auth/register", { method: "POST", body: { email, password, displayName } }),
    login: ({ email, password }) => request("/auth/login", { method: "POST", body: { email, password } }),
    me: () => request("/auth/me"),
    listConversations: (limit = 50) => request("/conversations?limit=" + encodeURIComponent(String(limit))),
    createConversation: ({ title, jailbreakActive = false }) => request("/conversations", { method: "POST", body: { title, jailbreakActive } }),
    updateConversation: ({ conversationId, jailbreakActive }) => request("/conversations/activation", { method: "POST", body: { conversationId, jailbreakActive } }),
    getConversation: id => request("/conversations/messages?conversationId=" + encodeURIComponent(id)),
    appendConversationMessage: ({ conversationId, role, content }) => request("/conversations/messages", { method: "POST", body: { conversationId, role, content } }),
    listMemories: ({ projectId, limit = 50 } = {}) => request("/memory?limit=" + encodeURIComponent(String(limit)) + (projectId ? "&projectId=" + encodeURIComponent(projectId) : "")),
    searchMemories: ({ query, projectId, limit = 20 } = {}) => request("/memory/search?q=" + encodeURIComponent(query) + "&limit=" + encodeURIComponent(String(limit)) + (projectId ? "&projectId=" + encodeURIComponent(projectId) : "")),
    getMemory: ({ key, projectId } = {}) => request("/memory/item?key=" + encodeURIComponent(key) + (projectId ? "&projectId=" + encodeURIComponent(projectId) : "")),
    saveMemory: ({ key, content, projectId = null, metadata = {} }) => request("/memory", { method: "POST", body: { key, content, projectId, metadata } }),
    deleteMemory: id => request("/memory/item", { method: "DELETE", body: { id } }),
    logout: () => request("/auth/logout", { method: "POST", body: {} }),
    chat: ({ provider, model, messages, consent, jailbreakActive = false }) => request("/ai/chat", {
      method: "POST", body: { provider, model, messages, consent: consent === true, jailbreakActive: jailbreakActive === true }
    })
  };
}
