import { Button } from "@/components/ui/Button";
import Link from "next/link";

const NotFoundPage = () => (
  <div className="flex items-center justify-center px-4 py-24 text-center lg:py-40">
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
  </div>
);

export default NotFoundPage;
