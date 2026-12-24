// Node 18+. REASLITY_SECRET=rv_sk_... node server.mjs
import { createServer } from "node:http";

async function verify(token) {
  const response = await fetch("https://api.reaslity.com/v1/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret: process.env.REASLITY_SECRET, response: token }),
  });
  return response.json(); // { success, hostname, challenge_ts, action, "error-codes" }
}

createServer(async (request, reply) => {
  if (request.method !== "POST") return reply.writeHead(405).end();
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 100_000) return reply.writeHead(413).end();
  }
  const form = new URLSearchParams(body);
  const result = await verify(form.get("reaslity-verify-response") ?? "");
  reply.writeHead(result.success ? 200 : 403).end(result.success ? "OK" : "Verification failed");
}).listen(3000);
