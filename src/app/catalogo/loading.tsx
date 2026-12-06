import { Navbar } from "@/components/Navbar";
import { CardSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div className="min-h-full bg-background" role="status" aria-label="Cargando catálogo">
      <Navbar />
      <main className="pt-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-6 pb-14 pt-20">
          <div className="skeleton h-14 w-12" />
          <div className="skeleton mt-8 h-3 w-24" />
          <div className="skeleton mt-6 h-12 w-full max-w-xl" />
          <div className="skeleton mt-8 h-4 w-full max-w-md" />
        </div>
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-10 lg:grid-cols-[250px_1fr] lg:px-10">
          <div className="hidden space-y-8 lg:block">
            <div className="skeleton h-12 w-full" />
            <div className="skeleton h-8 w-full" />
            <div className="skeleton h-40 w-full" />
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3 xl:gap-x-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
