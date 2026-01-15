import type { Page, Frame } from "playwright";

export default async function Func3_1_5(
  page: Page,
  frame: Frame,
  targetSem: string,
) {
  try {
    await frame?.waitForSelector("#yms");
    await frame.selectOption("#yms", { label: targetSem });
    await frame.getByRole("button", { name: "確定送出" }).click();
    await frame.waitForLoadState("networkidle");
    return {
      success: true,
      error: null,
    };
  } catch (e) {
    return {
      success: false,
      error: e,
    };
  }
}
