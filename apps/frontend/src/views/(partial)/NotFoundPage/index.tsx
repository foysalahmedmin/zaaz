import { Button } from "@/components/ui/Button";
import Link from "next/link";

const NotFoundPage = () => (
  <main className="flex min-h-screen items-center justify-center px-4 text-center">
    <div className="max-w-xl space-y-6">
      <p className="text-8xl font-bold">404</p>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-muted-foreground">
          The page does not exist or has been moved.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Go to the home page</Link>
      </Button>
    </div>
  </main>
);

export default NotFoundPage;
