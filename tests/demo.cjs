const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");

(async () => {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    for (const width of [1280, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      page.setDefaultTimeout(5000);
      page.on("pageerror", console.error);
      await page.goto(pathToFileURL(process.cwd() + "/app/static/index.html").href);
      await page.locator("#demoAccounts button").first().click();
      await page.fill("#chatInput", "我要投诉，收费窗口服务态度不好，请创建工单");
      await page.click("#sendBtn");
      await page.click("#messages [data-ticket]");
      await page.waitForSelector(".timeline");
      await page.click("#refreshTickets");
      await page.getByText("工单已刷新").waitFor();
      await page.fill("#query", "xyz999");
      await page.getByText("没有符合条件的工单").waitFor();
      await page.fill("#query", "");
      await page.locator(".ticket-card").first().click();
      await page.waitForSelector(".timeline");
      await page.click("#logoutBtn");
      await page.locator("#demoAccounts button").last().click();
      await page.waitForSelector("#chatInput");
      assert.equal(await page.innerText("#userName"), "李静");
      assert.equal(await page.locator(".timeline").count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      console.log(width, "OK");
    }
  } finally {
    await browser.close();
  }
})();
