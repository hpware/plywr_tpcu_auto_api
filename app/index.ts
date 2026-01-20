import checkLoginCredentials from "./backend/plywr_runner";
import getClassScheduleRunner from "./backend/class_schedule_runner";

const isDev = process.env.NODE_ENV !== "production";

// In production, serve pre-built static files
// In development, use HTML import for HMR
const serveStatic = async (path: string) => {
  const file = Bun.file(path);
  if (await file.exists()) {
    return new Response(file);
  }
  return new Response("Not Found", { status: 404 });
};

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
        if (req.method !== "POST") {
          status = 405;
          throw new Error("Method not allowed");
        }

        const body = (await req.json()) as {
          username?: unknown;
          password?: unknown;
          year?: unknown;
          semester?: unknown;
        };
        const { username, password, year, semester } = body;

        // Validate input
        if (!username || !password || !year || !semester) {
          status = 400;
          throw new Error(
            "Username, password, year, and semester are required",
          );
        }

        if (
          typeof username !== "string" ||
          typeof password !== "string" ||
          typeof year !== "string" ||
          typeof semester !== "string"
        ) {
          status = 400;
          throw new Error("All fields must be strings");
        }

        // Trim whitespace
        const cleanUsername = username.trim();
        const cleanPassword = password.trim();
        const cleanYear = year.trim();
        const cleanSemester = semester.trim();

        if (
          cleanUsername.length === 0 ||
          cleanPassword.length === 0 ||
          cleanYear.length === 0 ||
          cleanSemester.length === 0
        ) {
          status = 400;
          throw new Error("All fields cannot be empty");
        }

        // Validate year format (should be 3 digits)
        if (!/^\d{3}$/.test(cleanYear)) {
          status = 400;
          throw new Error("Year must be 3 digits (e.g., '114')");
        }

        // Validate semester (should be 1 or 2)
        if (!/^[12]$/.test(cleanSemester)) {
          status = 400;
          throw new Error("Semester must be '1' or '2'");
        }

        console.log(
          `Getting class schedule for user: ${cleanUsername}, year: ${cleanYear}, semester: ${cleanSemester}`,
        );

        // Use Playwright to get class schedule
        const result = await getClassScheduleRunner(
          cleanUsername,
          cleanPassword,
          cleanYear,
          cleanSemester,
        );

        if (result.success) {
          status = 200;
          return Response.json({
            success: true,
            data: result.data,
            message: result.message,
          });
        } else {
          // Check if it's an authentication issue
          if (result.error && result.error.includes("Authentication")) {
            status = 401; // Unauthorized
          } else {
            status = 422; // Unprocessable Entity (valid request but couldn't process)
          }

          return Response.json(
            {
              success: false,
              message: result.message,
              error: result.error,
            },
            {
              status: status,
            },
          );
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
    "/api/*": () =>
      Response.json({
        message: "404 Not Found",
      }),
  },
  async fetch(req) {
    const url = new URL(req.url);
    const path = url.pathname;

    // Serve static frontend files
    const basePath = isDev ? "./app/frontend" : "./frontend";

    if (path === "/" || path === "/index.html") {
      return serveStatic(`${basePath}/index.html`);
    }

    // Serve JS/CSS chunks
    if (path.endsWith(".js") || path.endsWith(".css")) {
      const file = Bun.file(`${basePath}${path}`);
      if (await file.exists()) {
        return new Response(file);
      }
    }

    // Fallback to index.html for SPA routing
    return serveStatic(`${basePath}/index.html`);
  },
});

console.log(
  `Server running on http://localhost:3005 (${isDev ? "development" : "production"})`,
);
