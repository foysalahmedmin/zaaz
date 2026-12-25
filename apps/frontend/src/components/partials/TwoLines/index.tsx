import type { ReactNode } from "react";

/** A table cell with a smaller line under the main one. */
const TwoLines = ({ title, text }: { title: ReactNode; text?: ReactNode }) => (
  <div className="max-w-xs min-w-0">
    <div className="truncate font-medium">{title}</div>
    {text && (
      <div className="text-muted-foreground truncate text-xs">{text}</div>
    )}
  </div>
);

export default TwoLines;
