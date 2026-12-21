// Bundle only the browser rules. A single file also works locally over file://.
import { build } from "vite";
import { readFile, mkdir, writeFile } from "node:fs/promises";

const result = await build({
  configFile: false,
  publicDir: false,
  envDir: false,
  build: {
    write: false,
    lib: { entry: "demo/main.ts", formats: ["iife"], name: "FreeSenderDemo" },
  },
});
const bundle = Array.isArray(result) ? result[0] : result;
const [script] = bundle.output;
if (bundle.output.length !== 1 || script.type !== "chunk" || script.imports.length) {
  throw new Error("The offline demo must be a single script");
}
const html = await readFile("demo/index.html", "utf8");
const css = await readFile("demo/style.css", "utf8");
await mkdir("dist/demo", { recursive: true });
await writeFile("dist/demo/index.html", html
  .replace("/* CSS */", () => css)
  .replace("/* JS */", () => script.code.replaceAll(/<\/script/gi, "<\\/script")));
console.log("Open dist/demo/index.html in a browser.");
