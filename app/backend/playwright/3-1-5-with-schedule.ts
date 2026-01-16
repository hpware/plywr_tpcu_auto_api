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
    console.log(`Starting schedule extraction for semester: ${targetSem}`);
    
    // Validate inputs
    if (!page || !frame || !targetSem) {
      throw new Error("Invalid parameters provided to Func3_1_5_WithSchedule");
    }

    // First do the original 3-1-5 functionality with enhanced error handling
    console.log("Waiting for semester selector...");
    await frame?.waitForSelector("#yms", { timeout: 10000 });
    
    console.log("Selecting semester:", targetSem);
    await frame.selectOption("#yms", { label: targetSem });
    
    console.log("Clicking submit button...");
    const submitButton = frame.getByRole("button", { name: "確定送出" });
    if (!(await submitButton.count())) {
      throw new Error("Submit button not found");
    }
    await submitButton.click();
    
    console.log("Waiting for page to load...");
    await frame.waitForLoadState("networkidle");

    // Wait for schedule to load with timeout
    console.log("Waiting for schedule table to render...");
    await frame.waitForTimeout(3000);
    
    // Check if the page loaded successfully
    const pageContent = await frame.textContent('body');
    if (!pageContent || pageContent.trim().length === 0) {
      throw new Error("Page appears to be empty after semester selection");
    }

    // Scrape the schedule table
    console.log("Extracting course data from table...");
    const courses = await extractCourses(frame);

    if (courses.length === 0) {
      console.warn("No courses found in schedule table");
      // This might not be an error - student might not have courses this semester
    }

    console.log(`Successfully extracted ${courses.length} courses`);
    return {
      success: true,
      error: null,
      courses: courses,
    };
  } catch (e) {
    console.error("Error in Func3_1_5_WithSchedule:", e);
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
    console.log("Extracting courses using optimized table position locators...");

    // First, try to identify the table structure by looking for common schedule table patterns
    let tableFound = false;
    let tableStartRow = 1;
    
    // Look for table headers that might indicate a schedule table
    for (let row = 1; row <= 5; row++) {
      try {
        const headerCell = frame.locator(`tr:nth-child(${row}) > td:nth-child(1)`);
        if (await headerCell.count() > 0) {
          const headerText = await headerCell.textContent();
          if (headerText && (
            headerText.includes('時間') || 
            headerText.includes('星期') || 
            headerText.includes('節次') ||
            headerText.includes('課程')
          )) {
            tableStartRow = row + 1; // Data starts after header
            tableFound = true;
            console.log(`Found schedule table starting at row ${tableStartRow}`);
            break;
          }
        }
      } catch (e) {
        continue;
      }
    }
    
    // If no clear header found, use heuristic scanning
    if (!tableFound) {
      console.log("No clear table header found, using heuristic scanning...");
      tableStartRow = 2; // Skip potential header row
    }

    // Optimized scanning: reduce range based on typical schedule table size
    const maxRow = tableFound ? Math.min(tableStartRow + 15, 20) : 20;
    const maxCol = 8; // Most schedule tables have 8 columns max (time slots)
    
    for (let row = tableStartRow; row <= maxRow; row++) {
      for (let col = 1; col <= maxCol; col++) {
        try {
          const cellLocator = frame.locator(`tr:nth-child(${row}) > td:nth-child(${col})`);
          
          if (await cellLocator.count() === 0) continue;
          
          const cellText = await cellLocator.textContent();
          
          if (!cellText || cellText.trim().length === 0) continue;
          
          // Enhanced pattern matching for different course data formats
          const trimmedText = cellText.trim();
          
          // Skip obvious non-course cells
          if (trimmedText.length < 3 || 
              /^[0-9]+$/.test(trimmedText) || 
              trimmedText === '時間' || 
              trimmedText === '星期' ||
              /^第[0-9一二三四五六七八九十]+節$/.test(trimmedText)) {
            continue;
          }
          
          // Enhanced course pattern matching
          let courseMatch = null;
          let courseNameRaw = '';
          let instructorRaw = '';
          let locationRaw = '';
          
          // Pattern 1: "課程名稱 教師姓名 教室" (space-separated)
          const pattern1 = /^(.+?)\s+([^\s]+)\s+(.+?)$/;
          const match1 = trimmedText.match(pattern1);
          
          // Pattern 2: "課程名稱【限制】教師姓名 教室" (with brackets)
          const pattern2 = /^(.+?)【[^】]*】([^\s]+)\s+(.+?)$/;
          const match2 = trimmedText.match(pattern2);
          
          // Pattern 3: "課程名稱 - 教師姓名 - 教室" (dash-separated)
          const pattern3 = /^(.+?)\s*[-–]\s*([^\s-]+)\s*[-–]\s*(.+?)$/;
          const match3 = trimmedText.match(pattern3);
          
          if (match2 && /[\u4e00-\u9fff]/.test(trimmedText)) {
            courseNameRaw = match2[1] || '';
            instructorRaw = match2[2] || '';
            locationRaw = match2[3] || '';
            courseMatch = match2;
          } else if (match1 && /[\u4e00-\u9fff]/.test(trimmedText)) {
            courseNameRaw = match1[1] || '';
            instructorRaw = match1[2] || '';
            locationRaw = match1[3] || '';
            courseMatch = match1;
          } else if (match3 && /[\u4e00-\u9fff]/.test(trimmedText)) {
            courseNameRaw = match3[1] || '';
            instructorRaw = match3[2] || '';
            locationRaw = match3[3] || '';
            courseMatch = match3;
          }
          
          if (courseMatch && courseNameRaw && instructorRaw && locationRaw) {
            
            // Clean up course name (remove brackets and restrictions)
            let cleanCourseName = courseNameRaw.replace(/【[^】]*】/g, '').trim();
            
            // Extract course code if present
            let courseCode = '';
            const codeMatch = cleanCourseName.match(/^([A-Z0-9]+)\s*[-:]?\s*(.+)$/);
            if (codeMatch && codeMatch[1] && codeMatch[2]) {
              courseCode = codeMatch[1];
              cleanCourseName = codeMatch[2];
            }
            
            // Enhanced credit calculation
            let credits = calculateCredits(cleanCourseName);
            
            // Enhanced time information extraction
            let time: string[] = await extractTimeInfo(frame, row, col, maxCol);
            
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

    // Enhanced duplicate removal
    const uniqueCourses = removeDuplicateCourses(courses);

    console.log(`Extracted ${uniqueCourses.length} unique courses from ${courses.length} total matches`);
    return uniqueCourses;

  } catch (error) {
    console.error("Error extracting courses:", error);
    return [];
  }
}

// Helper function to calculate credits based on course name patterns
function calculateCredits(courseName: string): number {
  // Common credit patterns in TPCU courses
  if (courseName.includes('(I)') || courseName.includes('(1)')) return 3;
  if (courseName.includes('(II)') || courseName.includes('(2)')) return 3;
  if (courseName.includes('(III)') || courseName.includes('(3)')) return 3;
  if (courseName.includes('(IV)') || courseName.includes('(4)')) return 3;
  
  // Subject-based credit estimation
  if (courseName.includes('數學') || courseName.includes('微積分')) return 3;
  if (courseName.includes('物理') || courseName.includes('化學')) return 3;
  if (courseName.includes('程式') || courseName.includes('計概')) return 3;
  if (courseName.includes('英文') || courseName.includes('English')) return 2;
  if (courseName.includes('體育') || courseName.includes('軍訓')) return 1;
  if (courseName.includes('實驗') || courseName.includes('實習')) return 1;
  
  // Default estimation
  return 2;
}

// Enhanced time information extraction
async function extractTimeInfo(frame: Frame, row: number, col: number, maxCol: number): Promise<string[]> {
  const time: string[] = [];
  
  try {
    // Check header row for time slot information
    if (row > 1) {
      const timeCellAbove = frame.locator(`tr:nth-child(${row - 1}) > td:nth-child(${col})`);
      const timeCellAboveText = await timeCellAbove.textContent();
      if (timeCellAboveText && (/[一二三四五六日]/.test(timeCellAboveText) || /\d+[:：]\d+/.test(timeCellAboveText))) {
        time.push(timeCellAboveText.trim());
      }
    }
    
    // Check first column for day information
    const dayCell = frame.locator(`tr:nth-child(${row}) > td:nth-child(1)`);
    const dayCellText = await dayCell.textContent();
    if (dayCellText && /[一二三四五六日]/.test(dayCellText)) {
      // Determine time slot based on column position
      const timeSlots = ['1-2', '3-4', '5-6', '7-8', '9-10', '11-12', '13-14'];
      if (col >= 2 && col <= timeSlots.length + 1) {
        time.push(`${dayCellText.trim()}${timeSlots[col - 2]}`);
      }
    }
    
    // Check adjacent cells for additional time information
    for (let adjCol = Math.max(1, col - 1); adjCol <= Math.min(maxCol, col + 1); adjCol++) {
      if (adjCol === col) continue;
      
      try {
        const adjCell = frame.locator(`tr:nth-child(${row}) > td:nth-child(${adjCol})`);
        const adjText = await adjCell.textContent();
        if (adjText && adjText.trim() && /[一二三四五六日]/.test(adjText) && adjText.trim().length < 10) {
          time.push(adjText.trim());
        }
      } catch (e) {
        // Ignore errors for adjacent cells
      }
    }
    
  } catch (e) {
    // Return empty array if time extraction fails
  }
  
  // Remove duplicates and return
  return [...new Set(time)];
}

// Enhanced duplicate removal with better course matching
function removeDuplicateCourses(courses: Course[]): Course[] {
  const uniqueCourses = courses.filter((course, index, self) => {
    return index === self.findIndex(c => {
      // More sophisticated duplicate detection
      const sameCourseName = c.courseName === course.courseName;
      const sameInstructor = c.instructor === course.instructor;
      const sameLocation = c.location === course.location;
      
      // Also check for similar course names (accounting for formatting differences)
      const similarCourseName = Math.abs(c.courseName.length - course.courseName.length) <= 2 && 
                               c.courseName.replace(/[（）()\s]/g, '') === course.courseName.replace(/[（）()\s]/g, '');
      
      return (sameCourseName || similarCourseName) && sameInstructor && sameLocation;
    });
  });
  
  return uniqueCourses;
}
