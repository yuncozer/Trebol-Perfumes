export function CardSkeleton() {
  return (
    <div aria-hidden>
      <div className="skeleton-light aspect-[4/5] w-full" />
      <div className="pt-4">
        <div className="skeleton h-2.5 w-20" />
        <div className="skeleton mt-3 h-5 w-3/4" />
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          <div className="skeleton h-5 w-12" />
          <div className="skeleton h-2.5 w-16" />
        </div>
      </div>
    </div>
  );
}
