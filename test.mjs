import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import bank from "./bank.json" with { type: "json" };
import { groupQuestions } from "./groups.js";
const groups = groupQuestions(bank.items);
assert.equal(groups.length, 156);
assert.equal(groups.flat().length, 262);
const seen = new Set();
for (const group of groups) {
  for (const prompt of new Set(
    group.map((x) => x.q.toLowerCase().replace(/[^a-z0-9]/g, "")),
  )) {
    assert(!seen.has(prompt), prompt);
    seen.add(prompt);
  }
}
let browser = await chromium.launch({ channel: "chrome" });
try {
  let p = await browser.newPage({ viewport: { width: 1300, height: 960 } });
  p.setDefaultTimeout(6500);
  p.on("pageerror", (err) => console.log(err.message));
  await p.goto(process.argv[2] || pathToFileURL("out/offline/index.html").href);
  let l = (s) => p.locator(s),
    click = (s) => l(s).click();
  await l("article").waitFor();
  assert.match(await l(".num").innerText(), /of 156/);
  await click("summary");
  assert.match(await l("details").innerText(), /2025.*Q10/);
  await click("summary");
  await l("select").selectOption("26B");
  assert.match(await l(".num").innerText(), /of 10/);
  await click(".grid button:nth-child(3)");
  await click(".choice:nth-child(2)");
  await click(".actions .primary");
  await l(".feedback.right").waitFor();
  await l("select").selectOption("");
  await click(".grid button:nth-child(11)");
  assert.match(await l(".source").innerText(), /Model 2.*Q3/);
  await l(".feedback.right").waitFor();
  assert.match(await l(".progress").innerText(), /1 of 156/);
  await click(".grid button:first-child");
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
  assert.match(await l(".num").innerText(), /of 70/);
  await l("select").selectOption("DIA");
  assert.match(await l(".num").innerText(), /of 17/);
  await click(".grid button:nth-child(13)");
  await click("summary");
  assert.match(await l("details").innerText(), /Q18.*Order Lifecycle/);
  await click(".grid button:first-child");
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
