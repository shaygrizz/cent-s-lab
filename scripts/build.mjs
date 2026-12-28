import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { course, bank } from "./content.mjs";
import { Script } from "node:vm";
const read = (file) => readFileSync(file, "utf8");
const out = (name, data) => writeFileSync("docs/" + name, data);
mkdirSync("docs", { recursive: true });
// The static entry points use relative paths for project Pages and offline previews.
// Keep personal content out of this build. Only the bundled Lab bank is public.
out("index.html", read("src/index.html"));
out(
  "data.js",
  "const DB=" +
    JSON.stringify(bank) +
    ";\nconst COURSE=" +
    JSON.stringify(course) +
    ";\n",
);
out(
  "app.css",
  ["base", "course"]
    .map((name) => read("src/styles/" + name + ".css"))
    .join("\n"),
);
const scripts = [
  "shell",
  "content/admissions",
  "practice/catalog",
  "practice/exams",
  "practice/session",
  "visuals/controls",
  "course/lessons",
  "practice/materials",
];
const app = scripts
  .map((name) => "// " + name + "\n" + read("src/" + name + ".js"))
  .join("\n;\n");
new Script(app);
out("app.js", app);
await build({
  entryPoints: ["src/visuals/course.js"],
  bundle: true,
  minify: true,
  outfile: "docs/visuals.js",
  target: "es2022",
  legalComments: "eof",
});
copyFileSync("node_modules/three/LICENSE", "docs/three-LICENSE.txt");
out(".nojekyll", "");
console.log(
  "Built",
  course.length,
  "lessons and",
  bank.length,
  "public questions",
);
