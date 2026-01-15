import React from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import router from "./router";
import { Toaster } from "sonner";

// @ts-ignore
const container = document.getElementById("root");

if (!container) {
  throw new Error("Failed to find the root element");
}

const root = createRoot(container);

console.log(
  "%cThis is a browser feature intended for developers. Do not copy anything here.\n",
  "font-size: 20px; font-weight: bold; color: red;",
);
console.log(
  "%c這個功能是給網站開發者使用，請不要在這裡複製任何代碼。\n",
  "font-size: 20px; font-weight: bold; color: red;",
);

root.render(
  <React.StrictMode>
    <>
      <RouterProvider router={router} />
      <Toaster richColors />
    </>
  </React.StrictMode>,
);
