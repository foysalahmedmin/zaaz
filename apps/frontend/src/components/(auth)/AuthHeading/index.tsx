import type { ReactNode } from "react";

const AuthHeading = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <div className="space-y-1 text-center">
    <h1 className="text-2xl font-bold">{title}</h1>
    <p className="text-muted-foreground text-sm text-balance">{children}</p>
  </div>
);

export default AuthHeading;
