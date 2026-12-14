import { serveMarkdown } from "../src/runtime/lib/markdown.js";
import routes from "../.astro/reallysimpledocs/markdown-routes.json";

export default {
  fetch(request, env) {
    return serveMarkdown(request, routes, (asset) => env.ASSETS.fetch(asset));
  },
};
