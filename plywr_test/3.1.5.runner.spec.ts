import { test, expect } from "@playwright/test";
import type { Page, Frame } from "@playwright/test";
import { id, passwd } from "./creds";

// 3.1.5
const targetSem = "114學年度第1學期";
const item = {
  number: "3.1.5",
  runner: async (page: Page, frame: Frame) => {
    await frame?.waitForSelector("#yms");
    await frame.selectOption("#yms", { label: targetSem });
    await frame.getByRole("button", { name: "確定送出" }).click();
    await frame.waitForLoadState("networkidle");
    // start: locator('#Main').contentFrame().getByRole('cell').first()
    // end: locator('#Main').contentFrame().locator('tr:nth-child(16) > td:nth-child(10)')
    //locator('#Main').contentFrame().getByText('【')
    // locator('#Main').contentFrame().getByRole('button', { name: '回上一頁' })
    const currentSchedule = page
      .locator("#Main")
      .contentFrame()
      .getByText(/學生：.*：【.* /);
    const scheduleFrame = page.locator("#Main").contentFrame();

    // Create flat array of all cell coordinates
    const cellCoordinates = [2, 3, 4, 5, 6, 8, 10].flatMap((col) =>
      [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((row) => ({
        col,
        row,
      })),
    );

    // Fetch all cells in parallel
    const scheduleData = await Promise.all(
      cellCoordinates.map(async ({ col, row }) => {
        const cell = scheduleFrame.locator(
          `tr:nth-child(${row}) > td:nth-child(${col})`,
        );
        const text = (await cell.textContent()) || "";
        return { col, row, text };
      }),
    );

    console.log(scheduleData);
    console.log("hi");
  },
};

async function loginToAccount(page: Page) {
  await page.goto("https://siw.tpcu.edu.tw/tsint/index.html");
  await page.waitForLoadState("networkidle");
  // Option 1: Get frame by name
  const frame = page.frame({ name: "Main" }); // Replace with actual frame name
  if (frame) {
    await frame.locator('input[name="uid"]').fill(id);

    // Fill password
    await frame.locator('input[name="pwd"]').fill(passwd);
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
        .getByText(new RegExp(`.*\\(${id}\\)`))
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

test("viewTargetItem", async ({ page }) => {
  await loginToAccount(page);
  //locator('#Lmenu').contentFrame().getByText('我的課表')
  const getLMenu = page.frame({ name: "Lmenu" });
  const frame = page.frame({ name: "Main" });
  if (getLMenu) {
    const clickOnButton = getLMenu.getByText(new RegExp(`${item.number}.*`));
    if (await clickOnButton.isVisible()) await clickOnButton.click();
    else {
      //locator('#Lmenu').contentFrame().getByText('4.登錄')
      getLMenu
        .getByText(new RegExp(`^${item.number.split(".")[0]}\\.[^\\.]+$`)) // gemini 3 pro
        .click();
      //locator('#Lmenu').contentFrame().getByText('教務資訊查詢')
      await page.waitForTimeout(500);
      if (await clickOnButton.isVisible()) await clickOnButton.click();
      else {
        getLMenu
          .getByText(
            new RegExp(
              `^${item.number.split(".")[0]}\\.${item.number.split(".")[1]}\\.[^\\.]+$`, // thx gemini 3 pro for the free regex!
            ),
          )
          .click();
        await clickOnButton.click();
      }
    }
    await page.waitForLoadState("networkidle");
    await item.runner(page, frame!);
    await page.waitForTimeout(1000);
  }
});
