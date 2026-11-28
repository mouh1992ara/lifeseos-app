/**
 * Regression test for the H1 extraction fix.
 *
 * node-html-parser's `node.text` concatenates descendant text nodes without
 * separators, so a heading written as inline <span>s (a common pattern for
 * animated hero titles) was reported to users as fused words
 * ("andimprove"). extractSeo must insert a space at element boundaries.
 */
import { extractSeo } from "../lib/seo-html.ts";

let pass = 0;
let fail = 0;
const ok = (label: string, cond: boolean) => {
  if (cond) pass += 1;
  else fail += 1;
  console.log((cond ? "PASS" : "FAIL") + "  " + label);
};

const html = (h1: string) =>
  `<!doctype html><html><head><title>t</title></head><body>${h1}</body></html>`;

const fused = extractSeo(
  html(
    `<h1><span><span>Audit,</span> </span><span><span>analyze</span> </span><span><span>and</span></span><span>improve your SEO.</span></h1>`,
  ),
  "https://example.com/",
);
ok(
  "inline <span> words are separated by spaces, not fused",
  fused.h1[0] === "Audit, analyze and improve your SEO.",
);

const plain = extractSeo(html(`<h1>Plain heading</h1>`), "https://example.com/");
ok("plain headings keep their text", plain.h1[0] === "Plain heading");

const nested = extractSeo(
  html(`<h2>Why <strong>robots.txt</strong> matters</h2>`),
  "https://example.com/",
);
ok(
  "heading analysis uses the same spaced text",
  nested.headings.items[0]?.text === "Why robots.txt matters",
);

const missing = extractSeo(html(`<p>no heading</p>`), "https://example.com/");
ok("missing H1 still detected", missing.h1Count === 0);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
