const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
  });
  try {
    const t = await b.newPage();
    t.setDefaultTimeout(10000);
    t.on("pageerror", console.error);
    t.on("dialog", (d) => d.accept());
    await t.goto(
      require("node:url").pathToFileURL(__dirname + "/ui/index.html").href,
    );
    assert.equal(await t.title(), "NEO");
    for (const [k, v] of Object.entries({
      origin: "HWH",
      dest: "NDLS",
      people: "Demo",
      fare: "150",
      pnr: "1234567890",
      day: "2027-01-12",
    }))
      await t.fill("[name=" + k + "]", v);
    await t.click(".primary");
    await t.reload();
    await t.waitForSelector("article");
    await t.click("#guide");
    assert(await t.isVisible("#manual"));
    await t.click("#return");
    await t.click("article button:last-child");
    assert((await t.innerText("#route")).includes("NDLS"));
    assert.equal(
      await t.getAttribute("#official", "href"),
      "https://www.irctc.co.in/nget/train-search",
    );
    await t.keyboard.press("Escape");
    await t.fill("#query", "xyz");
    assert.equal(await t.locator("article").count(), 0);
    await t.fill("#query", "hwh");
    await t.click("article button:nth-child(2)");
    await t.selectOption("[name=status]", "RAC");
    await t.fill("[name=train]", "12301");
    await t.click(".primary");
    await t.click("article button");
    assert((await t.innerText("pre")).includes("12301"));
    assert((await t.pdf()).length > 1000);
    await t.click("#close");
    const download = t.waitForEvent("download");
    await t.click("#backup");
    let path = await (await download).path();
    await t.click("article button:nth-child(3)");
    assert.equal(await t.locator("article").count(), 0);
    await t.setInputFiles("#upload", path);
    await t.waitForSelector("article");
    assert.equal(await t.locator("article").count(), 1);
    await t.click("article button:nth-child(5)");
    assert(
      (await t.innerText("pre")).includes("RAC") &&
        (await t.innerText("pre")).includes("খসড়া"),
    );
    await t.click("#close");
    await t.click("article button:nth-child(4)");
    for (const k of ["pnr", "fare", "day"])
      assert.equal(await t.inputValue("[name=" + k + "]"), "");
    await t.click("[type=reset]");
    await t.selectOption("#saved", "Demo");
    await t.click("#addPerson");
    assert.equal(await t.inputValue("[name=people]"), "Demo");
    await t.fill("#from", "2027-02-01");
    assert(await t.isDisabled("#csv"));
    await t.click("#clear");
    assert((await t.innerText("#summary")).includes("150.00"));
    const csv = t.waitForEvent("download");
    await t.click("#csv");
    assert(
      require("node:fs")
        .readFileSync(await (await csv).path(), "utf8")
        .includes("Demo"),
    );
    console.log("PASS");
  } finally {
    await b.close();
  }
})();
