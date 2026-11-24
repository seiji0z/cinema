import React from "react";
import { RouterProvider } from "react-router/dom";
import { ToastProvider } from "@/components/ui/Toast.jsx";
import { router } from "@/routes/router.jsx";

export default function App() {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  );
}
