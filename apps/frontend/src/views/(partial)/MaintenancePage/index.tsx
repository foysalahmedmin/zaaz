import { Button } from "@/components/ui/Button";
import { Settings } from "lucide-react";
import Link from "next/link";

const MaintenancePage = () => (
  <main className="flex min-h-screen items-center justify-center px-4 text-center">
    <div className="max-w-xl space-y-6">
      <Settings className="mx-auto size-16" />
      <div className="space-y-2">
        <h1 className="text-3xl font-bold md:text-4xl">Under maintenance</h1>
        <p className="text-muted-foreground">
          We are updating ZaaZ and will be back soon.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Try again</Link>
      </Button>
    </div>
  </main>
);

export default MaintenancePage;
