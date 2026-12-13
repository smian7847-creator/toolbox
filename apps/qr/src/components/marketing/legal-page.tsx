import { PageHeader } from "./page-header";

/** Shared shell for the privacy and terms pages. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: title }]}
        title={title}
        description={`Last updated ${updated}`}
      />
      <article className="prose-plain mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 [&>*]:max-w-3xl">
        {children}
      </article>
    </>
  );
}
