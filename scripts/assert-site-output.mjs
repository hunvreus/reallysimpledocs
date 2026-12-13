import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const read = (file) => {
  const filePath = path.join(root, file);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Expected ${file} to exist.`);
  }
  return fs.readFileSync(filePath, "utf8");
};

const assertIncludes = (file, expected) => {
  const content = read(file);
  if (!content.includes(expected)) {
    throw new Error(`Expected ${file} to include: ${expected}`);
  }
};

assertIncludes(
  "dist/sitemap-index.xml",
  "https://reallysimpledocs.com/sitemap-0.xml",
);
assertIncludes("dist/sitemap-0.xml", "https://reallysimpledocs.com/quickstart/");
assertIncludes(
  "dist/robots.txt",
  "Sitemap: https://reallysimpledocs.com/sitemap-index.xml",
);
assertIncludes(
  "dist/pages/index.html",
  '<meta name="description" content="Learn how ReallySimpleDocs turns Markdown and MDX files into documentation pages.">',
);
assertIncludes(
  "dist/pages/index.html",
  '<meta property="og:description" content="Learn how ReallySimpleDocs turns Markdown and MDX files into documentation pages.">',
);

assertIncludes("dist/pages/index.html", '<meta property="og:type" content="article">');
assertIncludes("dist/index.html", '<meta property="og:type" content="website">');
assertIncludes("dist/pages/index.html", '<link rel="canonical" href="https://reallysimpledocs.com/pages/">');
assertIncludes("dist/index.html", '<link rel="alternate" type="text/markdown" href="https://reallysimpledocs.com/index.md">');
assertIncludes("dist/components/index.html", '<link rel="alternate" type="text/markdown" href="https://reallysimpledocs.com/components/index.md">');
assertIncludes("dist/pages/index.html", '<link rel="describedby" type="text/plain" href="https://reallysimpledocs.com/llms.txt">');
assertIncludes("dist/pages.md", '---\ntitle: "Pages"\ndescription: "Learn how ReallySimpleDocs turns Markdown and MDX files into documentation pages."\nurl: "https://reallysimpledocs.com/pages/"\n---\n\n# Pages');
assertIncludes(".astro/reallysimpledocs/markdown-routes.json", '"/components/":"/components/index.md"');
assertIncludes("dist/robots.txt", "https://reallysimpledocs.com/llms.txt");
assertIncludes("dist/pages/index.html", '"@type":"BreadcrumbList"');
assertIncludes("dist/pages/index.html", '"@type":"TechArticle"');

assertIncludes("dist/pages/index.html", 'class="typeset" data-doc-content');
assertIncludes("dist/components/index.html", 'class="card transition-colors hover:bg-muted ');
assertIncludes("dist/components/code/index.html", 'data-not-typeset');

console.log("Site output assertions passed.");
