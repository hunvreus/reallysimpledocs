export { markdownPath } from "./paths.js";

/** Serialize public scalar metadata as quoted YAML, omitting absent fields. */
export function withFrontmatter(content, fields) {
  const lines = [];
  for (const [name, value] of Object.entries(fields)) {
    if (value == null) continue;
    if (!/^[a-zA-Z][\w-]*$/.test(name) || typeof value !== "string") {
      throw new TypeError("Markdown metadata requires field names and string values.");
    }
    lines.push(name + ": " + JSON.stringify(value));
  }
  return ["---", ...lines, "---", "", content].join("\n");
}

// A wildcard alone must never switch a browser or ordinary fetch to Markdown.
function prefersMarkdown(accept) {
  const weights = new Map();
  for (const range of accept.toLowerCase().split(",")) {
    const [type, ...parameters] = range.trim().split(/\s*;\s*/);
    const quality = parameters.find((part) => part.startsWith("q="));
    const q = quality === undefined ? 1 : Number(quality.slice(2));
    if (q >= 0 && q <= 1) weights.set(type, Math.max(q, weights.get(type) ?? 0));
  }
  const markdown = weights.get("text/markdown") ?? 0;
  const html = weights.get("text/html");
  if (html !== undefined) return markdown > html;
  return markdown > 0 && markdown >= (weights.get("text/*") ?? weights.get("*/*") ?? 0);
}

/** Serve a static site's declared Markdown alternates with a Web Fetch asset handler. */
export async function serveMarkdown(request, routes, fetchAsset) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/?$/, "/");
  const alternate = routes[path];
  if (!alternate || !["GET", "HEAD"].includes(request.method)) return fetchAsset(request);

  let response;
  if (prefersMarkdown(request.headers.get("Accept") || "")) {
    url.pathname = alternate;
    response = await fetchAsset(new Request(url, request));
  }
  if (!response || response.status === 404) response = await fetchAsset(request);
  const headers = new Headers(response.headers);
  const vary = (headers.get("Vary") || "").toLowerCase().split(/\s*,\s*/);
  if (!vary.includes("accept") && !vary.includes("*")) headers.append("Vary", "Accept");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
