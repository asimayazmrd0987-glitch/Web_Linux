import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
try {
  p.setDefaultTimeout(45000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 250));
  });
  await p.goto(process.env.URL || "http://localhost:4177/", { timeout: 60000 });
  await p.waitForSelector(".termfoot span", { timeout: 150000 });
  await p.waitForTimeout(550);
  const key = (k) => p.keyboard.press(k);
  const enter = async (s) => {
    await p.keyboard.type(s);
    await key("Enter");
    await p.waitForTimeout(800);
  };
  const dock = (name) =>
    p.locator(".dock").getByRole("button", { name, exact: true }).click();
  const see = (text) => p.getByText(text, { exact: false }).first().waitFor();
  const click = (text) =>
    p
      .locator(".frame.focus")
      .getByRole("button", { name: text, exact: true })
      .click();
  await p.screenshot({ path: "/tmp/desk.png" });
  await enter("echo shell-data > result.txt");
  await dock("Files");
  await see("result.txt");
  await p.screenshot({ path: "/tmp/files.png" });
  await p.locator(".filemain").filter({ hasText: "result.txt" }).click();
  const editor = p.locator(".editor textarea");
  await p.waitForFunction(() =>
    document.querySelector(".editor textarea")?.value.includes("shell-data"),
  );
  await editor.fill("Testing editor 42");
  await click("Save");
  await see("Saved /home/user/result.txt");
  await click("Close");
  await dock("Terminal");
  await enter("cat result.txt");
  assert(
    (await p.locator(".console:visible").innerText()).includes(
      "Testing editor 42",
    ),
  );
  console.log("shell ↔ files ↔ editor ok");
  await enter("missions");
  await see("Find your bearings");
  await click("Show hint");
  await p.screenshot({ path: "/tmp/labs.png" });
  await p.locator(".example").click();
  await p.waitForTimeout(400);
  await key("Enter");
  await p.waitForTimeout(900);
  await dock("Training Labs");
  await click("Check work");
  await see("The check passed");
  console.log("missions ok");
  await click("Close");
  await dock("System Monitor");
  await see("Mem:");
  await click("Close");
  await dock("Settings");
  await see("Personalization");
  await click("Close");
  await dock("Applications");
  await p.screenshot({ path: "/tmp/launch.png" });
  await key("Escape");
  await p.locator('[aria-label="Workspace 2"]').click();
  assert((await p.locator(".frame:visible").count()) === 0);
  await p.locator('[aria-label="Workspace 1"]').click();
  await p.locator(".termfoot").getByText("Console").click();
  await enter("uname -s");
  assert((await p.locator(".console:visible").innerText()).includes("Linux"));
  await p.getByRole("button", { name: "Hide second console" }).click();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: "/tmp/phone.png" });
  assert.deepEqual(errors, []);
  console.log("monitor, settings, launcher, workspaces and second console ok");
} catch (e) {
  await p.screenshot({ path: "/tmp/err.png" });
  throw e;
} finally {
  await b.close();
}
