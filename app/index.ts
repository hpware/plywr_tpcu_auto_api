import HomePageHTML from "./frontend/index.html";

const isDev = process.env.NODE_ENV !== "production";
const frontendPath = isDev
  ? "./app/frontend/index.html"
  : "./build/frontend/index.html";

Bun.serve({
  port: 3005,
  routes: {
    // api routes.
    "/api/checkLoginCreds": async (req) => {
      let status = 500;
      try {
        return Response.json({});
      } catch (e) {
        return Response.json({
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
