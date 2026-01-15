import { test, expect } from "@playwright/test";
import type { Page, Frame } from "@playwright/test";
import { id, passwd } from "./creds";

// 3.1.5
/**
 const targetSem = "114學年度第1學期";
 const item = {
  number: "3.1.5",
  runner: async (page: Page, frame: Frame) => {
    await frame?.waitForSelector("#yms");
    await frame.selectOption("#yms", { label: targetSem });
    await frame.getByRole("button", { name: "確定送出" }).click();
    await frame.waitForLoadState("networkidle");
  },
};
 */

//5.2.4
const startDate = "115/01/07";
const endDate = "115/01/08";
const action: "search" | "create" = "create";
const item = {
  number: "5.2.4",
  runner: async (page: Page, frame: Frame) => {
    //locator('#Main').contentFrame().getByRole('button', { name: '進入請假作業' })
    await frame.getByRole("button", { name: "進入請假作業" }).click();
    //locator('#Main').contentFrame().getByRole('textbox', { name: '日期-起' })
    const startTime = frame.getByRole("textbox", { name: "日期-起" });
    await startTime.evaluate((el: HTMLInputElement) =>
      //@ts-ignore
      el.removeAttribute("readonly"),
    ); // remove readonly from input
    await startTime.fill(startDate);
    //locator('#Main').contentFrame().getByRole('textbox', { name: '日期-迄' })
    const endTime = frame.getByRole("textbox", { name: "日期-迄" });
    await endTime.evaluate((el: HTMLInputElement) =>
      //@ts-ignore
      el.removeAttribute("readonly"),
    ); // remove readonly from input
    await endTime.fill(endDate);
    if (action === "create") {
      // create
      // locator('#Main').contentFrame().getByRole('button', { name: '新 增' })
      await frame.getByRole("button", { name: "新 增" }).click();
      //locator('#Main').contentFrame().locator('#leave_kind21') // 事假
      // locator('#Main').contentFrame().locator('#leave_kind22') // 病假
      //locator('#Main').contentFrame().locator('#leave_kind23') // 公假
      //locator('#Main').contentFrame().locator('#leave_kind22') // 喪假
      // locator('#Main').contentFrame().locator('#leave_kind25') // 婚假
      //locator('#Main').contentFrame().locator('#leave_kind26') // 產假
      // locator('#Main').contentFrame().locator('#leave_kind31') // 原住民假
      // select kind 23, and the only one to make you select your reasons...
      await frame.locator("#leave_kind23").click();
      //locator('#Main').contentFrame().locator('#reson_1') // reson 到底是三小 （兵役）
      //locator('#Main').contentFrame().locator('#reson_2') // 法院傳訴
      //locator('#Main').contentFrame().locator('#reson_3') // 國家考試
      //locator('#Main').contentFrame().locator('#reson_4') // 系科公假
      // select reason 4
      await frame.locator("#reson_4").click();
      //endDate.split("/")[2] - startDate.split("/")[2]
      const getTotalDays =
        Number(endDate.split("/")[2]) - Number(startDate.split("/")[2]);
    } else if (action === "search") {
      // search
      // locator('#Main').contentFrame().getByRole('button', { name: '查 詢' })
      await frame.getByRole("button", { name: "查 詢" }).click();
    }
    await page.waitForLoadState("networkidle");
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
