import HomePageHTML from "./frontend/index.html";

Bun.serve({
  port: 3005,
  routes: {
    // api routes.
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
});
