"use client";

import Profile from "@/components/partials/Header/Profile";
import Logo from "@/components/partials/Logo";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import useUser from "@/hooks/states/useUser";
import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/pricing", name: "Pricing" },
  { href: "/contact", name: "Contact" },
];

const PrimaryLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const { user } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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
                <Button
                  asChild
                  variant="ghost"
                  className="hidden sm:inline-flex"
                >
                  <Link href="/signin">Sign in</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">Create account</Link>
                </Button>
              </div>
            )}
            <Dropdown
              isOpen={isMenuOpen}
              setIsOpen={setIsMenuOpen}
              className="sm:hidden"
            >
              <Dropdown.Trigger
                variant="outline"
                shape="icon"
                aria-label="Menu"
              >
                <Menu className="size-5" />
              </Dropdown.Trigger>
              <Dropdown.Content className="start-auto end-0 mt-2 w-48">
                {[
                  ...links,
                  ...(user.info ? [] : [{ href: "/signin", name: "Sign in" }]),
                ].map(({ href, name }) => (
                  <Link
                    key={href}
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                    onClick={() => setIsMenuOpen(false)}
                    className="hover:bg-muted block rounded-md px-4 py-2.5 text-sm font-medium"
                  >
                    {name}
                  </Link>
                ))}
              </Dropdown.Content>
            </Dropdown>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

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
