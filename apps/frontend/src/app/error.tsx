"use client";

import { Button } from "@/components/ui/Button";
import { ENV } from "@/config";
import Link from "next/link";
import { useEffect } from "react";

const ErrorPage = ({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-4 text-center">
      <div className="mx-auto max-w-xl space-y-6 py-6 text-center">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Something went wrong</h1>
          <p className="text-muted-foreground">
            The page could not be shown. Try again, or go back to the home page.
          </p>
        </div>

        <div className="flex items-center justify-center gap-4">
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="outline">
            <Link href="/">Go to the home page</Link>
          </Button>
        </div>

        {ENV.environment === "development" && (
          <div className="bg-muted mx-4 space-y-2 rounded p-4">
            <h3 className="text-sm font-semibold">
              Error Details (Development Only):
            </h3>
            <pre className="overflow-auto text-xs">
              {error.stack || error.message}
            </pre>
          </div>
        )}
      </div>
    </main>
  );
};

export default ErrorPage;
