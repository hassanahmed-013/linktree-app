export default function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-md flex justify-end gap-3 mb-6">
        <div className="skeleton-pulse w-10 h-10 rounded-full" />
        <div className="skeleton-pulse w-10 h-10 rounded-full" />
      </div>

      <div className="w-full max-w-md flex-1 flex flex-col items-center">
        <div className="skeleton-pulse w-24 h-24 rounded-full" />
        <div className="skeleton-pulse w-40 h-6 rounded-lg mt-4" />
        <div className="skeleton-pulse w-56 h-4 rounded-lg mt-3" />

        <div className="flex gap-4 mt-6 mb-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-pulse w-6 h-6 rounded-full" />
          ))}
        </div>

        <div className="w-full space-y-4 mt-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-pulse w-full h-14 rounded-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
