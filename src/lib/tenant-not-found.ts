import { NextResponse } from "next/server";

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Site not found</title>
<style>
  body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#111;background:#fff}
  p.code{margin:0;font-size:14px;letter-spacing:.2em;color:#737373}
  h1{margin:0;font-size:30px;font-weight:600;letter-spacing:-.02em}
  p.msg{margin:0;max-width:28rem;color:#525252;line-height:1.5}
  @media (prefers-color-scheme:dark){body{color:#fafafa;background:#0a0a0a}p.msg{color:#a3a3a3}}
</style>
</head>
<body>
<p class="code">404</p>
<h1>Site not found</h1>
<p class="msg">This address isn't connected to a published website. If you own it, publish your site from the dashboard and try again.</p>
</body>
</html>`;

/**
 * Clean 404 for unknown / unpublished / inactive tenants and blocked internal paths.
 * Returned directly from the proxy so the status is a real 404 and is never cached by a CDN
 * (a tenant may be published at any moment).
 */
export function tenantNotFoundResponse(): NextResponse {
  return new NextResponse(html, {
    status: 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
