import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
import { course, bank } from "../scripts/content.mjs";
test("34 different lessons with worked examples, numeric checks and English exercises", () => {
  assert.equal(course.length, 34);
  assert.equal(new Set(course.map((l) => l.topic)).size, 34);
  for (const l of course) {
    assert.ok(l.theory.length >= 3 && l.terms);
    assert.equal(l.examples.length, 2);
    assert.ok(l.examples.every((e) => e.length >= 4));
    assert.ok(Number.isFinite(l.check.answer));
    assert.ok(l.test.a.length === 5 && l.test.a[l.test.k]);
    assert.ok(
      l.control.min <= l.control.value && l.control.value <= l.control.max,
    );
  }
});
test("public practice includes all sections, only original questions", () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5].map((s) => bank.filter((z) => z.s === s).length),
    [15, 15, 5, 10, 10, 10],
  );
  assert.ok(bank.every((z) => z.src === 4 && z.a[z.k] && !z.img && !z.imgs));
});
test("all diagrams render at initial points and both limits", () => {
  const target = { innerHTML: "", replaceChildren() {} };
  const ctx = {
    window: {},
    AbortController,
    TextDecoder,
    TextEncoder,
    URL,
    Blob,
    Request,
    Response,
    Headers,
    console,
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    document: { createElement: () => ({ getContext: () => ({}), style: {} }) },
  };
  vm.runInNewContext(readFileSync("docs/visuals.js", "utf8"), ctx);
  for (const [i, l] of course.entries())
    for (const v of [l.control.min, l.control.value, l.control.max]) {
      let [caption, stop] = ctx.window.illustrate(target, i, v);
      assert.ok(
        caption && !/NaN|undefined|Infinity/.test(caption + target.innerHTML),
        l.topic,
      );
      stop();
    }
});
test("Pages artifact contains no private assets or file links", () => {
  for (const f of readdirSync("docs")) {
    assert.ok(!/bank|photo|materials/i.test(f));
    assert.doesNotMatch(
      readFileSync("docs/" + f, "utf8"),
      /drive\.google\.com|data:image\/jpeg;base64,|[A-Z]:[\\/]Users[\\/]/,
    );
  }
});
