"use client";

import Link from "next/link";

export default function ProductError() {
  return (
    <section className="mt-10 rounded-card bg-warm p-5">
      <h1 className="text-section font-medium">Something went wrong</h1>
      <p className="mt-2 text-muted">We couldn’t display this product.</p>
      <div className="mt-2 flex flex-wrap gap-x-4 text-accent">
        <button type="button" onClick={() => window.location.reload()} className="min-h-11 cursor-pointer underline underline-offset-4">
          Try again
        </button>
        <Link href="/shop" className="inline-flex min-h-11 items-center underline underline-offset-4">Back to shop</Link>
      </div>
    </section>
  );
}
