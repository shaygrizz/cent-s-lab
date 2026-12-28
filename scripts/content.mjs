import { readFileSync } from "node:fs";
const json = (name) =>
  JSON.parse(
    readFileSync(
      new URL("../src/content/" + name + ".json", import.meta.url),
      "utf8",
    ),
  );
const checks = json("checks");
export const course = [
  "numbers",
  "algebra",
  "functions",
  "geometry",
  "statistics",
  "calculus",
]
  .flatMap((file, section) => json(file).map((row) => ({ ...row, section })))
  .map((lesson, index) => ({ ...lesson, test: checks[index] }));
export const bank = json("lab");
