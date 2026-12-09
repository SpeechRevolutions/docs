import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DocsHeader } from "@/components/DocsHeader";
import { DocsSidebar } from "@/components/DocsSidebar";
import { PageActions } from "@/components/PageActions";
import { TableOfContents } from "@/components/TableOfContents";
import { SITE } from "@/lib/constants";
import type { ReactNode } from "react";

export function DocsShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <Breadcrumbs />
      <DocsHeader />
      <div className="mx-auto flex max-w-[90rem]">
        <DocsSidebar />
        <main className="min-w-0 flex-1 px-4 py-10 sm:px-8 lg:px-12 lg:py-12">
          {/* Scopes the Pagefind index to page content — without this it would also
              index the sidebar and header on every single page. */}
          <div className="docs-prose mx-auto max-w-3xl">
            {/* Page tools sit above the title, right-aligned, outside the indexed body. */}
            <div className="page-actions -mb-4 flex justify-end sm:-mb-8">
              <PageActions />
            </div>
            <div data-pagefind-body>{children}</div>
            {/* Company pages live on www; linked from every docs page so people and agents
                checking who runs this API find them from here too. */}
            <footer className="mt-16 flex flex-wrap gap-x-5 gap-y-2 border-t border-hairline/10 pt-6 text-sm text-zinc-400">
              <a className="hover:text-fg" href={`${SITE.landingUrl}/about`}>About</a>
              <a className="hover:text-fg" href={`${SITE.landingUrl}/contact`}>Contact</a>
              <a className="hover:text-fg" href={`${SITE.landingUrl}/privacy`}>Privacy</a>
              <a className="hover:text-fg" href={`${SITE.landingUrl}/terms`}>Terms</a>
              <a className="hover:text-fg" href={`${SITE.landingUrl}/pricing`}>Pricing</a>
              <a className="hover:text-fg" href="/developers/">Developer hub</a>
            </footer>
          </div>
        </main>
        <TableOfContents />
      </div>
    </div>
  );
}
