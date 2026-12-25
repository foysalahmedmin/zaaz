"use client";

import useIsDark from "@/hooks/ui/useIsDark";
import React from "react";
import { Slide, ToastContainer } from "react-toastify";

const ToastApplier: React.FC = () => {
  const isDark = useIsDark();

  return (
    <ToastContainer
      position="top-center"
      autoClose={5000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick={false}
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      stacked
      theme={isDark ? "dark" : "light"}
      transition={Slide}
    />
  );
};

export default ToastApplier;
