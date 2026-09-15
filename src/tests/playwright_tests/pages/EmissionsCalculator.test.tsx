// Copyright 2023 Google LLC
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import { Page, expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function mockCurrentTime(page: Page, datetime: number) {
  await page.addInitScript(`{
    // Extend Date constructor to default to the mocked datetime.
    Date = class extends Date {
      constructor(...args) {
        if (args.length === 0) {
          super(${datetime});
        } else {
          super(...args);
        }
      }
    }
  }`);
}

test("should not have any automatically detectable WCAG A or AA violations", async ({ page }) => {
  await page.goto("/lookup/flight");

  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});

test("should not have any automatically detectable WCAG A or AA violations for scope3", async ({
  page,
}) => {
  await page.goto("/lookup/scope3-flight");

  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});

test("render default", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2032").valueOf());
  await page.goto("/lookup/flight");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render single flight", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/flight?itinerary=ZRH-BOS-LX-54-20250827");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render route", async ({ page }) => {
  await page.goto("/lookup/route?itinerary=ZRH-BOS");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render route invalid fields", async ({ page }) => {
  await page.goto("/lookup/route?itinerary=ZR-BO");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render single flight with model version", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/flight?itinerary=ZRH-BOS-LX-54-20250827&v=1.2.3");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render flight invalid fields", async ({ page }) => {
  await page.goto("/lookup/flight?itinerary=ZR-BO-L-12BA-20200827");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("transition to invalid state", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/flight?itinerary=ZRH-BOS-LX-54-20250827");
  await page.getByLabel("Origin", { exact: true }).fill("INVALID ORIGIN");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("transition to valid state", async ({ page }) => {
  // Incorrect origin value.
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/flight?itinerary=Z-BOS-LX-54-20250827");
  await page.getByLabel("Origin", { exact: true }).fill("NEW");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("show past dates tooltip", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/flight?itinerary=ZRH-BOS-LX-54-20250827");
  await page.getByLabel("Click to show tooltip.").first().click();
  await expect(page.getByText("Emissions data is only available for future flights")).toBeVisible();
});

test("show 1 plus year future dates tooltip", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/flight?itinerary=ZRH-BOS-LX-54-20500827");
  await page.getByLabel("Click to show tooltip.").first().click();
  await expect(page.getByText("Emissions data is only available for future flights")).toBeVisible();
  await expect(
    page.getByText("Departure date cannot be more than a year in the future")
  ).toBeVisible();
});

test("render multiple flights", async ({ page }) => {
  await page.goto("/lookup/flight?itinerary=ZRH-NYC-LH-123-20300827,NYC-MUC-BA-456-20300827");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render scope3 default", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/scope3-flight");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render scope3 single flight", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("easa"), "Scope 3 is not supported for EASA");
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/scope3-flight?itinerary=ZRH-BOS-LX-54-20240827");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render scope3 single flight with model version", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("easa"), "Scope 3 is not supported for EASA");
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/scope3-flight?itinerary=ZRH-BOS-LX-54-20240827&v=1.2.3");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render scope3 typical flight", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("easa"), "Scope 3 is not supported for EASA");
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/scope3-flight?itinerary=ZRH-BOS---20240827");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render scope3 multiple flights", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("easa"), "Scope 3 is not supported for EASA");
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto(
    "/lookup/scope3-flight?itinerary=ZRH-NYC-LH-123-20240827,NYC-MUC-BA-456-20240827"
  );
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("render scope3 flight invalid fields", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/scope3-flight?itinerary=ZR-BO-L-12BA-20250827");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("transition to invalid state for scope3", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("easa"), "Scope 3 is not supported for EASA");
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/scope3-flight?itinerary=ZRH-BOS-LX-54-20240827");
  await page.getByLabel("Origin", { exact: true }).fill("INVALID ORIGIN");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("transition to valid state for scope3", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.includes("easa"), "Scope 3 is not supported for EASA");
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/scope3-flight?itinerary=Z-BOS-LX-54-20240827");
  await page.getByLabel("Origin", { exact: true }).fill("NEW");
  await expect(page).toHaveScreenshot({ fullPage: true });
});

test("show future dates error for scope 3", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/scope3-flight?itinerary=ZRH-BOS-LX-54-20250827");
  await expect(page.getByText("Departure date should be in the past")).toBeVisible();
});

test("show before 2019 error for scope 3", async ({ page }) => {
  await mockCurrentTime(page, new Date("April 2 2025").valueOf());
  await page.goto("/lookup/scope3-flight?itinerary=ZRH-BOS-LX-54-20180827");
  await expect(page.getByText("Departure date cannot be before 2019")).toBeVisible();
});
