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

console.log("%c你在幹嘛?\n", "font-size: 20px; font-weight: bold; color: red;");

root.render(
  <React.StrictMode>
    <>
      <RouterProvider router={router} />
      <Toaster richColors />
    </>
  </React.StrictMode>,
);
