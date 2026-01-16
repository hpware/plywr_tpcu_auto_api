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
import ClassSchedule from "./src/func/classSchedule";

const loginSession = () => {
  const username = localStorage.getItem("username");
  const pwd = localStorage.getItem("pwd");
  return { username, pwd };
};

// Create a root route
const rootRoute = createRootRoute({
  component: Outlet,
  notFoundComponent: NotFound,
});

// Define your routes
const routes = [
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    component: IndexPage,
    loader: () => {
      if (!(loginSession().username !== null && loginSession().pwd !== null)) {
        throw redirect({
          to: "/login",
        });
      }
    },
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/login",
    component: LoginApp,
    loader: () => {
      if (loginSession().username !== null && loginSession().pwd !== null) {
        throw redirect({
          to: "/",
        });
      }
    },
  }),
  createRoute({
    getParentRoute: () => rootRoute,
    path: "/class_schedule",
    component: ClassSchedule,
    loader: () => {
      if (!(loginSession().username !== null && loginSession().pwd !== null)) {
        throw redirect({
          to: "/login",
        });
      }
    },
  }),
];

// Create the route tree
const routeTree = rootRoute.addChildren(routes);

// Create and export the router
const router = createRouter({
  routeTree,
  defaultNotFoundComponent: NotFound,
});

export default router;
