import {
  createRouter,
  createRootRoute,
  createRoute,
  Outlet,
  redirect,
} from "@tanstack/react-router";
import NotFound from "./src/notFound";
import LoginApp from "./src/login";
import IndexPage from "./src/index";

const loginSession = null;

// Create a root route
const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: NotFound,
});
// Define your routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: IndexPage,
  loader: () => {
    if (!loginSession) {
      throw redirect({
        to: "/login",
      });
    }
  },
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginApp,
  loader: () => {
    if (loginSession) {
      throw redirect({
        to: "/",
      });
    }
  },
});

// Create the route tree
const routeTree = rootRoute.addChildren([indexRoute, loginRoute]);

// Create and export the router
const router = createRouter({
  routeTree,
  defaultNotFoundComponent: NotFound,
});

export default router;
