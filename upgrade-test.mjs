import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import bank from "./bank.json" with { type: "json" };
import { groupQuestions, isAvailable } from "./groups.js";
const hidden = bank.items.filter((q) => !isAvailable(q));
assert.equal(hidden.length, 6);
const archived = Object.fromEntries(
  hidden.map((q) => [
    q.id,
    { star: true, checked: true, rating: "right", value: "saved " + q.id },
  ]),
);
const browser = await chromium.launch({ channel: "chrome" });
const responses = Object.fromEntries(
  bank.items
    .filter((x) => x.options)
    .map((q, i) => [
      q.id,
      {
        value: "ABCD"[i % 4],
        checked: i % 3 !== 0,
        star: i % 5 === 0,
        attemptedAt: 123000 + i,
      },
    ]),
);
assert.equal(Object.keys(responses).length, 180);
const original = {
  person: "Student",
  people: {
    Student: {
      tab: "Essays",
      paper: "",
      positions: {
        Essays: 4,
        "grouped:LST": 24,
        "grouped:All questions": groupQuestions(bank.items).findIndex(
          (g) => g[0].id === "LST-26",
        ),
      },
      responses: {
        ...responses,
        ...archived,
        "DEF-5": { value: "my saved work", checked: true },
      },
    },
    Alex: { tab: 2025, paper: "", positions: {}, responses },
  },
};
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 875 } });
  p.setDefaultTimeout(6000);
  await p.goto(process.argv[2] || pathToFileURL("out/offline/index.html").href);
  await p.evaluate(
    (data) => localStorage.setItem("swe131.practice.1", JSON.stringify(data)),
    original,
  );
  await p.reload();
  assert.match(await p.locator(".num").innerText(), /3 of 64/);
  assert.match(await p.locator(".progress").innerText(), /0 of 64/);
  assert.match(await p.locator("nav button:last-child").innerText(), /36/);
  await p.locator(".self-mark .yes").click();
  await p.reload();
  await p.locator(".feedback.right").waitFor();
  assert.equal(await p.locator("textarea").inputValue(), "my saved work");
  await p.locator("article").scrollIntoViewIfNeeded();
  await p.screenshot({ path: "out/essay.jpg" });
  await p.locator("select").selectOption("LST");
  assert.match(await p.locator(".source").innerText(), /Q26 /);
  assert.match(await p.locator(".num").innerText(), /22 of 23/);
  await p.locator("nav button:first-child").click();
  assert.match(await p.locator(".source").innerText(), /Q26 /);
  await p.locator("nav button:last-child").click();
  assert.match(await p.locator(".num").innerText(), /of 36/);
  await p.locator('nav button:has-text("Essays")').click();
  await p.locator("select").selectOption("DIA");
  for (const n of [1, 5, 6, 8, 13, 17]) {
    await p
      .locator(".grid button")
      .nth(n - 1)
      .click();
    await p.locator(".actions .primary").click();
    await p.locator("figure img").evaluate((img) => img.decode());
    await p.locator(".self-mark .no").click();
  }
  await p.reload();
  await p.locator(".feedback.wrong").waitFor();
  await p.locator('nav button:has-text("Essays")').click();
  p.once("dialog", (d) => d.accept());
  await p.locator(".restart").click();
  await p.locator(".grid .right").waitFor({ state: "hidden" });
  const data = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("swe131.practice.1")),
  );
  assert.deepEqual(data.people.Alex, original.people.Alex);
  for (const [id, a] of Object.entries(archived))
    assert.deepEqual(data.people.Student.responses[id], a);
  for (const [id, a] of Object.entries(responses))
    assert.deepEqual(data.people.Student.responses[id], a);
  console.log(
    "All 180 MCQ records unchanged, second profile intact, all six diagram images decoded.",
  );
} finally {
  await browser.close();
}
