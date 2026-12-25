import Logo from "@/components/partials/Logo";
import Link from "next/link";

const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-10">
    <Link href="/">
      <Logo />
    </Link>
    <div className="bg-card text-card-foreground w-full max-w-md rounded-md border p-6 shadow-sm md:p-8">
      {children}
    </div>
  </main>
);

export default AuthLayout;
