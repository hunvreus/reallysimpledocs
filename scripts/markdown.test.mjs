import assert from "node:assert/strict";
import test from "node:test";
import { serveMarkdown, withFrontmatter } from "reallysimpledocs/markdown";

const routes = { "/docs/": "/docs/index.md", "/guide/": "/guide.md" };
const fetchAsset = (request) => new Response(new URL(request.url).pathname, {
  headers: { Vary: "Accept-Encoding" },
});

test("only explicit Markdown preferences change the representation", async () => {
  for (const [accept, expected] of [
    ["text/markdown", "/docs/index.md"],
    ["text/markdown, */*", "/docs/index.md"],
    ["text/html;q=0.3, TEXT/Markdown;q=0.9", "/docs/index.md"],
    ["text/markdown;q=0", "/docs/"],
    ["text/markdown;q=0.4, text/html", "/docs/"],
    ["text/markdown;q=0.1, */*;q=0.8", "/docs/"],
    ["text/html, text/markdown", "/docs/"],
    ["*/*", "/docs/"],
    ["", "/docs/"],
  ]) {
    const request = new Request("https://example.org/docs/", { headers: { accept } });
    const response = await serveMarkdown(request, routes, fetchAsset);
    assert.equal(await response.text(), expected, accept);
    assert.equal(response.headers.get("Vary"), "Accept-Encoding, Accept");
  }
});

test("preserve query, validators and HEAD, bypass assets and writes", async () => {
  const headers = { Accept: "text/markdown", "If-None-Match": "abc" };
  const request = new Request("https://example.org/guide?lang=en", { headers, method: "HEAD" });
  const result = await serveMarkdown(request, routes, (asset) => {
    assert.equal(asset.method, "HEAD");
    assert.equal(asset.url, "https://example.org/guide.md?lang=en");
    assert.equal(asset.headers.get("If-None-Match"), "abc");
    return new Response(null, { status: 304, headers: { Vary: "Accept" } });
  });
  assert.equal(result.status, 304);
  assert.equal(result.headers.get("Vary"), "Accept");
  for (const [path, method] of [["/guide/", "POST"], ["/docs/index.md", "GET"], ["/old/", "GET"]]) {
    const req = new Request("https://example.org" + path, { headers, method });
    const response = await serveMarkdown(req, routes, fetchAsset);
    assert.equal(await response.text(), path);
    assert.equal(response.headers.get("Vary"), "Accept-Encoding");
  }
});

test("missing exports fall back to the original URL", async () => {
  const request = new Request("https://example.org/guide/", { headers: { Accept: "text/markdown" } });
  const response = await serveMarkdown(request, routes, (asset) =>
    asset.url.endsWith(".md") ? new Response(null, { status: 404 }) : fetchAsset(asset));
  assert.equal(await response.text(), "/guide/");
});

test("frontmatter escapes quotes and newlines and omits absent fields", () => {
  const content = withFrontmatter("# Body", { title: 'Code: "hi"\n---', description: undefined });
  assert.equal(content, '---\ntitle: "Code: \\"hi\\"\\n---"\n---\n\n# Body');
});
