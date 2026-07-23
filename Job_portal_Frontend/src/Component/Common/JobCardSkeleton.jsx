/**
 * Job list ke liye shimmer placeholder. Pehle sirf "Loading jobs..." text tha —
 * layout load hote hi jump kar jata tha.
 */
function JobCardSkeleton({ count = 3 }) {
  return (
    <div className="container mx-auto py-10 px-4 space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white p-4 rounded-lg shadow-md flex items-center gap-4 animate-fadeInUp stagger"
          style={{ "--i": i }}
        >
          <div className="w-20 h-20 rounded skeleton animate-shimmer shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="h-4 w-1/3 rounded skeleton animate-shimmer" />
            <div className="h-3 w-2/3 rounded skeleton animate-shimmer" />
            <div className="h-3 w-1/4 rounded skeleton animate-shimmer" />
          </div>
          <div className="h-10 w-28 rounded skeleton animate-shimmer hidden md:block" />
        </div>
      ))}
    </div>
  );
}

export default JobCardSkeleton;
