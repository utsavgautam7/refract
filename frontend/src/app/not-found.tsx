import Link from "next/link";
import { PageShell } from "@/components/PageShell";

export default function NotFound() {
  return (
    <PageShell>
      <section className="relative overflow-hidden py-32">
        <div className="bg-dots absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_65%)]" />
        <div className="container-page text-center">
          <p className="bg-gradient-to-r from-purple-700 to-purple-500 bg-clip-text text-8xl font-extrabold tracking-tight text-transparent">
            404
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink-900">Page not found</h1>
          <p className="lead mx-auto mt-3 max-w-md">
            The page you are looking for does not exist or has moved.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/" className="btn-primary px-6 py-3">
              Back to home
            </Link>
            <Link href="/contact" className="btn-secondary px-6 py-3">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
