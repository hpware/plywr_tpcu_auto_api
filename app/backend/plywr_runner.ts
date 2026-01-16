// import playwright
import { chromium } from "playwright";
import type { Page } from "playwright";
// import scripts
import func3_1_5 from "./playwright/3-1-5";
import func5_2_4 from "./playwright/5-2-4";
import funcLogin from "./playwright/login";

export default async function checkLoginCredentials(accountId: string, accountPassword: string) {
  let browser;
  try {
    // Launch browser in headless mode for API usage
    browser = await chromium.launch({ 
      headless: true,
      // Add args for better compatibility in server environments
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });
    
    const context = await browser.newContext();
    const page = await context.newPage();
    
    // Use the existing login function
    await funcLogin(page, accountId, accountPassword);
    
    // Check if login was successful by verifying if we're on the main page
    // and the banner frame contains the username
    const getBanner = page.frame({ name: "banner" });
    let loginSuccess = false;
    
    if (getBanner) {
      try {
        // Wait a bit for the banner to load after login
        await page.waitForTimeout(2000);
        
        const checkText = await getBanner
          .getByText(new RegExp(`.*\\(${accountId}\\)`))
          .textContent({ timeout: 5000 });
        
        if (checkText) {
          loginSuccess = true;
          console.log(`Login success for user: ${accountId}`);
        } else {
          console.log(`Login failed for user: ${accountId} - Username not found in banner`);
        }
      } catch (error) {
        console.log(`Login failed for user: ${accountId} - Error checking banner: ${error}`);
      }
    } else {
      console.log(`Login failed for user: ${accountId} - Banner frame not found`);
    }
    
    await context.close();
    
    return {
      success: loginSuccess,
      accountId: accountId,
      message: loginSuccess 
        ? "Login credentials are valid" 
        : "Login credentials are invalid"
    };
    
  } catch (e: any) {
    console.error(`Error during login check for ${accountId}:`, e);
    return {
      success: false,
      accountId: accountId,
      message: `Login check failed: ${e.message}`,
      error: e.message
    };
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
