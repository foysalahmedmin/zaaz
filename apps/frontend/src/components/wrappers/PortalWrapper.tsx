"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const PortalWrapper = ({ children }: { children: ReactNode }) => {
  // The document exists only in the browser, after the first render
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  return isMounted ? createPortal(children, document.body) : null;
};

export default PortalWrapper;
