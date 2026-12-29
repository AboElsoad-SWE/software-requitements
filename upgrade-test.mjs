import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import bank from "./bank.json" with { type: "json" };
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
      positions: { Essays: 4 },
      responses: {
        ...responses,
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
  await p.locator(".self-mark .yes").click();
  await p.reload();
  await p.locator(".feedback.right").waitFor();
  assert.equal(await p.locator("textarea").inputValue(), "my saved work");
  await p.locator("article").scrollIntoViewIfNeeded();
  await p.screenshot({ path: "out/essay.jpg" });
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
  const data = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("swe131.practice.1")),
  );
  assert.deepEqual(data.people.Alex, original.people.Alex);
  for (const [id, a] of Object.entries(responses))
    assert.deepEqual(data.people.Student.responses[id], a);
  console.log(
    "All 180 MCQ records unchanged, second profile intact, all six diagram images decoded.",
  );
} finally {
  await browser.close();
}
