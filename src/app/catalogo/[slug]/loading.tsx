import { Navbar } from "@/components/Navbar";

export default function Loading() {
  return (
    <div className="min-h-full bg-background" role="status" aria-label="Cargando perfume">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-5 pt-28 sm:px-6 lg:px-10">
        <div className="skeleton h-3 w-24" />
        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="skeleton-light aspect-square w-full" />
          <div>
            <div className="skeleton h-3 w-24" />
            <div className="skeleton mt-5 h-12 w-3/4" />
            <div className="skeleton mt-6 h-8 w-40" />
            <div className="skeleton mt-8 h-16 w-full max-w-sm" />
            <div className="skeleton mt-8 h-24 w-full" />
            <div className="skeleton mt-8 h-14 w-full" />
          </div>
        </div>
      </main>
    </div>
  );
}
