import Link from "next/link";
import { Dot } from "@/components/Dot";

export default function NotFound() {
  return (
    <section className="flex min-h-svh flex-col items-start justify-center gap-8 bg-mist px-5 py-32 lg:px-[5.25vw]">
      <h1 className="big text-[32vw] lg:text-[20vw]">
        <span className="sr-only">Page not found</span>
        <span aria-hidden="true" className="flex items-end">
          4<Dot lookAt="[data-home-link]" className="mb-[.11em] w-[.7em] text-blue" />4
        </span>
      </h1>
      <p className="lead">This page does not exist, or it has moved.</p>
      <Link href="/" data-home-link className="btn btn-blue">
        Go to the homepage
      </Link>
    </section>
  );
}
