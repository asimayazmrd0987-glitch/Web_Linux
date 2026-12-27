import { chromium } from "playwright-core";
import assert from "node:assert/strict";

// This suite isolates React interaction from the Linux guest and model downloads.
const browser = await chromium.launch({
  executablePath:process.env.CHROME||"/usr/bin/chromium", args:["--no-sandbox"]
});
try {
  const page=await browser.newPage();
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>{
    window.Worker=class{postMessage(){} terminate(){}};
    Object.defineProperty(window,"LanguageModel",{configurable:true,value:{
      availability:async()=>"available",
      create:async()=>({
        prompt:async text=>"Local reply • "+text.split("\n").at(-1),
        destroy(){window.modelReleased=true}
      })
    }});
  });
  await page.goto(process.env.URL||"http://localhost:4177/",{timeout:60000});
  async function launch(q) {
    await page.locator(".brand").click();
    await page.getByPlaceholder("Search applications").fill(q);
    await page.keyboard.press("Enter");
  }
  const app=page.locator(".frame.focus");
  const button=name=>app.getByRole("button",{name,exact:true});
  await launch("Calculator");
  await button("7").click();
  assert(await button("7").evaluate(node=>node===document.activeElement));
  await button("+").click();
  await button("3").click();
  await button("=").click();
  await app.getByText("10",{exact:true}).first().waitFor();
  await launch("Regex Tester");
  await app.locator("textarea").first().fill("sample");
  const pattern = app.getByPlaceholder("Enter regex pattern...");
  await pattern.fill("[");
  await app.getByText(/Invalid regular expression/i).waitFor();
  await pattern.fill("amp");
  await app.getByText(/Invalid regular expression/i).waitFor({state:"hidden"});
  await launch("Subora");
  await app.getByLabel("Ask Subora").fill("help");
  await app.locator(".local-model summary").click();
  await button("Ask local model").click();
  await app.getByText("Local reply • help").waitFor();
  assert(await page.evaluate(()=>window.modelReleased));
  await page.evaluate(()=>{delete window.LanguageModel});
  await button("Ask local model").click();
  await app.getByText(/No ready on-device model/).waitFor();
  assert.deepEqual(errors,[]);
  console.log("PASS calculator focus, arithmetic, regex error recovery, model adapter and fallback");
}finally{await browser.close()}
