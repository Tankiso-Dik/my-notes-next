import type { NextApiRequest, NextApiResponse } from "next";

export const config = {
  api: { bodyParser: { sizeLimit: "1mb" } },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const token = process.env.BASEROW_TOKEN;
  const base = process.env.BASEROW_URL || "https://api.baserow.io/api";
  if (!token) {
    res.status(500).json({ message: "Missing BASEROW_TOKEN server env" });
    return;
  }

  try {
    const { path, ...rest } = req.query;
    const joinedPath = Array.isArray(path) ? path.join("/") : (path as string) || "";

    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(rest)) {
      if (Array.isArray(v)) v.forEach((val) => qs.append(k, String(val)));
      else if (v !== undefined) qs.append(k, String(v));
    }

    // Ensure Baserow endpoints always end with a trailing slash before query params.
    // Without it, Baserow can return 404 for endpoints that expect '/'.
    const normalizedPath = `${joinedPath.replace(/\/+$/, "")}/`;
    const target = `${base}/${normalizedPath}${qs.toString() ? `?${qs.toString()}` : ""}`;

    if (process.env.NODE_ENV !== "production") {
      console.log(`[proxy] ${req.method} ${target}`);
    }

    const init: RequestInit = {
      method: req.method,
      headers: {
        Authorization: `Token ${token}`,
        "Content-Type": "application/json",
      },
    };

    if (req.method !== "GET" && req.method !== "HEAD") {
      (init as any).body = typeof req.body === "string" ? req.body : JSON.stringify(req.body ?? {});
    }

    const upstream = await fetch(target, init);
    const text = await upstream.text();

    res.status(upstream.status);
    const ct = upstream.headers.get("content-type") || "application/json";
    res.setHeader("Content-Type", ct);
    try {
      const json = text ? JSON.parse(text) : {};
      res.json(json);
    } catch {
      res.send(text);
    }
  } catch (e: any) {
    const status = e?.status || 500;
    const message = e?.message || "Proxy error";
    res.status(status).json({ message });
  }
}
