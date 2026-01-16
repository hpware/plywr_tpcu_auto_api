import type { Page, Frame } from "playwright";

interface Course {
  name: string | undefined;
  location: string | undefined;
  class: string | undefined;
  teacher: string | undefined;
  time: "一" | "二" | "三" | "四" | "五" | "六" | "日";
  period: number;
}

export default async function Func3_1_5_WithSchedule(
  page: Page,
  frame: Frame,
  targetSem: string,
): Promise<{
  success: boolean;
  error: any;
  courses?: Course[];
  data?: string;
}> {
  try {
    // First do the original 3-1-5 functionality
    await frame?.waitForSelector("#yms");
    await frame.selectOption("#yms", { label: targetSem });
    await frame.getByRole("button", { name: "確定送出" }).click();
    await frame.waitForLoadState("networkidle");

    // Wait for schedule to load
    await frame.waitForTimeout(2000);

    // Scrape the schedule table
    const currentSchedule = page
      .locator("#Main")
      .contentFrame()
      .getByText(/學生：.*：【.* /);

    const scheduleFrame = page.locator("#Main").contentFrame();

    const columns = [2, 3, 4, 5, 6, 8, 10];
    const dayOfTheWeek = ["一", "二", "三", "四", "五", "六", "日"];
    const rows = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

    // Flat array with complete metadata
    const scheduleData: Course[] = await Promise.all(
      columns.flatMap((col, dayIndex) =>
        rows.map(async (row, periodIndex) => {
          const cell = scheduleFrame.locator(
            `tr:nth-child(${row}) > td:nth-child(${col})`,
          );
          const text =
            (await cell.innerHTML())
              .replace(/<a.*>.*<\/a>/g, "")
              .replaceAll("&nbsp;", " ") || "";
          const splitt = text.split("<br>");
          return {
            time: dayOfTheWeek[dayIndex] as
              | "一"
              | "二"
              | "三"
              | "四"
              | "五"
              | "六"
              | "日",
            period: periodIndex + 1,
            name: splitt[0],
            location: splitt[2],
            class: splitt[4],
            teacher: splitt[1],
          };
        }),
      ),
    );

    return {
      success: true,
      error: null,
      courses: scheduleData,
    };
  } catch (e) {
    return {
      success: false,
      error: e,
      courses: [],
    };
  }
}
