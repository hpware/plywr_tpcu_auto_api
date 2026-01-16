import type { Page, Frame } from "playwright";

interface Course {
  courseCode: string;
  courseName: string;
  instructor: string;
  time: string[];
  location: string;
}

export default async function Func3_1_5_WithSchedule(
  page: Page,
  frame: Frame,
  targetSem: string,
): Promise<{
  success: boolean;
  error: any;
  courses?: Course[];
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
    const courses = await extractCourses(frame);

    return {
      success: true,
      error: null,
      courses: courses,
    };
  } catch (e) {
    return {
      success: false,
      error: e,
      courses: [],
    };
  }
}

async function extractCourses(frame: Frame): Promise<Course[]> {
  try {
    const courses: Course[] = [];
    // Use the specific locator pattern you provided: getByRole('cell')
    const cells = frame.getByRole("cell");
    const cellCount = await cells.count();

    console.log(`Found ${cellCount} cells to examine`);

    for (let i = 0; i < cellCount; i++) {
      try {
        const cell = cells.nth(i);
        const cellText = await cell.textContent();

        if (!cellText || cellText.trim().length === 0) continue;

        // Check if this cell contains course information
        // Pattern: "課程名稱 教師姓名 教室"
        const coursePattern = /^(.+?)\s+([^\s]+)\s+(.+?)$/;
        const match = cellText.trim().match(coursePattern);

        if (match && /[\u4e00-\u9fff]/.test(cellText)) {
          // Contains Chinese characters
          const [, courseNameRaw, instructorRaw, locationRaw] = match;

          if (!courseNameRaw || !instructorRaw || !locationRaw) continue;

          // Clean up course name (remove brackets and restrictions)
          let cleanCourseName = courseNameRaw.replace(/【[^】]*】/g, "").trim();

          // Extract course code if present (usually in parentheses or at start)
          let courseCode = "";
          const codeMatch = cleanCourseName.match(
            /^([A-Z0-9]+)\s*[-:]?\s*(.+)$/,
          );
          if (codeMatch && codeMatch[1] && codeMatch[2]) {
            courseCode = codeMatch[1];
            cleanCourseName = codeMatch[2];
          }

          // Extract time information from nearby cells if available
          let time: string[] = [];
          try {
            // Look for adjacent cells that might contain time information
            const nextCell = cells.nth(i + 1);
            const nextCellText = await nextCell.textContent();
            if (nextCellText && /[一二三四五六日]/.test(nextCellText)) {
              time.push(nextCellText.trim());
            }
          } catch (e) {}

          const course: Course = {
            courseCode: courseCode || "N/A",
            courseName: cleanCourseName || courseNameRaw,
            instructor: instructorRaw.trim(),
            time: time,
            location: locationRaw.trim(),
          };

          courses.push(course);
          console.log(
            `Found course: ${course.courseName} (${course.instructor}) at ${course.location}`,
          );
        }
      } catch (cellError) {
        // Continue to next cell if there's an error
        continue;
      }
    }
    return courses;
  } catch (error) {
    console.error("Error extracting courses:", error);
    return [];
  }
}
