import { expect, test, type Response } from "@playwright/test";

test("studio links work and the homepage requests no Unity or Three.js player", async ({ page }) => {
  const runtimes: string[] = [];
  const scripts: Promise<void>[] = [];
  const trackRuntime = (response: Response) => {
    if (/\.(wasm|unityweb)(\?|$)|\/unity\//i.test(response.url())) runtimes.push(response.url());
    if (response.request().resourceType() === "script") {
      scripts.push(response.text().then((text) => {
        if (text.includes("THREE.WebGLRenderer")) runtimes.push(response.url());
      }));
    }
  };
  page.on("response", trackRuntime);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Worlds worth stepping into." })).toBeVisible();
  await page.waitForLoadState("networkidle");
  page.off("response", trackRuntime);
  await Promise.all(scripts);
  expect(runtimes).toEqual([]);
  await page.getByRole("link", { name: "Enter the Tenth Experience" }).click();
  await expect(page.getByRole("heading", { name: "The Tenth Experience." })).toBeVisible();
  await expect(page.getByText(/visual teaser/)).toBeVisible();
  await page.getByRole("link", { name: "Back to studio" }).click();
  await page.getByRole("link", { name: "Try the real estate demo" }).click();
  await expect(page.getByRole("heading", { name: "Agent workspace" })).toBeVisible();
});

test("agent shares a clean-session tour; the developer records the sale; both roles persist and reset", async ({ page, context, browser }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/en/demo/agents/");
  await page.getByRole("button", { name: "Add lead" }).click();
  await page.getByLabel("Fictional lead name").fill("Alex Buyer");
  await page.getByRole("button", { name: "Create", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Alex Buyer" })).toBeVisible();
  await page.getByLabel("Next action").fill("Follow up Monday");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByLabel("Add a note").fill("Prefers outdoor space.");
  await page.getByRole("button", { name: "Add note", exact: true }).click();
  await page.getByRole("button", { name: "Add to shortlist" }).click();
  await page.getByRole("button", { name: "Copy tour link" }).click();
  await expect(page.getByText("Link copied. Share it with the buyer.")).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(copied).pathname).toBe("/en/properties/aster-house/");
  expect(new URL(copied).search).toBe("?unit=304");
  await page.getByRole("button", { name: "Log tour shared" }).click();
  await expect(page.getByText("Tour shared for Unit 304.")).toBeVisible();
  await expect(page.getByLabel("Lead stage")).toHaveValue("New");
  await page.getByLabel("Lead stage").selectOption("Tour shared");
  await page.reload();
  await page.getByRole("button", { name: /Alex Buyer/ }).click();
  await expect(page.getByLabel("Next action")).toHaveValue("Follow up Monday");
  await expect(page.getByText("Prefers outdoor space.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove from shortlist" })).toBeVisible();
  await page.getByLabel("Lead stage").selectOption("Offer made");

  await page.getByRole("link", { name: "Developers", exact: true }).click();
  await page.getByRole("button", { name: "Floor 2", exact: true }).click();
  await expect(page.getByRole("group", { name: "Floor 2 interactive plan" })).toBeVisible();
  await page.getByRole("button", { name: "Floor 3", exact: true }).click();
  await page.getByLabel("Availability").selectOption("Reserved");
  await expect(page.getByRole("heading", { name: "Unit 302" })).toBeVisible();
  await page.getByLabel("Availability").selectOption("All");
  const map = page.getByRole("group", { name: "Floor 3 interactive plan" });
  await map.getByRole("button", { name: /Select Unit 301/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Unit 301" })).toBeVisible();
  await map.getByRole("button", { name: /Select Unit 304/ }).click();
  const unitRow = page.getByRole("button", { name: /Unit 304.*Terrace One-Bed/ });
  await expect(unitRow).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Unit status").selectOption("Reserved");
  await page.getByRole("button", { name: "Save unit" }).click();
  await expect(unitRow).toContainText("Reserved");
  await page.getByLabel("Unit status").selectOption("Sold");
  const soldPrice = page.getByLabel("Final sale price (USD)");
  await soldPrice.fill("-5");
  await page.getByRole("button", { name: "Save unit" }).click();
  await expect(unitRow).toContainText("Reserved");
  await soldPrice.fill("682000");
  await page.getByRole("button", { name: "Save unit" }).click();
  await expect(page.getByRole("status")).toHaveText("Unit 304 updated.");
  await expect(map.getByRole("button", { name: "Select Unit 304 on map, Sold" })).toHaveAttribute("aria-pressed", "true");
  await expect(unitRow).toContainText("Sold");
  await expect(page.getByText("$682,000", { exact: false })).toBeVisible();
  await expect(page.getByRole("region", { name: "Unit 304" }).getByText("$695,000", { exact: false })).toBeVisible();

  const buyer = await browser.newContext();
  try {
    const buyerPage = await buyer.newPage();
    await buyerPage.goto(copied);
    await expect(buyerPage.getByRole("heading", { name: "Unit 304" })).toBeVisible();
    await expect(buyerPage.getByText("Alex Buyer")).toHaveCount(0);
    await expect(buyerPage.getByText("$682,000", { exact: false })).toHaveCount(0);
  } finally {
    await buyer.close();
  }

  await page.getByRole("link", { name: "Agents", exact: true }).click();
  await page.getByRole("button", { name: /Alex Buyer/ }).click();
  await expect(page.getByLabel("Lead stage")).toHaveValue("Offer made");
  await expect(page.getByRole("button", { name: "Unit 304 Sold" })).toBeVisible();
  await page.getByLabel("Lead stage").selectOption("Won");
  await expect(page.getByText("Moved to Won.")).toBeVisible();
  await page.getByRole("button", { name: "Reset demo", exact: true }).click();
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await expect(page.getByRole("button", { name: /Alex Buyer/ })).toHaveCount(0);
  await page.getByRole("link", { name: "Developers", exact: true }).click();
  await expect(page.getByRole("button", { name: "Select Unit 304 on map, Available" })).toBeVisible();
});

test("editing a filtered lead keeps it selected and blocked clipboard access still offers the link", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto("/en/demo/agents/");
  await page.getByRole("button", { name: "Tour shared 1", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Jordan Lee" })).toBeVisible();
  await page.getByLabel("Lead stage").selectOption("Offer made");
  await expect(page.getByRole("heading", { name: "Jordan Lee" })).toBeVisible();
  await page.getByLabel("Choose a unit").selectOption("303");
  await page.getByRole("button", { name: "Copy tour link" }).click();
  await expect(page.getByRole("status")).toContainText("Clipboard unavailable");
  await expect(page.getByLabel("Buyer tour link")).toHaveValue(/\/en\/properties\/aster-house\/\?unit=303$/);
});
