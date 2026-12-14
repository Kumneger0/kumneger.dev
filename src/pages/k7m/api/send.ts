import type { APIRoute } from "astro";

export const prerender = false;

const UMAMI_SEND_URL = "https://gateway.umami.is/api/send";
const FORWARDED_HEADERS = [
  "user-agent",
  "x-umami-cache",
  "x-umami-website-id",
  "x-umami-hostname",
] as const;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function getClientIp(request: Request, getFallbackAddress: () => string | undefined): string {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwardedFor) {
    return forwardedFor;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  try {
    return getFallbackAddress()?.trim() ?? "";
  } catch {
    return "";
  }
}

export const POST: APIRoute = async (context) => {
  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!isPlainObject(body)) {
    return new Response(JSON.stringify({ error: "Request body must be a JSON object" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const clientIp = getClientIp(context.request, () => context.clientAddress);

  const outgoingBody =
    clientIp && body.type !== "error" && isPlainObject(body.payload)
      ? { ...body, payload: { ...body.payload, ip: clientIp } }
      : body;

  const headers = new Headers({
    "Content-Type": "application/json",
  });

  for (const name of FORWARDED_HEADERS) {
    const value = context.request.headers.get(name);
    if (value) {
      headers.set(name, value);
    }
  }

  if (clientIp) {
    headers.set("x-forwarded-for", clientIp);
  }

  try {
    const upstream = await fetch(UMAMI_SEND_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(outgoingBody),
    });

    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Failed to reach Umami gateway" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
};
