import { NextRequest, NextResponse } from "next/server";
import { handleServerlessApi } from "@/lib/serverlessApi";

function getConfiguredBackendOrigin(): string | null {
  const explicit = process.env.INTERNAL_API_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const hostPort = process.env.INTERNAL_API_HOST?.trim();
  if (hostPort) {
    return hostPort.startsWith("http") ? hostPort.replace(/\/$/, "") : `http://${hostPort}`;
  }

  const pub = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (pub && !process.env.VERCEL) {
    return pub.startsWith("http") ? pub.replace(/\/$/, "") : `https://${pub}`;
  }

  return null;
}

export async function proxyToBackend(req: NextRequest, prefix: "api" | "uploads", pathSegments: string[]) {
  const configuredOrigin = getConfiguredBackendOrigin();
  const origin = configuredOrigin || (process.env.VERCEL ? null : "http://127.0.0.1:8000");

  const hasBody = !["GET", "HEAD"].includes(req.method.toUpperCase());
  const rawBody = hasBody ? await req.arrayBuffer() : undefined;

  if (origin) {
    const joined = pathSegments.join("/");
    const search = req.nextUrl.search || "";
    const targetUrl = `${origin}/${prefix}/${joined}${search}`;

    const fwdHeaders = new Headers();
    for (const h of ["content-type", "authorization", "cookie", "accept"]) {
      const val = req.headers.get(h);
      if (val) fwdHeaders.set(h, val);
    }

    try {
      const upstream = await fetch(targetUrl, {
        method: req.method,
        headers: fwdHeaders,
        body: rawBody && rawBody.byteLength > 0 ? rawBody : undefined,
        redirect: "manual",
        signal: AbortSignal.timeout(configuredOrigin ? 12000 : 1500),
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
    } catch {
      // Upstream unreachable — fall through to embedded Vercel serverless engine for /api/v1/*
      if (prefix !== "api") {
        return NextResponse.json({ detail: "Media upload not found on standalone frontend." }, { status: 404 });
      }
    }
  }

  if (prefix === "api") {
    return handleServerlessApi(req, pathSegments, rawBody);
  }

  return NextResponse.json({ detail: "Not found" }, { status: 404 });
}
