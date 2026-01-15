import {
  createRouter,
  createRootRoute,
  createRoute,
  Outlet,
} from "@tanstack/react-router";
import App from "./src/index";
import NotFound from "./src/notFound";

// Create a root route
const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: NotFound,
});
// Define your routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: App,
});

// Create the route tree
const routeTree = rootRoute.addChildren([indexRoute]);

// Create and export the router
const router = createRouter({
  routeTree,
  defaultNotFoundComponent: NotFound,
});

export default router;
