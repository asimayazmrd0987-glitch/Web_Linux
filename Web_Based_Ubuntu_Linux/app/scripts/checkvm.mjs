import { chromium } from "playwright-core";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (e) => console.log(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  await p.goto(process.env.URL || "http://localhost:4177/", { timeout: 60000 });
  await p.waitForSelector(".termfoot span", { timeout: 120000 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: "/tmp/view.png" });
  console.log(
    await p.evaluate(async () => {
      const m = await import("/src/machine.js");
      const { lessons } = await import("/src/training.js");
      const results = [];
      for (const [name, , , cmd, check] of lessons) {
        await m.run(cmd);
        await m.run(check);
        results.push(name + " OK");
      }
      await m.storeFile("/home/user/Hello ' there", "hi 🌺☃");
      await m.save();
      return [results, localStorage.getItem("hyper.home")?.length];
    }),
  );
  await p.reload();
  await p.waitForSelector(".termfoot span", { timeout: 120000 });
  console.log(
    await p.evaluate(async () => {
      let m = await import("/src/machine.js");
      const result = await m.run("cat Hello*; touch more");
      if (result !== "hi 🌺☃") throw Error("Restored text mismatch");
      return "Linux files restored successfully";
    }),
  );
  for (const clear of [false, true]) {
    await p.evaluate(async (value) => {
      const m = await import("/src/machine.js");
      await m.restart(value);
    }, clear);
    await p.waitForSelector(".termfoot span", { timeout: 120000 });
    await p.evaluate(async (value) => {
      const m = await import("/src/machine.js");
      await m.run(
        value
          ? "test ! -e finding.txt && test -f labs/report.txt"
          : "grep -qx reviewed finding.txt",
      );
    }, clear);
    console.log(clear ? "Explicit reset OK" : "Non-destructive restart OK");
  }
} finally {
  await b.close();
}
