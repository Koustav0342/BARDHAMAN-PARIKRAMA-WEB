import { NextRequest, NextResponse } from "next/server";

function getBackendOrigin(): string {
  const explicit = process.env.INTERNAL_API_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const hostPort = process.env.INTERNAL_API_HOST?.trim();
  if (hostPort) {
    return hostPort.startsWith("http") ? hostPort.replace(/\/$/, "") : `http://${hostPort}`;
  }

  const pub = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (pub) {
    return pub.startsWith("http") ? pub.replace(/\/$/, "") : `https://${pub}`;
  }

  return "http://127.0.0.1:8000";
}

export async function proxyToBackend(req: NextRequest, prefix: "api" | "uploads", pathSegments: string[]) {
  const origin = getBackendOrigin();
  const joined = pathSegments.join("/");
  const search = req.nextUrl.search || "";
  const targetUrl = `${origin}/${prefix}/${joined}${search}`;

  const fwdHeaders = new Headers();
  for (const h of ["content-type", "authorization", "cookie", "accept"]) {
    const val = req.headers.get(h);
    if (val) fwdHeaders.set(h, val);
  }

  const hasBody = !["GET", "HEAD"].includes(req.method.toUpperCase());
  const body = hasBody ? await req.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers: fwdHeaders,
      body: body && body.byteLength > 0 ? body : undefined,
      redirect: "manual",
    });

    const respHeaders = new Headers();
    const ct = upstream.headers.get("content-type");
    if (ct) respHeaders.set("content-type", ct);
    const setCookie = upstream.headers.get("set-cookie");
    if (setCookie) respHeaders.set("set-cookie", setCookie);

    const payload = await upstream.arrayBuffer();
    return new NextResponse(payload, {
      status: upstream.status,
      headers: respHeaders,
    });
  } catch (err) {
    return NextResponse.json(
      { detail: `Backend proxy unreachable: ${err instanceof Error ? err.message : "network error"}` },
      { status: 502 }
    );
  }
}
