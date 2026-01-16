import type { Page, Frame } from "playwright";

interface Course {
  courseCode: string;
  courseName: string;
  credits: number;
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
    console.log("Extracting courses using specific table position locators...");

    // Use the specific locator pattern you provided: tr:nth-child(row) > td:nth-child(col)
    // Let's scan through the table systematically
    
    // Try to find the main schedule table structure
    // Start from row 1 and scan through multiple rows and columns
    for (let row = 1; row <= 20; row++) { // Reasonable limit for rows
      for (let col = 1; col <= 8; col++) { // Common number of columns in schedule tables
        try {
          // Use your exact pattern: tr:nth-child(4) > td:nth-child(2)
          const cellLocator = frame.locator(`tr:nth-child(${row}) > td:nth-child(${col})`);
          
          if (await cellLocator.count() === 0) continue;
          
          const cellText = await cellLocator.textContent();
          
          if (!cellText || cellText.trim().length === 0) continue;
          
          // Check if this cell contains course information
          // Pattern: "課程名稱 教師姓名 教室" or variations
          const coursePattern = /^(.+?)\s+([^\s]+)\s+(.+?)$/;
          const match = cellText.trim().match(coursePattern);
          
          if (match && /[\u4e00-\u9fff]/.test(cellText)) { // Contains Chinese characters
            const [, courseNameRaw, instructorRaw, locationRaw] = match;
            
            if (!courseNameRaw || !instructorRaw || !locationRaw) continue;
            
            // Clean up course name (remove brackets and restrictions)
            let cleanCourseName = courseNameRaw.replace(/【[^】]*】/g, '').trim();
            
            // Extract course code if present
            let courseCode = '';
            const codeMatch = cleanCourseName.match(/^([A-Z0-9]+)\s*[-:]?\s*(.+)$/);
            if (codeMatch && codeMatch[1] && codeMatch[2]) {
              courseCode = codeMatch[1];
              cleanCourseName = codeMatch[2];
            }
            
            // Determine credits based on course name patterns
            let credits = 0;
            if (cleanCourseName.includes('(I)') || cleanCourseName.includes('(1)')) credits = 3;
            else if (cleanCourseName.includes('(II)') || cleanCourseName.includes('(2)')) credits = 3;
            else if (cleanCourseName.includes('(III)') || cleanCourseName.includes('(3)')) credits = 3;
            else if (cleanCourseName.includes('數學') || cleanCourseName.includes('微積分')) credits = 3;
            else if (cleanCourseName.includes('英文') || cleanCourseName.includes('English')) credits = 2;
            else credits = 2; // default
            
            // Try to get time information from adjacent cells
            let time: string[] = [];
            try {
              // Check cell to the right for time info
              const timeCellRight = frame.locator(`tr:nth-child(${row}) > td:nth-child(${col + 1})`);
              const timeCellText = await timeCellRight.textContent();
              if (timeCellText && /[一二三四五六日]/.test(timeCellText)) {
                time.push(timeCellText.trim());
              }
              
              // Check cell above for time info (header row might contain time slots)
              if (row > 1) {
                const timeCellAbove = frame.locator(`tr:nth-child(${row - 1}) > td:nth-child(${col})`);
                const timeCellAboveText = await timeCellAbove.textContent();
                if (timeCellAboveText && (/[一二三四五六日]/.test(timeCellAboveText) || /\d+[:：]\d+/.test(timeCellAboveText))) {
                  time.push(timeCellAboveText.trim());
                }
              }
            } catch (e) {
              // Ignore errors when checking adjacent cells
            }
            
            const course: Course = {
              courseCode: courseCode || 'N/A',
              courseName: cleanCourseName || courseNameRaw,
              credits: credits,
              instructor: instructorRaw.trim(),
              time: time,
              location: locationRaw.trim()
            };

            courses.push(course);
            console.log(`Found course at row ${row}, col ${col}: ${course.courseName} (${course.instructor}) at ${course.location}`);
          }
        } catch (cellError) {
          // Continue to next cell if there's an error
          continue;
        }
      }
    }

    // Remove duplicates (same course name and instructor)
    const uniqueCourses = courses.filter((course, index, self) => 
      index === self.findIndex(c => 
        c.courseName === course.courseName && 
        c.instructor === course.instructor &&
        c.location === course.location
      )
    );

    console.log(`Extracted ${uniqueCourses.length} unique courses from ${courses.length} total matches`);
    return uniqueCourses;

  } catch (error) {
    console.error("Error extracting courses:", error);
    return [];
  }
}
