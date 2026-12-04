import { createServer as createHttpServer } from "node:http";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createConfiguredAiGateway } from "../ai/gateway.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const packageJson = JSON.parse(await readFile(resolve(here, "../package.json"), "utf8"));
const API_PREFIX = "/api/v1";
const ROUTES = [
  { method: "GET", path: `${API_PREFIX}/health/live`, purpose: "Liveness probe" },
  { method: "GET", path: `${API_PREFIX}/health/ready`, purpose: "Readiness probe" },
  { method: "GET", path: `${API_PREFIX}/meta`, purpose: "Service metadata and API version" },
  { method: "GET", path: `${API_PREFIX}/routes`, purpose: "Public route catalogue" },
  { method: "GET", path: `${API_PREFIX}/ai/providers`, purpose: "Non-secret AI provider configuration status" }
];

function json(res, status, payload, headers = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "x-frame-options": "DENY",
    ...headers
  });
  res.end(body);
}

function error(res, status, code, message, requestId, details) {
  return json(res, status, {
    error: { code, message, requestId, ...(details ? { details } : {}) }
  });
}

export function createAppServer(options = {}) {
  const allowedOrigins = new Set(options.allowedOrigins ?? (process.env.CORS_ORIGINS ?? "http://localhost:4173,http://localhost:5173").split(",").map(x => x.trim()).filter(Boolean));
  const serviceName = options.serviceName ?? "Flick Jailbreak Command Center API";
  const aiEnv = options.env ?? process.env;
  const aiGateway = options.aiGateway ?? createConfiguredAiGateway({ env: aiEnv });
  const aiDefaultProvider = aiEnv.AI_DEFAULT_PROVIDER ?? null;

  return createHttpServer((req, res) => {
    const requestId = randomUUID();
    res.setHeader("x-request-id", requestId);

    const origin = req.headers.origin;
    const corsHeaders = {};
    if (origin && allowedOrigins.has(origin)) {
      corsHeaders["access-control-allow-origin"] = origin;
      corsHeaders["access-control-allow-methods"] = "GET, HEAD, OPTIONS";
      corsHeaders["access-control-allow-headers"] = "content-type, x-request-id";
      corsHeaders.vary = "Origin";
    } else if (origin) {
      return error(res, 403, "ORIGIN_NOT_ALLOWED", "This origin is not allowed to access the API.", requestId);
    }

    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        ...corsHeaders,
        "access-control-max-age": "600",
        "x-content-type-options": "nosniff",
        "cache-control": "no-store"
      });
      return res.end();
    }

    let pathname;
    try {
      pathname = new URL(req.url ?? "/", "http://localhost").pathname.replace(/\/$/, "") || "/";
    } catch {
      return error(res, 400, "INVALID_URL", "The request URL is invalid.", requestId, undefined);
    }

    const route = ROUTES.find(item => item.path === pathname);
    if (!route) return error(res, 404, "ROUTE_NOT_FOUND", "The requested API route does not exist.", requestId);
    if (req.method !== route.method && !(req.method === "HEAD" && route.method === "GET")) {
      res.setHeader("allow", route.method + ", OPTIONS");
      return error(res, 405, "METHOD_NOT_ALLOWED", "The HTTP method is not supported for this route.", requestId);
    }

    const commonHeaders = { ...corsHeaders };
    if (pathname === `${API_PREFIX}/health/live`) {
      return json(res, 200, { data: { status: "ok", service: serviceName, requestId } }, commonHeaders);
    }
    if (pathname === `${API_PREFIX}/health/ready`) {
      return json(res, 200, { data: { status: "ready", checks: { process: "ok", configuration: "ok" }, requestId } }, commonHeaders);
    }
    if (pathname === `${API_PREFIX}/meta`) {
      return json(res, 200, {
        data: {
          service: serviceName,
          version: packageJson.version,
          apiVersion: "v1",
          environment: process.env.NODE_ENV ?? "development",
          requestId
        }
      }, commonHeaders);
    }
    if (pathname === `${API_PREFIX}/routes`) {
      return json(res, 200, { data: { version: "v1", routes: ROUTES }, meta: { count: ROUTES.length, requestId } }, commonHeaders);
    }
    if (pathname === "\${API_PREFIX}/ai/providers") {
      const providers = aiGateway.listProviders().map(provider => ({
        id: provider.id,
        capabilities: provider.capabilities ?? []
      }));
      return json(res, 200, {
        data: {
          status: providers.length ? "configured" : "not_configured",
          defaultProvider: aiDefaultProvider,
          providers
        },
        meta: { requestId }
      }, commonHeaders);
    }
    return error(res, 404, "ROUTE_NOT_FOUND", "The requested API route does not exist.", requestId);
  });
}

export function startServer(options = {}) {
  const server = createAppServer(options);
  const port = Number(options.port ?? process.env.API_PORT ?? 8787);
  const host = options.host ?? process.env.API_HOST ?? "127.0.0.1";
  server.listen(port, host, () => {
    const address = server.address();
    const actualPort = typeof address === "object" && address ? address.port : port;
    process.stdout.write(`Flick API listening on http://${host}:${actualPort}\n`);
  });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  startServer();
}
