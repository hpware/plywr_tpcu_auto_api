import { test, expect } from "@playwright/test";
import type { Page, Frame } from "@playwright/test";

test("get_frame_name", async ({ page }) => {
  await page.goto("https://siw.tpcu.edu.tw/tsint/index.html");

  // List all frames to find the right one
  const frames = page.frames();
  for (const frame of frames) {
    console.log("Frame name:", frame.name());
    console.log("Frame URL:", frame.url());
  }

  // Wait a bit to see the output
  await page.waitForTimeout(2000);
});
