import type { IncomingMessage, ServerResponse } from "node:http";
import { loadEnv, type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

type VercelHandler = (req: IncomingMessage, res: ServerResponse) => unknown;

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
}

/**
 * Serves the Vercel function in api/ during `npm run dev`, so the whole app
 * runs locally with one command. It adds the helpers the function uses from
 * Vercel's runtime: req.body (parsed JSON) and res.status(...).json(...).
 */
function vercelApiDev(): Plugin {
  return {
    name: "vercel-api-dev",
    apply: "serve",
    configResolved(config) {
      // Only VITE_* variables reach the browser. These stay in this Node
      // process, where the API function reads them.
      const env = loadEnv(config.mode, config.root, "");
      for (const key of ["GOOGLE_API_KEY", "GEMINI_MODEL"]) {
        if (env[key]) process.env[key] = env[key];
      }
    },
    configureServer(server) {
      server.middlewares.use("/api/generate-routine", (req, res) => {
        void (async () => {
          try {
            const raw = await readBody(req);
            let body: unknown;
            let parseError: unknown;
            try {
              body = raw ? JSON.parse(raw) : undefined;
            } catch (error) {
              parseError = error;
            }
            // Like Vercel, throw when the handler reads a malformed body.
            Object.defineProperty(req, "body", {
              get() {
                if (parseError) throw parseError;
                return body;
              },
            });

            const vercelRes = Object.assign(res, {
              status(code: number) {
                res.statusCode = code;
                return vercelRes;
              },
              json(data: unknown) {
                res.setHeader("Content-Type", "application/json; charset=utf-8");
                res.end(JSON.stringify(data));
                return vercelRes;
              },
            });

            const { default: handler } = (await server.ssrLoadModule(
              "/api/generate-routine.js"
            )) as { default: VercelHandler };
            await handler(req, vercelRes);
          } catch (error) {
            if (error instanceof Error) server.ssrFixStacktrace(error);
            server.config.logger.error(String(error instanceof Error ? error.stack : error));
            if (!res.headersSent) {
              res.statusCode = 500;
              res.end();
            }
          }
        })();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), vercelApiDev()],
  // Playwright runs the tests in e2e/.
  test: { include: ["{src,api}/**/*.test.{ts,js}"] },
});
