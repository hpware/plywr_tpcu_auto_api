import HomePageHTML from "./frontend/index.html";
import checkLoginCredentials from "./backend/plywr_runner";

const isDev = process.env.NODE_ENV !== "production";
const frontendPath = isDev
  ? "./app/frontend/index.html"
  : "./build/frontend/index.html";

Bun.serve({
  port: 3005,
  routes: {
    // api routes.
    "/api/checkCreds": async (req) => {
      let status = 500;
      try {
        if (req.method !== "POST") {
          status = 405;
          throw new Error("Method not allowed");
        }

        const body = (await req.json()) as {
          username?: unknown;
          password?: unknown;
        };
        const { username, password } = body;

        // Validate input
        if (!username || !password) {
          status = 400;
          throw new Error("Username and password are required");
        }

        if (typeof username !== "string" || typeof password !== "string") {
          status = 400;
          throw new Error("Username and password must be strings");
        }

        // Trim whitespace
        const cleanUsername = username.trim();
        const cleanPassword = password.trim();

        if (cleanUsername.length === 0 || cleanPassword.length === 0) {
          status = 400;
          throw new Error("Username and password cannot be empty");
        }

        console.log(`Checking login credentials for user: ${cleanUsername}`);

        // Use Playwright to check credentials
        const result = await checkLoginCredentials(
          cleanUsername,
          cleanPassword,
        );
        if (result.success) {
          status = 200;
          return Response.json({
            success: true,
            message: result.message,
            accountId: result.accountId,
            status: status,
          });
        } else {
          status = 401; // Unauthorized - invalid credentials
          return Response.json({
            success: false,
            message: result.message,
            accountId: result.accountId,
            status: status,
          });
        }
      } catch (e: any) {
        console.error("API Error:", e);
        return Response.json({
          success: false,
          error: e.message,
          status: status,
        });
      }
    },
    "/api/getClassSchedule": async (req) => {
      let status = 500;
      try {
        if (req.method !== "POST") throw new Error("Method not allowed");
        return new Response("Class Schedule");
      } catch (e: any) {
        return Response.json({
          error: e.message,
          status: status,
        });
      }
    },
    "/api/*": () =>
      Response.json({
        message: "404 Not Found",
      }),
    "/*": HomePageHTML,
  },
  development: isDev
    ? {
        hmr: true,
      }
    : undefined,
});

console.log(
  `Server running on http://localhost:3005 (${isDev ? "development" : "production"})`,
);
