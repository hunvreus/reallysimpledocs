import config from "virtual:reallysimpledocs/config";
import { getMarkdownExport, getPages } from "../lib/docs.js";
import { getSite } from "../lib/site.js";
import { withFrontmatter } from "../lib/markdown.js";

export function getStaticPaths() {
  return getPages(config).map((page) => ({
    params: { slug: page.slug },
    props: { page },
  }));
}

export function GET({ props, site }) {
  const { page } = props;
  let content = getMarkdownExport(config, page);
  if (config.markdownFrontmatter) {
    const origin = String(site || getSite(config).url || "").replace(/\/$/, "");
    content = withFrontmatter(content, {
      title: page.title,
      description: page.description,
      url: origin + page.path,
    });
  }
  return new Response(content, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
    },
  });
}
