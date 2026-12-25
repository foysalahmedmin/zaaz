import { ChevronRight } from "lucide-react";
import Link from "next/link";

export type TBreadcrumbs = { name: string; path?: string }[];

/** The pages above this one. The heading below names the page itself. */
const Breadcrumb = ({ items }: { items: TBreadcrumbs }) => (
  <nav aria-label="Breadcrumb">
    <ol className="text-muted-foreground flex flex-wrap items-center gap-1 text-sm">
      {items.map(({ name, path }) => (
        <li key={name} className="flex items-center gap-1">
          {path ? (
            <Link href={path} className="hover:text-foreground hover:underline">
              {name}
            </Link>
          ) : (
            name
          )}
          <ChevronRight aria-hidden className="size-3.5 rtl:rotate-180" />
        </li>
      ))}
    </ol>
  </nav>
);

export default Breadcrumb;
