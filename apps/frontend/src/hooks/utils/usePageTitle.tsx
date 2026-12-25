import { SEO } from "@/config/seo";
import { useEffect } from "react";

/** Tab title of a client page. Pages with fixed titles export metadata. */
export const usePageTitle = (title: string) => {
  useEffect(() => {
    document.title = `${title} | ${SEO.title}`;
  }, [title]);
};
