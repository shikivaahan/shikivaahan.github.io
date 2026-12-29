import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base = process.argv[2];
assert(base);
await mkdir("test-results", { recursive: true });
const browser = await chromium.launch();
const errors = [];
const checked = new Set();
const expected = {
  stability: "36.6070",
  quadrature: "9.86959420",
  sparse: "58.1%",
  gauge: "0.01601",
  precision: "0.21386719",
};
try {
  for (const width of [1280, 768, 375]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
      hasTouch: width < 800,
    });
    p.setDefaultTimeout(10000);
    p.setDefaultNavigationTimeout(30000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.goto(base);
    await p.getByText("Read the derivation", { exact: false }).click();
    await p.waitForURL("**/stability/");
    await p.locator(".brand").click();
    await p.waitForURL(base + "/");
    for (const slug of [
      "",
      "stability",
      "heat",
      "flight",
      "gauge",
      "eclipse",
      "sparse",
      "precision",
      "quadrature",
    ]) {
      const url = base + "/" + (slug ? slug + "/" : "");
      console.log(width, url);
      assert.equal((await p.goto(url)).status(), 200);
      assert.equal(
        (await p.reload({ waitUntil: "networkidle" })).status(),
        200,
      );
      await p.evaluate(() => document.fonts.ready);
      assert.equal(await p.locator("h1").count(), 1);
      assert.equal(await p.locator(".katex-error").count(), 0);
      if (slug) {
        assert(await p.locator("math").count());
        await p.locator("summary").click();
        const first = p.locator("details a").first();
        await first.click();
        assert.equal(new URL(p.url()).hash, "#part-1");
        await p.locator("summary").click();
        if (expected[slug])
          assert(
            (await p.locator("article").innerText()).includes(expected[slug]),
            slug,
          );
      }
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${slug} overflow ${width}`,
      );
      for (const href of await p
        .locator("a")
        .evaluateAll((links) => links.map((a) => a.href))) {
        const link = new URL(href);
        if (link.origin !== base) {
          assert.equal(link.protocol, "https:");
          continue;
        }
        if (link.hash && link.pathname === new URL(url).pathname)
          assert.equal(await p.locator(link.hash).count(), 1);
        if (checked.has(link.pathname)) continue;
        assert.equal(
          (await p.request.get(base + link.pathname)).status(),
          200,
          href,
        );
        checked.add(link.pathname);
      }
      for (const image of await p.locator("article img").all()) {
        await image.scrollIntoViewIfNeeded();
        await p.waitForFunction(
          (img) => img.complete && img.naturalWidth > 0,
          await image.elementHandle(),
        );
      }
      await p.screenshot({
        path: `test-results/${width}-${slug || "home"}.png`,
        fullPage: true,
      });
      for (const input of await p.getByRole("slider").all()) {
        const bounds = await input.evaluate((e) => [e.min, e.max].map(Number));
        await input.press("Home");
        assert.equal(+(await input.inputValue()), bounds[0]);
        await input.press("End");
        assert.equal(+(await input.inputValue()), bounds[1]);
        await input.press("ArrowLeft");
        assert(+(await input.inputValue()) < bounds[1]);
      }
      if (slug === "heat") {
        await p.getByRole("slider").press("End");
        assert.match(await p.locator("figure").first().innerText(), /99\.2%/);
        await p.locator("select").first().selectOption("1");
        assert.match(await p.locator("figure").first().innerText(), /57\.6%/);
        await p.locator("select").nth(1).selectOption("crank");
        assert.match(await p.locator("figure").last().innerText(), /0\.3449/);
      }
      for (const select of await p.getByRole("combobox").all()) {
        for (const value of await select
          .locator("option")
          .evaluateAll((opts) => opts.map((o) => o.value))) {
          await select.selectOption(value);
          assert.equal(await select.inputValue(), value);
          assert.doesNotMatch(
            await p
              .locator("figure")
              .allInnerTexts()
              .then((a) => a.join("")),
            /\b(NaN|Infinity)\b/,
          );
          assert(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            `${slug} ${value} ${width}`,
          );
        }
      }
    }
    console.log(width, "nine pages and controls checked");
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
