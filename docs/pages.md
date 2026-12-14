---
description: "Learn how ReallySimpleDocs turns Markdown and MDX files into documentation pages."
---

# Pages

ReallySimpleDocs renders Markdown and MDX files from `docs/`. Add a page, then add its slug to `docs/docs.json`.

## Create a page

```md title="docs/page-title.md"
# Page title

Page content starts here.
```

Save it as `docs/page-title.md`, then add `"page-title"` to the navigation.

ReallySimpleDocs uses the first H1 as the page title. If there is no H1, it falls back to the slug.

Use frontmatter to override the title or description used for page metadata:

```md title="docs/page-title.md"
---
title: Metadata title
description: Metadata description for this page.
---

# Page title
```

`title` overrides the rendered page title and metadata title. `description` overrides the global `site.description` for this page.

## Write Markdown

Use normal Markdown for headings, lists, tables, links, and fenced code blocks. Wide tables scroll horizontally. H2 and H3 headings appear in the “On this page” table of contents.

```md
# Page title

## Section

### Subsection
```

Use fenced code blocks with a language:

````md
```bash
npm run build
```
````

Code blocks get syntax highlighting and copy buttons.

Add `title="..."` after the language for a titled code block:

````md
```js title="astro.config.mjs"
export default {};
```
````

## Use MDX when needed

Use `.mdx` only when a page needs ReallySimpleDocs or Astro components. Markdown remains the default.

```mdx title="docs/page.mdx"
# Page title

<Callout title="MDX works">
  This page uses MDX.
</Callout>
```

Common ReallySimpleDocs components are available by default:

- `Callout`
- `Tabs`
- `Code`
- `Preview`
- `Steps`
- `Card` and `CardGrid`

## Add media

Put images and downloads in `public/media/`, then reference them with an absolute path:

```md
![Diagram](/media/diagram.png)
```

`public/assets/` is reserved for site assets such as CSS, JavaScript, and favicons.

## Exported Markdown

Each page is also available as Markdown at the same route with `.md` appended. With the default `routeBase: "/docs"`, a page like `docs/pages.md` gets these routes:

```text
/docs/pages/
/docs/pages.md
```

Markdown exports strip MDX imports and convert common ReallySimpleDocs components into portable Markdown for agents and readers.

## Discover Markdown pages

Each documentation page links to its Markdown alternate and the site directory in the HTML head. The directory at `/llms.txt` lists Markdown URLs and page descriptions. Use `/llms-full.txt` for a single document containing the manual.

Set `markdownFrontmatter: true` in `reallySimpleDocs({ ... })` to include a title, description when supplied, and canonical HTML URL in each Markdown file. By default the file starts with the page heading.

You can point readers to these files in your own `public/robots.txt`. These comments leave your crawler rules intact.

```txt
# Markdown directory: https://example.com/llms.txt
# Full documentation: https://example.com/llms-full.txt
```

## Serve Markdown on request

Static files work on any host. To also handle `Accept: text/markdown` at HTML URLs, route page requests through a server or Worker. The build writes a map of page paths to Markdown files in `.astro/reallysimpledocs/markdown-routes.json`. Bundle the map with your handler after running `astro build`.

For example, in a Cloudflare Worker at the project root, bind the static assets directory to `ASSETS` and enable `run_worker_first` for the documentation paths.

```js
import { serveMarkdown } from "reallysimpledocs/markdown";
import routes from "./.astro/reallysimpledocs/markdown-routes.json";

export default {
  fetch(request, env) {
    return serveMarkdown(request, routes, (asset) => env.ASSETS.fetch(asset));
  },
};
```

The handler honors explicit Markdown preferences for GET and HEAD, adds `Vary: Accept` on both representations, and falls back to the original asset if the export is missing. It passes other requests through. Use a cache that respects `Vary` or includes the representation in its cache key.

For custom exports, import `markdownPath` and `withFrontmatter` from `reallysimpledocs/markdown`. For example, `markdownPath("/docs", "guide/index")` returns `/docs/guide/index.md`. Use `withFrontmatter(content, { title, url })` to prepend public string fields to a Markdown body. Omitted and null fields are skipped.

## Use HTML carefully

Markdown supports inline HTML, including Basecoat markup:

```html
<div class="alert">
  <h3>Alert title</h3>
  <section>
    <p>Alert content here.</p>
  </section>
</div>
```

Prefer MDX components for reusable UI. The legacy `{% raw %}{% lucide "triangle-alert" %}{% endraw %}` shortcode still works, but new pages should use MDX components or inline SVG for custom UI.
