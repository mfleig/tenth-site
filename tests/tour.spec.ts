import { expect, test, type Response } from "@playwright/test";

test("deep links select the requested room and load the 3D scene on demand", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const sceneRequests: Promise<boolean>[] = [];
  const trackScene = (response: Response) => {
    if (response.request().resourceType() === "script") {
      sceneRequests.push(response.text().then((text) => text.includes("THREE.WebGLRenderer")));
    }
  };
  page.on("response", trackScene);
  await page.goto("/en/properties/aster-house?unit=304&room=living");
  await expect(page.getByRole("link", { name: "Living room" })).toHaveAttribute("aria-current", "location");
  await expect(page.getByRole("img", { name: /Living room highlighted/ })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(await Promise.all(sceneRequests)).not.toContain(true);
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Explore in 3D" }).click();
  await expect(page.locator("canvas")).toBeVisible();
  await expect.poll(async () => (await Promise.all(sceneRequests)).includes(true)).toBe(true);
  await page.getByRole("link", { name: "Balcony" }).click();
  await expect(page).toHaveURL(/unit=304&room=balcony$/);
  await expect(page.getByRole("img", { name: /Balcony highlighted/ })).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  page.off("response", trackScene);
  await Promise.all(sceneRequests);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Balcony" })).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("invalid IDs fall back; units without a model still have a floor plan", async ({ page }) => {
  await page.goto("/en/properties/aster-house/?unit=304&room=unknown");
  await expect(page.getByRole("link", { name: "Unit overview" })).toHaveAttribute("aria-current", "location");
  await page.goto("/en/properties/aster-house/?unit=000&room=living");
  await expect(page.getByRole("heading", { name: "All residences" })).toBeVisible();
  await page.getByRole("link", { name: /Unit 201/ }).click();
  await expect(page.getByRole("heading", { name: "Unit 201" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Illustrative floor plan/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Explore in 3D" })).toHaveCount(0);
});

test("mobile keyboard and reduced motion work with WebGL unavailable", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type.startsWith("webgl") || type === "experimental-webgl") return null;
      return Reflect.apply(original, this, [type, ...args]);
    } as typeof original;
  });

  await page.goto("/en/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  expect(await page.locator(".portal-core").evaluate((element) => getComputedStyle(element).animationIterationCount)).toBe("1");
  for (const route of ["/", "/en/", "/es/", "/en/demo/agents/", "/es/demo/developers/", "/en/properties/aster-house/?unit=304"]) {
    await page.goto(route);
    if (route === "/") await page.waitForURL(/\/(?:en|es)\/$/);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  }
  await expect(page.getByRole("heading", { name: "Unit 304" })).toBeVisible();
  await page.getByRole("button", { name: "Explore in 3D" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("3D isn’t available on this device. Use the floor plan below.")).toBeVisible();
  await expect(page.getByRole("img", { name: /Illustrative floor plan/ })).toBeVisible();
  await page.getByRole("link", { name: "Primary bedroom" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("img", { name: /Primary bedroom highlighted/ })).toBeVisible();
});

test("switching language keeps the unit and room", async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  await page.goto("/en/properties/aster-house/?unit=304&room=living");
  await page.getByRole("link", { name: "ES", exact: true }).click();
  await expect(page).toHaveURL(/\/es\/properties\/aster-house\/\?unit=304&room=living$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { name: "Unidad 304" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sala" })).toHaveAttribute("aria-current", "location");
  await page.getByRole("link", { name: "Estudio TENTH" }).click();
  await expect(page.getByRole("heading", { name: "Mundos que invitan a entrar." })).toBeVisible();
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "Worlds worth stepping into." })).toBeVisible();
  expect(consoleErrors.join("\n")).not.toContain("Encountered a script tag");
});
