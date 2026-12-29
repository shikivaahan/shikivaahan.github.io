import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const base = process.argv[2];
assert(base);
await mkdir("test-results", { recursive: true });
const browser = await chromium.launch();
const errors = [];
try {
  for (const width of [1280, 768, 375]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
      hasTouch: width < 800,
    });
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
    ]) {
      const url = base + "/" + (slug ? slug + "/" : "");
      assert.equal((await p.goto(url)).status(), 200);
      assert.equal(
        (await p.reload({ waitUntil: "networkidle" })).status(),
        200,
      );
      await p.evaluate(() => document.fonts.ready);
      assert.equal(await p.locator("h1").count(), 1);
      assert.equal(await p.locator(".katex-error").count(), 0);
      if (slug) assert(await p.locator("math").count());
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${slug} overflow ${width}`,
      );
      for (const href of await p
        .locator("a")
        .evaluateAll((links) => links.map((a) => a.getAttribute("href"))))
        assert(
          /^https:\/\/github.com\/shikivaahan|^\/(#(notes|projects)|(heat|gauge|stability|flight|eclipse)\/)?$/.test(
            href,
          ),
          href,
        );
      await p.screenshot({
        path: `test-results/${width}-${slug || "home"}.png`,
        fullPage: true,
      });
      if (slug === "flight") continue;
      const input = p.getByRole("slider");
      await input.focus();
      await input.press("Home");
      const start = await p.locator("figure").innerText();
      await input.press("End");
      assert.notEqual(await p.locator("figure").innerText(), start);
      await input.press("ArrowLeft");
      assert.equal(
        +(await input.inputValue()),
        Number(await input.getAttribute("max")) - 1,
      );
      if (slug === "heat") {
        for (const n of ["10", "20", "40", "80", "160"])
          for (const s of ["0.4", "0.5", "0.625"]) {
            await p.locator("select").first().selectOption(n);
            await p.locator("select").last().selectOption(s);
            assert(
              (await p.locator("figure").innerText()).includes(
                (
                  1 -
                  4 * Number(s) * Math.cos(Math.PI / (2 * Number(n))) ** 2
                ).toFixed(4),
              ),
            );
          }
      }
    }
    console.log(width, "six pages and controls checked");
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
