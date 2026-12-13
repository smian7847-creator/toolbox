import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "cn";

interface Crumb {
  href?: string;
  label: string;
}

/** Breadcrumb, title and intro shared by the inner pages. */
export function PageHeader({
  crumbs,
  title,
  description,
  className,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  description?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("border-b border-border bg-subtle", className)}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            {crumbs.map((crumb, index) => (
              <li key={crumb.label} className="flex items-center gap-1">
                {index > 0 && <ChevronRight className="size-3.5" aria-hidden="true" />}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-link">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-body">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-lg text-soft">{description}</p>}
        {children}
      </div>
    </div>
  );
}
