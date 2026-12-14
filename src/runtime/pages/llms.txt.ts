import config from "virtual:reallysimpledocs/config";
import { flattenMenuSlugs, getPages, getManifest } from "../lib/docs.js";
import { getSite } from "../lib/site.js";

export function GET({ site }) {
  const manifest = getManifest(config);
  const docs = getPages(config);
  const bySlug = new Map(docs.map((doc) => [doc.slug, doc]));
  const siteData = getSite(config);
  const siteUrl = String(site || siteData.url || "").replace(/\/$/, "");
  const lines = [`# ${siteData.title}`, "", "## Docs", ""];

  (manifest.menu || []).forEach((group) => {
    if (group?.type !== "group") return;
    lines.push(`### ${group.label || "Docs"}`, "");

    const addSlug = (slug) => {
      const doc = bySlug.get(slug);
      if (!doc) return;
      const url = `${siteUrl}${doc.markdownPath}`;
      lines.push(`- [${doc.title}](${url})${doc.description ? `: ${doc.description}` : ""}`);
    };

    flattenMenuSlugs([group]).forEach(addSlug);

    lines.push("");
  });

  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
    },
  });
}
