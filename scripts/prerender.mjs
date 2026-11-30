import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const indexPath = resolve(root, "dist", "index.html");

const vite = await createServer({
  root,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

try {
  const { render } = await vite.ssrLoadModule("/src/entry-server.jsx");
  const appHtml = render();
  if (!appHtml.includes("<h1") || !appHtml.toLowerCase().includes("vincentius")) {
    throw new Error("Prerendered markup is missing the homepage heading or name");
  }

  let template = readFileSync(indexPath, "utf8");
  const rootRe = /<div id="root"><\/div>/;
  if (!rootRe.test(template)) {
    throw new Error("Could not find empty #root in dist/index.html");
  }
  template = template.replace(rootRe, `<div id="root">${appHtml}</div>`);
  writeFileSync(indexPath, template);
  console.log("Prerendered homepage into dist/index.html");
} finally {
  await vite.close();
}