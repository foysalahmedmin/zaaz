"use client";

import Profile from "@/components/partials/Header/Profile";
import Loader from "@/components/partials/Loader";
import Logo from "@/components/partials/Logo";
import { Button } from "@/components/ui/Button";
import useUser from "@/hooks/states/useUser";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const links = [
  { href: "/pricing", name: "Pricing" },
  { href: "/contact", name: "Contact" },
];

const PrimaryLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const { user } = useUser();

  const navigation = links.map(({ href, name }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={cn(
        "text-muted-foreground hover:text-foreground text-sm font-medium transition-colors",
        pathname === href && "text-foreground",
      )}
    >
      {name}
    </Link>
  ));

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <header className="bg-card sticky top-0 z-50 border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
          <Link href="/" aria-label="ZaaZ home">
            <Logo />
          </Link>

          <div className="flex items-center gap-4 md:gap-6">
            <nav className="hidden items-center gap-6 sm:flex">
              {navigation}
            </nav>
            {user.info ? (
              <Profile />
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost">
                  <Link href="/signin">Sign in</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">Create account</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Suspense fallback={<Loader />}>{children}</Suspense>
      </main>

      <footer className="bg-card border-t">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 lg:px-6">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} ZaaZ. All rights reserved.
          </p>
          <nav className="flex items-center gap-6">{navigation}</nav>
        </div>
      </footer>
    </div>
  );
};

export default PrimaryLayout;
