import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
let browser = await chromium.launch({ channel: "chrome" });
try {
  let p = await browser.newPage({ viewport: { width: 1300, height: 960 } });
  p.setDefaultTimeout(6500);
  p.on("pageerror", (err) => console.log(err.message));
  await p.goto(process.argv[2] || pathToFileURL("out/offline/index.html").href);
  let l = (s) => p.locator(s),
    click = (s) => l(s).click();
  await l("article").waitFor();
  for (let width of [1300, 390, 320]) {
    await p.setViewportSize({ width, height: 920 });
    await p.screenshot({ path: "out/ui" + width + ".jpg" });
    console.log(
      width,
      await p.evaluate(() => document.documentElement.scrollWidth),
    );
  }
  await click(".choice:nth-child(2)");
  await click(".star");
  await click(".actions .primary");
  await p.reload();
  await l(".feedback.right").waitFor();
  await click(".actions .primary");
  await click(".choice:first-child");
  await click(".actions .primary");
  await l(".feedback.wrong").waitFor();
  await click(".person");
  await l("input").fill("Alex");
  await click("form button");
  assert.equal(await l(".feedback").count(), 0);
  for (let name of ["2024", "2025", "2026", "2023", "Essays"]) {
    await p.getByText(name, { exact: true }).first().click();
    console.log(name, await l(".num").innerText());
  }
  await l("select").selectOption("DIA");
  await l("textarea").fill("sketch");
  let b = await l(".pad").boundingBox();
  await p.mouse.move(b.x + 10, b.y + 20);
  await p.mouse.down();
  await p.mouse.move(b.x + 100, b.y + 60, { steps: 10 });
  await p.mouse.up();
  await p.reload();
  await l(".pad polyline").waitFor();
  assert.equal(await l("textarea").inputValue(), "sketch");
  await click(".person");
  await click(".profile:first-of-type");
  await l(".feedback.wrong").waitFor();
  await click("nav button:last-child");
  await l(".feedback.right").waitFor();
  console.log("passed");
} finally {
  await browser.close();
}
