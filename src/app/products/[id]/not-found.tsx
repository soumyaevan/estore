import Link from "next/link";

export default function ProductNotFound() {
  return (
    <section className="mt-10 rounded-card bg-warm p-5">
      <h1 className="text-section font-medium">Product not found</h1>
      <p className="mt-2 text-muted">This product is no longer available or the link is incorrect.</p>
      <Link href="/shop" className="mt-2 inline-flex min-h-11 items-center text-accent underline underline-offset-4">
        Back to shop
      </Link>
    </section>
  );
}
