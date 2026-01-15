import type { Page, Frame } from "playwright";

export default async function Func5_2_4(
  page: Page,
  frame: Frame,
  startDate: string,
  endDate: string,
  action: "create" | "search",
) {
  //locator('#Main').contentFrame().getByRole('button', { name: '進入請假作業' })
  await frame.getByRole("button", { name: "進入請假作業" }).click();
  //locator('#Main').contentFrame().getByRole('textbox', { name: '日期-起' })
  const startTime = frame.getByRole("textbox", { name: "日期-起" });
  await startTime.evaluate((el: HTMLInputElement) =>
    // @ts-ignore
    el.removeAttribute("readonly"),
  ); // remove readonly from input
  await startTime.fill(startDate);
  //locator('#Main').contentFrame().getByRole('textbox', { name: '日期-迄' })
  const endTime = frame.getByRole("textbox", { name: "日期-迄" });
  await endTime.evaluate((el: HTMLInputElement) =>
    // @ts-ignore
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
}
