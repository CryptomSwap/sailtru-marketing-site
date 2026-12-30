// Standalone loopback-only inbox for developing the scan flow. No email is sent.
// Run with node scripts/preview-scan.mjs, never as part of a production start.
import { createServer } from "node:http";
import { randomInt, randomBytes } from "node:crypto";
import { spawn } from "node:child_process";

const host = "127.0.0.1";
const inbox = "http://127.0.0.1:3312";
const origin = "http://127.0.0.1:3313";
const key = "sb_publishable_" + randomBytes(24).toString("hex");
const codes = new Map();
const sessions = new Map();

const server = createServer(async (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Type", "application/json");
  function reply(status, body) {
    response.writeHead(status);
    response.end(JSON.stringify(body));
  }
  if (request.headers.host !== "127.0.0.1:3312") return reply(403, {});
  if (request.url === "/") {
    response.setHeader("Content-Type", "text/plain; charset=utf-8");
    const latest = Array.from(codes.values()).filter(entry => entry.expires > Date.now()).at(-1);
    return response.end("Sailtru • Local test inbox (no email sent)\n\n" +
      (latest ? "Latest code: " + latest.code : "Request a code on the local website, then refresh this page."));
  }
  if (request.headers.apikey !== key) return reply(403, {});
  const path = request.url.split("?")[0];
  if (path === "/auth/v1/user") {
    const session = sessions.get(request.headers.authorization);
    if (session && session.expires > Date.now()) return reply(200, session.user);
    return reply(401, { message: "Expired" });
  }
  let data = "";
  for await (const chunk of request) data += chunk;
  const { email, token } = JSON.parse(data || "{}");
  if (path === "/auth/v1/otp") {
    codes.delete(email);
    codes.set(email, { code: String(randomInt(100000, 1000000)), expires: Date.now() + 600000 });
    return reply(200, {});
  }
  const entry = codes.get(email);
  if (path !== "/auth/v1/verify" || !entry || entry.code !== token || entry.expires < Date.now()) {
    return reply(403, { message: "Invalid code" });
  }
  codes.delete(email);
  const access = randomBytes(32).toString("hex");
  const user = { email, id: crypto.randomUUID(), email_confirmed_at: new Date().toISOString() };
  sessions.set("Bearer " + access, { user, expires: Date.now() + 3600000 });
  reply(200, { user, access_token: access, refresh_token: "local", expires_in: 3600, token_type: "bearer" });
});
server.listen(3312, host, () => {
  console.log("Test inbox only (no email sent):", inbox);
  const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", host, "--port", "3313"], {
    stdio: "inherit", env: {
      ...process.env, SUPABASE_URL: inbox, SUPABASE_PUBLISHABLE_KEY: key, SITE_URL: origin,
      SCAN_COOKIE_KEY: randomBytes(32).toString("base64")
    }
  });
  next.on("exit", () => server.close());
});
