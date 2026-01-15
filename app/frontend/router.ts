import {
  createRouter,
  createRootRoute,
  createRoute,
} from "@tanstack/react-router";
import App from "./src/index";
import NotFound from "./src/notFound";

// Create a root route
const rootRoute = createRootRoute({
  component: App,
});

// Define your routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: App,
});

const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  component: NotFound,
});

// Create the route tree
const routeTree = rootRoute.addChildren([indexRoute, notFoundRoute]);

// Create and export the router
const router = createRouter({ routeTree });

export default router;
