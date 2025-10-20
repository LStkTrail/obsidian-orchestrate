import { build } from "esbuild";
import fs from "node:fs";

const isWatch = process.argv.includes("--watch");

const common = {
  entryPoints: ["src/main.ts"],
  bundle: true,
  outfile: "dist/main.js",
  platform: "browser",
  format: "cjs",
  target: ["es2020"],
  sourcemap: "inline",
  external: ["obsidian", "electron", "fs", "os", "path"]
};

async function run() {
  if (isWatch) {
    const ctx = await build({ ...common, watch: true });
    console.log("[build] watching…");
  } else {
    await build(common);
    console.log("[build] done");
  }
  // copy static
  fs.cpSync("manifest.json", "dist/manifest.json", { force: true });
  fs.cpSync("styles.css", "dist/styles.css", { force: true });
  fs.cpSync("versions.json", "dist/versions.json", { force: true });
}
run();
