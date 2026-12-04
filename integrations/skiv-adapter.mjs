import { ProviderError, createRequestSignal, readJsonResponse, requireApiKey } from "../ai/shared.mjs";

/**
 * Skiv (formerly muse.ai) video hosting, AI search and transcription API.
 * This is a media integration, NOT an LLM chat provider.
 * API reference: https://skiv.com/api
 */
export function createSkivAdapter({
  apiKey = process.env.SKIV_API_KEY,
  apiBaseUrl = "https://skiv.com",
  speechBaseUrl = "https://api.skiv.com",
  fetchImpl = fetch,
  timeoutMs = 60_000
} = {}) {
  const provider = "skiv";
  function authHeaders(extra = {}) {
    return { Key: requireApiKey(apiKey, provider), ...extra };
  }
  async function jsonRequest(url, init = {}) {
    const response = await fetchImpl(url, { ...init, headers: authHeaders(init.headers), signal: createRequestSignal(init.signal, timeoutMs) });
    return readJsonResponse(response, provider);
  }
  return {
    id: provider,
    kind: "media",
    capabilities: ["video-upload", "video-library", "video-search", "speech-transcription", "collections", "clip-creation"],
    async listVideos({ signal } = {}) {
      return jsonRequest(`${apiBaseUrl}/api/files/videos`, { method: "GET", signal });
    },
    async getVideo({ videoId, signal } = {}) {
      if (!videoId || typeof videoId !== "string") throw new ProviderError("VIDEO_ID_REQUIRED", "A Skiv video ID is required.", { provider, status: 400 });
      return jsonRequest(`${apiBaseUrl}/api/files/videos/${encodeURIComponent(videoId)}`, { method: "GET", signal });
    },
    async search({ query, signal } = {}) {
      if (typeof query !== "string" || !query.trim() || query.length > 500) {
        throw new ProviderError("INVALID_REQUEST", "Search query must contain 1 to 500 characters.", { provider, status: 400 });
      }
      const url = new URL(`${apiBaseUrl}/api/search`);
      url.searchParams.set("q", query.trim());
      return jsonRequest(url, { method: "GET", signal });
    },
    async listCollections({ signal } = {}) {
      return jsonRequest(`${apiBaseUrl}/api/files/collections`, { method: "GET", signal });
    },
    async uploadVideo({ file, filename = "upload.mp4", visibility = "private", collection, signal } = {}) {
      if (!(file instanceof Blob)) throw new ProviderError("FILE_REQUIRED", "A Blob or File is required for video upload.", { provider, status: 400 });
      if (!["private", "hidden", "password", "unlisted", "public"].includes(visibility)) {
        throw new ProviderError("INVALID_VISIBILITY", "Unsupported Skiv video visibility.", { provider, status: 400 });
      }
      const form = new FormData();
      form.append("file", file, filename);
      const url = new URL(`${apiBaseUrl}/api/files/upload`);
      url.searchParams.set("visibility", visibility);
      if (collection) url.searchParams.set("collection", collection);
      const response = await fetchImpl(url, {
        method: "POST", headers: authHeaders(), body: form, signal: createRequestSignal(signal, timeoutMs)
      });
      return readJsonResponse(response, provider);
    },
    async transcribe({ file, filename = "audio.wav", signal } = {}) {
      if (!(file instanceof Blob)) throw new ProviderError("FILE_REQUIRED", "A Blob or File is required for transcription.", { provider, status: 400 });
      const form = new FormData();
      form.append("file", file, filename);
      const response = await fetchImpl(`${speechBaseUrl}/speech`, {
        method: "POST", headers: authHeaders(), body: form, signal: createRequestSignal(signal, timeoutMs)
      });
      const job = await readJsonResponse(response, provider);
      return job;
    },
    async getSpeechJob({ jobId, signal } = {}) {
      if (!jobId || typeof jobId !== "string") throw new ProviderError("JOB_ID_REQUIRED", "A Skiv speech job ID is required.", { provider, status: 400 });
      return jsonRequest(`${speechBaseUrl}/speech/${encodeURIComponent(jobId)}`, { method: "GET", signal });
    },
    async searchVideo({ videoId, query, signal } = {}) {
      if (!videoId || typeof videoId !== "string" || typeof query !== "string" || !query.trim() || query.length > 500) {
        throw new ProviderError("INVALID_REQUEST", "A video ID and a 1-to-500-character query are required.", { provider, status: 400 });
      }
      const url = new URL(`${webBaseUrl}/api/search/video/${encodeURIComponent(videoId)}`);
      url.searchParams.set("q", query.trim());
      // The published docs show public-video search without an API key.
      const response = await fetchImpl(url, { method: "GET", signal: createRequestSignal(signal, timeoutMs) });
      return readJsonResponse(response, provider);
    }
  };
}
