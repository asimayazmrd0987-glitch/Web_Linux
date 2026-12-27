import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
try {
  p.setDefaultTimeout(8000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 250));
  });
  await p.goto(process.env.URL || "http://localhost:4177/", { timeout: 60000 });
  await p.waitForSelector(".termfoot span", { timeout: 120000 });
  const launch = p.locator(".dock [aria-label=Applications]");
  await launch.click();
  const names = await p.locator(".launcher button").allTextContents();
  await launch.click();
  for (const n of names.slice(1)) {
    await launch.click();
    await p
      .locator(".launcher")
      .getByRole("button", { name: n, exact: true })
      .click();
    const area = p.locator(".frame.focus .body");
    await p
      .locator(".frame.focus .titlebar strong")
      .filter({ hasText: n })
      .waitFor();
    await p.waitForFunction(
      () =>
        !document
          .querySelector(".frame.focus .body")
          ?.innerText.startsWith("Loading…"),
    );
    await p.waitForTimeout(170);
    if ((await area.innerText()).includes("This app stopped")) errors.push(n);
    console.log(n, (await area.innerText()).slice(0, 35).replaceAll("\n", " "));
    await p.locator(".frame.focus [aria-label=Close]").first().click();
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
