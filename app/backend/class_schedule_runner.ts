import { chromium } from "playwright";
import type { Page } from "playwright";
import funcLogin from "./playwright/login";
import Func3_1_5_WithSchedule from "./playwright/3-1-5-with-schedule";

export default async function getClassScheduleRunner(
  accountId: string,
  accountPassword: string,
  year: string,
  semester: string
) {
  let browser;
  try {
    console.log(`Getting class schedule for user: ${accountId}, year: ${year}, semester: ${semester}`);
    
    // Launch browser in headless mode for API usage
    browser = await chromium.launch({ 
      headless: true,
      // Add args for better compatibility in server environments
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // First, login to the system
    console.log("Logging in to TPCU system...");
    await funcLogin(page, accountId, accountPassword);
    
    // Verify login was successful by checking the banner frame
    const getBanner = page.frame({ name: "banner" });
    let loginSuccess = false;
    
    if (getBanner) {
      try {
        await page.waitForTimeout(2000);
        
        const checkText = await getBanner
          .getByText(new RegExp(`.*\\(${accountId}\\)`))
          .textContent({ timeout: 5000 });
        
        if (checkText) {
          loginSuccess = true;
          console.log(`Login successful for user: ${accountId}`);
        }
      } catch (error) {
        console.log(`Login failed for user: ${accountId} - Error checking banner: ${error}`);
      }
    }
    
    if (!loginSuccess) {
      await context.close();
      return {
        success: false,
        message: "Login failed - invalid credentials or system error",
        error: "Authentication required to access class schedule"
      };
    }
    
    // Navigate to 3.1.5 using the same logic as the test
    console.log("Navigating to section 3.1.5...");
    const leftMenuFrame = page.frame({ name: "Lmenu" });
    const mainFrame = page.frame({ name: "Main" });
    
    if (!leftMenuFrame || !mainFrame) {
      await context.close();
      return {
        success: false,
        message: "Failed to find required frames",
        error: "Required frames (Lmenu, Main) not found"
      };
    }

    // Use the same navigation logic as the test
    const item = {
      number: "3.1.5"
    };
    
    try {
      const clickOnButton = leftMenuFrame.getByText(new RegExp(`${item.number}.*`));
      if (await clickOnButton.isVisible({ timeout: 3000 })) {
        await clickOnButton.click();
      } else {
        // Navigate through hierarchy like in the test
        const mainSectionButton = leftMenuFrame
          .getByText(new RegExp(`^${item.number.split(".")[0]}\\.[^\\.]+$`));
        await mainSectionButton.click();
        await page.waitForTimeout(500);
        
        if (await clickOnButton.isVisible({ timeout: 2000 })) {
          await clickOnButton.click();
        } else {
          const subSectionButton = leftMenuFrame
            .getByText(new RegExp(
              `^${item.number.split(".")[0]}\\.${item.number.split(".")[1]}\\.[^\\.]+$`
            ));
          await subSectionButton.click();
          await page.waitForTimeout(500);
          await clickOnButton.click();
        }
      }
      
      await page.waitForLoadState("networkidle");
      
    } catch (navError) {
      console.error("Navigation error:", navError);
      await context.close();
      return {
        success: false,
        message: "Failed to navigate to section 3.1.5",
        error: `Navigation failed: ${String(navError)}`
      };
    }

    // Use the 3-1-5 function with schedule scraping
    console.log("Using 3-1-5 function with schedule scraping...");
    const targetSem = `${year}學年度第${semester}學期`;
    
    try {
      const result = await Func3_1_5_WithSchedule(page, mainFrame, targetSem);
      
      if (!result.success) {
        await context.close();
        return {
          success: false,
          message: "Failed to get class schedule",
          error: `3-1-5 function failed: ${String(result.error)}`
        };
      }
      
      console.log(`Successfully retrieved ${result.courses?.length || 0} courses`);
      
      const scheduleResult = {
        success: true,
        data: {
          courses: result.courses || [],
          year: year,
          semester: semester
        },
        message: `成功取得 ${result.courses?.length || 0} 門課程 (${year}學年度第${semester}學期)`
      };
      
      return {
        success: true,
        data: scheduleResult.data,
        message: scheduleResult.message,
        accountId: accountId
      };
      
    } catch (functionError) {
      console.error("3-1-5 function error:", functionError);
      await context.close();
      return {
        success: false,
        message: "Error during semester selection and schedule retrieval",
        error: `Function error: ${String(functionError)}`
      };
    }
    
    await context.close();
    
  } catch (e: any) {
    console.error(`Error during class schedule retrieval for ${accountId}:`, e);
    return {
      success: false,
      message: "Failed to retrieve class schedule",
      error: e.message,
      accountId: accountId
    };
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}