import {
  createRouter,
  createRootRoute,
  createRoute,
  Outlet,
} from "@tanstack/react-router";
import App from "./src/index";
import NotFound from "./src/notFound";
import LoginApp from "./src/login";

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

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginApp,
});

// Create the route tree
const routeTree = rootRoute.addChildren([indexRoute, loginRoute]);

// Create and export the router
const router = createRouter({
  routeTree,
  defaultNotFoundComponent: NotFound,
});

export default router;
