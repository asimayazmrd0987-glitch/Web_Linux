import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(35000);
  await p.goto(process.env.URL || "http://localhost:4177/", { timeout: 60000 });
  await p.waitForSelector(".brand", { timeout: 60000 });
  const click = (name) =>
    p
      .locator(".frame.focus")
      .getByRole("button", { name, exact: true })
      .click();
  const launch = async (q) => {
    await p.keyboard.press("Control+k");
    await p.getByPlaceholder("Search applications").fill(q);
    await p.keyboard.press("Enter");
  };
  await launch("Still Study");
  await click("Start session");
  await launch("snake");
  await p.getByText("This can wait.").waitFor();
  await click("Manage session");
  await click("Pause");
  await click("Resume");
  await click("+15 min");
  assert.match(await p.locator(".count").innerText(), /^(39|40):/);
  await click("End session");
  assert.equal(await p.locator(".study-cover").count(), 0);
  await launch("Desktop Modes");
  await click("Privacy");
  assert.equal(await p.locator(".shortcuts").isVisible(), false);
  await click("Standard");
  await launch("Subora");
  await p.keyboard.press("Control+Alt+ArrowLeft");
  await p.waitForFunction(()=>document.querySelector(".app-subora").getBoundingClientRect().left===6);
  await p.keyboard.press("Control+Alt+ArrowDown");
  await click("Where is my Ufone SIM?");
  await click("Hardware Center");
  await p.getByText("Mobile broadband · host only").waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  assert(
    await p
      .locator(".asim-panel:visible")
      .last()
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  );
  await p.setViewportSize({ width: 1366, height: 768 });
  await p.locator(".termfoot span").waitFor({ timeout: 120000 });
  await click("Run diagnostics");
  await p.locator(".app-hardware pre").filter({ hasText: "Linux" }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS focus, modes, assistant, mobile layout, live guest diagnostics",
  );
} finally {
  await browser.close();
}
