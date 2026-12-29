import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { rmSync } from "node:fs";
const live = process.argv[2];
const url = live || "http://127.0.0.1:4173/";
const access = randomUUID();
const file = "qa-" + access + ".db";
const server = live
  ? null
  : spawn(process.execPath, ["server.mjs"], {
      env: { ...process.env, OWNER_KEY: access, DATABASE: file },
    });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  p.setDefaultTimeout(9000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (s) => p.locator(s).first().click();
  const action = (a) => click('[data-action="' + a + '"]:visible');
  const fill = (k, v) =>
    p
      .locator('[name="' + k + '"]')
      .first()
      .fill(v);
  assert.equal((await p.goto(url)).status(), 200);
  await p.waitForSelector("h1");
  await p.evaluate(() =>
    Promise.all([document.fonts.ready, document.images[0].decode()]),
  );
  for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    await p.setViewportSize({ width, height: 900 });
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.images[0].naturalWidth > 0,
      ),
    );
    if ([390, 1440].includes(width))
      await p.screenshot({ path: "test-results/" + width + ".png" });
  }
  await p.setViewportSize({ width: 390, height: 840 });
  await action("menu");
  await p.waitForSelector(".sideSheet[open]");
  assert.equal(
    await p.locator("header .menu").getAttribute("aria-expanded"),
    "true",
  );
  await p.keyboard.press("Escape");
  await p.waitForSelector(".sideSheet", { state: "hidden" });
  assert.equal(
    await p.locator("header .menu").getAttribute("aria-expanded"),
    "false",
  );
  assert.equal(
    await p.locator(".repeatLine").evaluate((el) => el.getAnimations().length),
    0,
  );
  await action("menu");
  await click(".sideSheet [data-action=quote]");
  await click(".dateChoice");
  await click("[data-cal=jump]");
  assert.equal(await p.locator(".yearView button").count(), 12);
  assert(
    await p
      .locator(".calendar")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  );
  await click("[data-cal=week]");
  assert.equal(
    await p.inputValue("[name=Date]"),
    new Date(Date.now() + 19800000 + 7 * 86400000).toISOString().slice(0, 10),
  );
  await p.keyboard.press("Escape");
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.waitForFunction(() =>
    document
      .querySelector(".repeatLine")
      .getAnimations()
      .some((a) => a.currentTime > 150),
  );
  await click(".strip button");
  assert(await p.locator(".strip.paused").count());
  await click(".strip button");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 1440, height: 900 });
  await action("next");
  await p.locator("#slide").press("ArrowLeft");
  await p.locator("#slide").press("End");
  assert.equal(await p.locator("#finder").getAttribute("data-tone"), "4");
  await action("next");
  assert.equal(await p.locator("#finder").getAttribute("data-tone"), "0");
  if (!live)
    await p.locator("#finder").screenshot({ path: "test-results/finder.png" });

  for (const route of [
    "bulk",
    "partner",
    "faq",
    "contact",
    "about",
    "calc",
    "cups",
  ]) {
    await p.goto(url + "#" + route);
    await p.reload();
    await p.waitForSelector("h2");
    if (route === "calc") {
      for (const [i, v] of ["2", "7", "10", "100", "25"].entries())
        await p.locator("#math input").nth(i).fill(v);
      assert.equal(await p.innerText("#result"), "₹12500.00");
    }
  }
  await p.setViewportSize({ width: 390, height: 844 });
  const track = p.locator("#items");
  await p.click('.slideBar button[aria-label="Next cups"]');
  await p.waitForFunction(
    () => document.querySelector("#items").scrollLeft > 100,
  );
  await track.press("Home");
  await p.waitForFunction(
    () => document.querySelector("#items").scrollLeft < 1,
  );
  await click(".slideBar button[aria-pressed]");
  assert(await p.isVisible(".compare"));
  await click(".slideBar button[aria-pressed]");
  assert(!(await p.isVisible(".compare")));
  await p.setViewportSize({ width: 1440, height: 900 });
  await fill("Search", "zzz");
  assert.equal(await p.locator(".item").count(), 0);
  await fill("Search", "Vanilla");
  await click(".item .btn");
  await action("plus");
  await click("#add button:not([data-action]):not(.pick)");
  await action("checkout");
  async function review() {
    assert(
      await p
        .locator("dialog[open]")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    await click("#lead > button:visible");
    await click("#lead > button:last-child");
    assert(await p.isVisible("#lead"));
    for (const [n, v] of Object.entries({
      City: "Test City",
      PIN: "201014",
      Name: "Demo User",
      Phone: "9000000000",
    }))
      await fill(n, v);
    if (!live) await p.check("[name=consent]");
    for (const invalid of ["1234567890", "999999999", "98abcd"]) {
      await fill("Phone", invalid);
      await click("#lead > button:last-child");
      assert(await p.isVisible("#lead"));
      assert(
        await p.locator("[name=Phone]").evaluate((el) => !el.validity.valid),
      );
    }
    await fill("Phone", "9000000000");
    await fill("PIN", "000000");
    await click("#lead > button:last-child");
    assert(await p.isVisible("#lead"));
    await fill("PIN", "201014");
    await fill("Name", "<b>Fake</b>");
    await click("#lead > button:last-child");
    assert(await p.isVisible("#lead"));
    await fill("Name", "Demo User");
    await click("#lead > button:last-child");
    await p.waitForSelector("[data-action=draft]");
    await click(".editRequest");
    assert.equal(await p.inputValue("[name=Phone]"), "9000000000");
    await click("#lead > button:last-child");
    if (!live) {
      await action("save");
      await p.waitForSelector('article h3:text("Saved locally")');
    }
    await action("draft");
    assert((await p.getAttribute("dialog a", "href")).includes("Test%20City"));
    await p.keyboard.press("Escape");
  }
  await review();
  await p.setViewportSize({ width: 360, height: 780 });
  await action("sample");
  await click("#lead .stepper button:last-child");
  assert.equal(await p.locator(".tally").textContent(), "2 cups selected");
  await click("#lead > button:visible");
  await p.fill("[name=City]", "Test City");
  await click(".previousStep");
  assert.equal(await p.locator(".tally").textContent(), "2 cups selected");
  await review();
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto(url + "#bulk");
  await action("quote");
  await click(".dateChoice");
  await p.waitForSelector(".calendar[open]");
  assert(await p.locator("[data-cal=previous]").isDisabled());
  await click("[data-cal=jump]");
  await click('[aria-label="Next year"]');
  await click(".yearView button:last-child");
  await click("[data-cal=previous]");
  await click("[data-cal=next]");
  await p.locator(".dates [tabindex='0']").press("ArrowRight");
  await p.locator(".dates [tabindex='0']").press("Enter");
  assert(await p.inputValue("[name=Date]"));
  await click(".dateChoice");
  await p.keyboard.press("Escape");
  assert(await p.isVisible("#lead"));
  await fill("Date", "2031-05-10");
  await review();
  if (!live) {
    assert.equal((await fetch(url + "api/admin")).status, 401);
    const testLead = {
      id: randomUUID(),
      Name: "Demo User",
      City: "Test City",
      PIN: "201014",
      Phone: "9000000000",
      consent: "on",
      items: [{ id: 1, qty: 1 }],
      message: "Demo",
    };
    for (const changes of [
      { Phone: "90000000000" },
      { Phone: "900000000" },
      { Phone: "90000000ab" },
      { Phone: "1234567890" },
      { Phone: 9000000000 },
      { PIN: "000000" },
      { Name: "<b>Demo</b>" },
      { items: [{ id: 1, qty: 0 }] },
      { Date: "2020-01-01" },
      { consent: false },
    ]) {
      const res = await fetch(url + "api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...testLead, ...changes }),
      });
      assert.equal(res.status, 422);
    }
    await p.goto(url + "owner.html");
    await fill("Access key", access);
    await click("#login button");
    await p.waitForSelector("[data-edit]");
    assert.equal(await p.locator("[data-edit]").count(), 8);
    await fill("price", "11");
    await fill("stock", "8");
    await click("[data-edit] .dateChoice");
    await click("[data-cal=today]");
    await click("[data-edit] > button:last-child");
    await p.waitForSelector('output:text("Saved")');
    await action("tab/Website");
    await fill("announcement", "Demo content update");
    await click("#site button");
    await p.waitForSelector("#site button");
    await p.waitForFunction(
      () =>
        document
          .querySelector("aside")
          .textContent.includes("Demo content update") ||
        document.querySelector("[name=announcement]").defaultValue ===
          "Demo content update",
    );
    await action("tab/Enquiries");
    await p.locator("[data-edit] .pick").first().click();
    await p.getByRole("option", { name: "Ordered", exact: true }).click();
    const savedStatus = p.waitForResponse(
      (r) => r.url().endsWith("api/admin") && r.request().method() === "POST",
    );
    await click("[data-edit]:has(select) > button:last-child");
    const result = await savedStatus;
    assert.equal(result.request().postDataJSON().status, "Ordered");
    assert.equal(result.status(), 200);
    await p.waitForSelector("[data-edit]:has(option[selected])");
    await p.reload();
    await p.waitForSelector("h1", { state: "detached" });
    const data = await (
      await fetch(url + "api/admin", {
        headers: { Authorization: "Bearer " + access },
      })
    ).json();
    assert.equal(data.find((x) => x.id === 0).stock, "8");
    assert(data.some((x) => x.status === "Ordered"));
  }
  for (const slug of [
    "index",
    "cups",
    "bulk",
    "partner",
    "contact",
    "calc",
    "about",
    "faq",
    "saved",
    "cup-0",
    "cup-1",
    "cup-2",
    "cup-3",
    "cup-4",
  ]) {
    assert.equal((await p.goto(url + slug + ".html")).status(), 200);
    await p.waitForSelector("main h1,main h2");
    for (const width of [320, 390, 768, 1440]) {
      await p.setViewportSize({ width, height: 840 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        slug + " overflow " + width,
      );
    }
    if (slug === "cups") {
      await p.fill(".rail input", "Vanilla");
      await click(".rail button");
      await p.waitForURL("**/cups.html?q=Vanilla");
      await p.waitForSelector("#items .item");
      assert.equal(await p.locator("#items .item").count(), 1);
      await p.fill("#search", "");
      await action("saveCup/0");
      await p.waitForSelector('button:text(\"Saved\")');
    }
    if (slug === "cup-3") {
      assert.equal(
        await p
          .locator("#add select")
          .first()
          .evaluate((el) => el.selectedIndex),
        3,
      );
      await click("#add button:not([data-action]):not(.pick)");
      await action("increase/0");
      await p.keyboard.press("Escape");
      await p.reload();
      await action("basket");
      assert((await p.locator(".line").count()) > 0);
      await p.keyboard.press("Escape");
    }
    if (slug === "saved") assert((await p.locator(".item").count()) > 0);
  }
  if (!live)
    for (let i = 0; i < 121; i++)
      if ((await fetch(url + "api/products")).status === 429) {
        console.log("429 confirmed");
        break;
      }
  assert.deepEqual(errors, []);
  console.log("PASS", url);
} finally {
  await browser.close();
  if (server) {
    server.kill();
    await new Promise((resolve) => server.once("exit", resolve));
    rmSync(file, { force: true });
  }
}
