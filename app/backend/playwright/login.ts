import type { Page } from "playwright";
export default async function loginToAccount(
  page: Page,
  accountUsername: string,
  accountPassword: string,
) {
  await page.goto("https://siw.tpcu.edu.tw/tsint/index.html");
  await page.waitForLoadState("networkidle");
  // Option 1: Get frame by name
  const frame = page.frame({ name: "Main" }); // Replace with actual frame name
  if (frame) {
    await frame.locator('input[name="uid"]').fill(accountUsername);

    // Fill password
    await frame.locator('input[name="pwd"]').fill(accountPassword);
    const captchaText = await frame
      .locator("text=/\\d+\\+\\d+=/")
      .textContent();
    if (captchaText) {
      const match = captchaText.match(/(\d+)\+(\d+)=/);
      if (match) {
        // @ts-ignore
        const result = parseInt(match[1]) + parseInt(match[2]);
        await frame.locator('input[name="ls_chkrand"]').fill(String(result));
        //locator('#Main').contentFrame().locator('#')
      } else {
        throw new Error("Failed!");
      }
    }
    await frame.locator('input[name="chk"]').click();
    //locator('#Main').contentFrame().locator('#chk')
    await page.waitForLoadState("networkidle");

    const getBanner = page.frame({ name: "banner" });
    if (getBanner) {
      const checkText = await getBanner
        .getByText(new RegExp(`.*\\(${accountUsername}\\)`))
        .textContent();
      if (checkText) {
        console.log("Login success!");
      } else {
        console.log("Login failed!");
      }
    } else {
      console.log("Login failed!");
    }
  }
}
