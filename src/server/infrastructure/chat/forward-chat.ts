import { chatApiUrl, optional } from "@/lib/env";
import { createRateLimiter } from "@/lib/rate-limit";

/** The only calls the site makes; everything else the API serves stays out of reach. */
const CALLS = [
  /^GET suggestions$/,
  /^POST conversations$/,
  /^POST conversations\/[0-9a-f]{32}\/messages$/,
  /^DELETE conversations\/[0-9a-f]{32}$/,
];
/** Proves to the API that a call comes from the site; a local API asks for none. */
const apiKey = () => optional(process.env.CHAT_API_KEY);
/** Room for the 500 characters the API accepts, whatever their encoding. */
const MAX_BODY_BYTES = 4_000;
const TIMEOUT_MS = 25_000;

// Per instance, so it only slows one visitor down; the API counts across instances, from `X-Visitor`.
const allowCall = createRateLimiter({ limit: 100, windowMs: 10 * 60 * 1000 });

const refuse = (status: number, detail: string) => Response.json({ detail }, { status });

/** Relays one call of the chat to the Meet Florian API, whose address the browser never sees. */
export async function forwardChat(
  request: Request,
  path: readonly string[],
  api = chatApiUrl,
): Promise<Response> {
  const target = path.join("/");
  if (!(api && CALLS.some((call) => call.test(`${request.method} ${target}`))))
    return refuse(404, "not_found");

  const posts = request.method === "POST";
  // Vercel overwrites this header with the real client address, which is what makes it trustworthy.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (posts && ip && !allowCall(ip)) return refuse(429, "rate_limit");

  const body = posts ? await request.arrayBuffer() : null;
  if (body && body.byteLength > MAX_BODY_BYTES) return refuse(413, "too_large");

  const key = apiKey();
  try {
    const reply = await fetch(`${api}/${target}${new URL(request.url).search}`, {
      method: request.method,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        ...(posts ? { "Content-Type": "application/json" } : {}),
        ...(key ? { Authorization: `Bearer ${key}`, ...(ip ? { "X-Visitor": ip } : {}) } : {}),
      },
    });
    // Read in full rather than piped: the API sends an answer in one go, once it has checked it.
    return new Response(reply.status === 204 ? null : await reply.text(), {
      status: reply.status,
      headers: {
        "Content-Type": reply.headers.get("content-type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return refuse(502, "unreachable");
  }
}
