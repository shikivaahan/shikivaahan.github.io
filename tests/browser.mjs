import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir, readdir, readFile } from "node:fs/promises";
const base = process.argv[2];
assert(base);
const articles = (await readdir("articles")).filter(f => f.endsWith(".mdx"));
const slugs = articles.map(f => f.slice(0, -4));
const mathPages = new Set();
for (const slug of slugs) {
  if (/\$[^$]+\$/.test(await readFile(`articles/${slug}.mdx`, "utf8"))) mathPages.add(slug);
}
await mkdir("test-results", { recursive: true });
const browser = await chromium.launch();
const errors = [];
const checked = new Set();
const expected = {
  stability: "36.6070",
  quadrature: "9.86959420",
  sparse: "218,799",
  gauge: "0.01601",
  precision: "0.21386719",
};
try {
  await Promise.all([1280, 768, 375].map(async width => {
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
    await p.locator('.feature a[href="/eclipse/"]').click();
    await p.waitForURL("**/eclipse/");
    await p.locator("article small a").first().click();
    await p.waitForURL("**/collections/space/");
    await p.locator(".brand").click();
    await p.waitForURL(base + "/");
    const guides = await p.locator('#notes a[href^="/collections/"]').evaluateAll(
      links => links.map(a => new URL(a.href).pathname.slice(1, -1)),
    );
    assert(guides.includes("collections/verification"));
    const listed = await p.locator("main a").evaluateAll(links => links.map(a => new URL(a.href).pathname));
    for (const slug of slugs) assert(listed.includes(`/${slug}/`), slug);
    for (const slug of ["", ...guides, ...slugs]) {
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
      if (guides.includes(slug)) {
        const entries = await p.locator('main .row').all();
        assert(entries.length > 1);
        for (const entry of entries) {
          const href = await entry.getAttribute("href");
          assert(slugs.includes(href.slice(1, -1)));
        }
      } else if (slug) {
        if (mathPages.has(slug)) assert(await p.locator("math").count());
        const outline = p.getByText("In this investigation", { exact: true });
        await outline.click();
        const first = p.locator("details a").first();
        await first.click();
        assert.equal(new URL(p.url()).hash, "#part-1");
        await outline.click();
        for (const summary of await p.locator("article details > summary").all()) {
          if (await summary.innerText() !== "In this investigation") await summary.click();
        }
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
        path: `test-results/${width}-${slug.replaceAll("/", "-") || "home"}.png`,
        fullPage: true,
      });
      const figure = p.locator("figure").first();
      const select = figure.locator("select");
      const slider = figure.getByRole("slider");
      if (slug === "eclipse") {
        const orbit = p.locator('[data-animation="orbital-work"]');
        const position = orbit.getByRole("slider");
        const choose = name => orbit.getByRole("button", {name, exact: true}).click();
        if (width === 375) {
          await orbit.getByRole("button", {name: "Play one orbit"}).tap();
          await p.waitForFunction(() => +document.querySelector('#one-lap input').value >= 4);
          await orbit.getByRole("button", {name: "Pause one orbit"}).tap();
          const paused = await position.inputValue();
          await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          assert.equal(await position.inputValue(), paused);
          await orbit.getByRole("button", {name: "Resume one orbit"}).tap();
          await p.locator("footer").scrollIntoViewIfNeeded();
          await orbit.getByRole("button", {name: "Resume one orbit"}).waitFor();
        }
        await choose("End");
        assert.match(await orbit.innerText(), /Whole lap: 0 J\/kg/);
        assert.match(await orbit.innerText(), /Gained \+964/);
        assert.match(await orbit.innerText(), /Lost −964/);
        await position.fill("180");
        assert.match(await orbit.innerText(), /takes energy away/);
        await choose("Earth’s shadow");
        assert.match(await orbit.innerText(), /In shadow · no push/);
        if (width === 375) {
          const ring = orbit.locator('circle[stroke="transparent"]');
          await ring.scrollIntoViewIfNeeded();
          const box = await ring.boundingBox();
          const radius = await ring.evaluate(el => el.r.baseVal.value * el.getScreenCTM().a);
          const session = await p.context().newCDPSession(p);
          for (let i = 0; i <= 12; i++) {
            const angle = i * Math.PI / 12;
            await session.send("Input.dispatchTouchEvent", {
              type: i ? "touchMove" : "touchStart",
              touchPoints: [{
                x: box.x + box.width / 2 + radius * Math.cos(angle),
                y: box.y + box.height / 2 - radius * Math.sin(angle),
              }],
            });
            if (i === 6) await p.waitForFunction(() =>
              document.querySelector('input[aria-label="Position from noon"]').value === "90");
          }
          await session.send("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
          await session.detach();
          assert.equal(await position.inputValue(), "180");
          assert.match(await orbit.innerText(), /In shadow · no push/);
        }
        await position.fill("345");
        assert.match(await orbit.innerText(), /Light adds energy/);
        assert.match(await orbit.innerText(), /Whole lap: \+434/);
        await choose("0°");
        assert.match(await orbit.innerText(), /Whole lap: 0/);
        await choose("−30°");
        assert.match(await orbit.innerText(), /Whole lap: −434/);
        const coast = p.locator('[data-animation="coast"]');
        await coast.getByRole("button", {name: "End", exact: true}).click();
        assert.match(await coast.innerText(), /−222 m and \+446 m/);
        await coast.getByRole("button", {name: "Stop at furling"}).click();
        assert.match(await coast.innerText(), /Sail furled/);
        const power = p.locator("figure").filter({hasText: "Optical power per kilogram"});
        assert.match(await power.innerText(), /-25\.6 m/);
        await power.locator("select").selectOption("800");
        assert.match(await power.innerText(), /49\.2 m/);
      }
      if (slug === "propagator") {
        const back = figure.getByRole("checkbox");
        assert.match(await figure.innerText(), /−8\.04/);
        await back.uncheck();
        assert.match(await figure.innerText(), /\+18\.27/);
        await back.check();
        await slider.fill("2.5");
        assert.match(await figure.innerText(), /Sign uncertain · net \+0\.73/);
      }
      if (slug === "trust") {
        for (const [bits, answer] of [["3", "1/32"], ["53", "2−55"]]) {
          await select.first().selectOption(bits);
          const result = figure.locator("strong").last();
          await select.last().selectOption("separate");
          assert.equal(await result.textContent(), "0");
          await select.last().selectOption("fused");
          assert.equal(await result.textContent(), answer);
        }
      }
      if (slug === "sparse") {
        await select.selectOption("1");
        assert.match(await figure.innerText(), /1,062/);
        await figure.getByRole("checkbox").uncheck();
        assert.match(await figure.innerText(), /53 out/);
        const streets = p.locator("figure").nth(1);
        assert.match(await streets.innerText(), /One solution/);
        await streets.locator("select").selectOption("any");
        assert.match(await streets.innerText(), /Two solutions/);
        assert.match(await p.locator("figure").last().innerText(), /58\.1%/);
      }
      if (slug === "signal") {
        const figure = p.locator('[data-animation="signal-front"]');
        const select = figure.locator("select");
        for (const [i, count] of ["0.00", "15.26", "38.67", "38.03"].entries()) {
          await select.first().selectOption({ value: String(2 ** -i) });
          assert((await figure.innerText()).includes(`Walk: ${count}`));
        }
        await select.last().selectOption("1");
        assert.match(await figure.innerText(), /Walk: 0\.00/);
      }
      if (slug === "seasons") {
        const days = p.locator('[data-animation="two-days"]');
        await days.getByRole("button", { name: "Whole day" }).click();
        assert.match(await days.innerText(), /\+0\.452 MJ/);
        const peaks = p.locator('[data-animation="peak-merger"]');
        await peaks.getByRole("button", {name: "14° N", exact: true}).click();
        assert.match(await peaks.innerText(), /26\.7 days apart/);
        assert.match(await peaks.innerText(), /0\.027/);
        await peaks.getByRole("button", {name: "20° N", exact: true}).click();
        assert.match(await peaks.innerText(), /One peak in June/);
      }
      if (slug === "shape") {
        await figure.getByRole("button", { name: "Restore size and eccentricity only" }).click();
        assert.match(await figure.innerText(), /RMS gap 1\.0315/);
        await figure.getByRole("radio", { name: "Equal times" }).check();
        assert.match(await figure.innerText(), /RMS gap 0\.0000/);
      }
      if (slug === "flight") {
        const fit = p.locator("figure").nth(3);
        assert.match(await fit.innerText(), /Fit error \+10\.17/);
        await fit.getByRole("slider").fill("20");
        const limit = (await fit.innerText()).match(/limit ±([\d.]+)/);
        assert.equal(Number(limit[1]).toFixed(1), "3.3");
      }
      if (slug === "springs") {
        const loop = p.locator('[data-animation="solver-visits"]');
        await loop.getByRole("button", {name: "Read left"}).click();
        assert.match(await loop.innerText(), /new left/);
        await loop.getByRole("button", {name: "Right first"}).click();
        assert.match(await loop.innerText(), /new right/);
        const bench = p.locator('[data-animation="energy-test"]');
        assert.match(await bench.innerText(), /\+0\.29477/);
        await bench.getByRole("button", { name: "Right first" }).click();
        assert.match(await bench.innerText(), /−0\.29477/);
        await bench.getByRole("button", { name: "1/32" }).click();
        assert.match(await bench.innerText(), /−0\.01095/);
        assert.equal((await bench.innerText()).match(/Total 1\.00000/g)?.length, 2);
      }
      if (slug === "gauge") {
        const pair = p.locator("figure").last();
        assert.match(await pair.innerText(), /0\.01592/);
        await pair.getByRole("slider").last().press("End");
        await pair.getByRole("slider").first().press("Home");
        assert.match(await pair.innerText(), /0\.00406/);
      }
      if (slug === "duct") {
        assert.match(await figure.textContent(), /Net force: 19\.0 N/);
        await select.selectOption("1");
        await slider.press("End");
        assert.match(await figure.textContent(), /Net force: -217\.1 N/);
        const local = p.locator("figure").last();
        const mach = local.getByRole("slider");
        await mach.fill("1");
        assert.match(await local.innerText(), /No force left/);
        await mach.press("End");
        assert.match(await local.innerText(), /Possible/);
        await local.locator("select").selectOption("1");
        assert.match(await local.innerText(), /Impossible/);
      }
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
        await select.selectOption("0.5");
        await slider.fill("20");
        assert.match(await figure.innerText(), /The wave vanishes/);
        const run = p.locator("figure").nth(1);
        await run.getByRole("slider").press("End");
        assert.match(await run.innerText(), /99\.2%/);
        await run.locator("select").selectOption("1");
        assert.match(await run.innerText(), /57\.6%/);
        await p.locator("figure").last().locator("select").first().selectOption("crank");
        assert.match(await p.locator("figure").last().innerText(), /0\.3449/);
      }
      for (const select of await p.getByRole("combobox").all()) {
        for (const value of await select
          .locator("option")
          .evaluateAll((opts) => opts.map((o) => o.value))) {
          await select.selectOption({ value });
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
      if (guides.includes(slug)) {
        await p.getByRole("link", { name: "All collections" }).click();
        await p.waitForURL(base + "/#notes");
        assert(await p.locator("#notes").isVisible());
      }
    }
    console.log(width, "pages and controls checked");
    await p.close();
  }));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
