import { test, expect } from "@playwright/test";
import { SITE, blockAnalytics, execUrl } from "./apps.js";

const smokeTest = process.env.APP ? test.skip : test;

// Anonymous checks only. The pre-login UI and the public GAS entry point
// are separate checks so a working login screen cannot hide a dead backend.
const apps = [
  {
    name: "Gmail",
    path: "/gmail/",
    signInText: "Googleログインが必要です",
    privateViews: ["#list", "#compose", "#detail", "#thread"],
    gas: {
      prod: "AKfycbz9SmhnvCcAfgLjYpV_pLbDcMMzVVkpeJv_Camk88h9JeucgRKxfESTfrWbcJQ9Qydc",
      staging: "AKfycbyHWWeIjv6FjcQtxoHXPB1oYNxEv8o-Wu2Z4kuSQU1QU1ldsavN5_BfiI-aiTcmjRic1g",
    },
    denied: { ok: false },
  },
  {
    name: "Tasks",
    path: "/tasks/",
    signInText: "続けるには Google アカウントでサインインしてください。",
    privateViews: ["#app", "#detail", "#list-create"],
    gas: {
      prod: "AKfycbxoDVx-jHOuNLfZbZ01ebGKOMpzUHrJFH8OXte_l6HDPM5TJ00R-t96CObME33JHtzjXQ",
      staging: "AKfycbxexIDPAXPtny9KaXJyzqZUPgCJmZJSmRsz4il80SPaRwz7XnWRgScN2GPBuhnLiEaC-Q",
    },
    denied: { ok: false, error: "unauthorized" },
  },
];

// Never retain page/API payloads in traces if a privacy check regresses.
test.use({ trace: "off", screenshot: "off", video: "off" });

for (const app of apps) {
  for (const env of ["prod", "staging"]) {
    const path = env === "prod" ? app.path : `${app.path}staging/`;

    smokeTest(`${app.name} (${env}) opens the sign-in gate without sending a GAS request`, async ({ page }) => {
      await blockAnalytics(page);
      let gasRequests = 0;
      await page.route(/^https:\/\/script\.google\.com\/macros\//, (route) => {
        gasRequests++;
        return route.abort();
      });

      const response = await page.goto(path, { timeout: 30_000 });
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL(new URL(path, SITE).href);
      const gate = page.locator("#gate");
      await expect(gate.getByText(app.signInText, { exact: true })).toBeVisible();
      const googleButton = gate.locator("#google-button");
      // GIS can render a visible iframe or a visible HTML fallback button.
      await expect.poll(async () =>
        (await googleButton.locator("iframe").isVisible()) ||
        (await googleButton.getByRole("button", { name: /Google/i }).isVisible()),
        { message: "Google sign-in must render a visible control" },
      ).toBe(true);
      for (const selector of app.privateViews) {
        const view = page.locator(selector);
        await expect(view).toHaveCount(1);
        // Use a boolean so failure output never includes the view's contents.
        expect(await view.isVisible(), `${selector} must stay hidden before sign-in`).toBe(false);
      }
      expect(gasRequests).toBe(0);
    });

    smokeTest(`${app.name} (${env}) GAS rejects an anonymous read`, async ({ request }) => {
      const response = await request.get(execUrl(app.gas[env]), { timeout: 20_000 });
      expect(response.status()).toBe(200);
      // Do not include the response body in failure output.
      expect(/^application\/json\b/i.test(response.headers()["content-type"] || "")).toBe(true);
      let body;
      try {
        body = await response.json();
      } catch {
        throw new Error("GAS did not return valid JSON");
      }
      expect(
        body !== null &&
          typeof body === "object" &&
          Object.keys(body).length === Object.keys(app.denied).length &&
          Object.entries(app.denied).every(([key, value]) => body[key] === value),
        "GAS must return only its documented authorization denial",
      ).toBe(true);
    });
  }
}
