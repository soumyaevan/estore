import type { ReactNode } from "react";
import { StorefrontFooter, StorefrontHeader } from "@/app/storefront";

export default function ProductLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <StorefrontHeader page="product" />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-site flex-1 px-gutter">
        {children}
      </main>
      <StorefrontFooter />
    </>
  );
}
