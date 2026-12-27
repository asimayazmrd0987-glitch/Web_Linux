import { chromium } from "playwright-core";
import assert from "node:assert/strict";

// Exercise the desktop clock without emulating a CPU. asim.mjs covers guest RPC.
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ timezoneId: "UTC" });
  await page.addInitScript(() => {
    window.Worker = class {
      postMessage() {}
      terminate() {}
    };
  });
  await page.clock.install({ time: new Date("2026-01-02T11:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-02T11:59:01Z"));
  await page.goto(process.env.URL || "http://localhost:4177/", {
    timeout: 60000,
  });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await click("Still Study");
  await click("Keep last 50 sessions");
  await page.getByLabel("Local start time").fill("2026-01-02T12:01");
  await page.getByLabel("Weekly").check();
  await click("Save schedule");
  await page.clock.fastForward(125000);
  await page.locator(".count").waitFor();
  assert.equal(await page.locator(".count").innerText(), "24:54");
  await page.reload();
  await page.locator(".study-time").click();
  await page.clock.fastForward(26 * 60000);
  await page.getByText("Start session", { exact: true }).waitFor();
  const plan = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("hyper.studyPlan")),
  );
  assert.equal(new Date(plan.at).toISOString(), "2026-01-09T12:01:00.000Z");
  await click("Cancel schedule");
  await page.getByText("Recent sessions (1)").waitFor();
  await click("Clear history");
  assert.equal(await page.getByText("Recent sessions (1)").count(),0);
  assert.equal(await page.getByText("Cancel schedule").count(), 0);
  console.log("PASS weekly rollover, persistence, expiry and cancellation");
} finally {
  await browser.close();
}
