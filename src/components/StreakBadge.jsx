
export default function StreakBadge({ label }) {
  if (!label) return null;

  return (
    <div className="mt-3 flex justify-center">
      <span className="animate-pulse rounded-full bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 px-4 py-1.5 text-xs sm:text-sm font-extrabold text-white tracking-wider shadow-lg select-none">
        {label}
      </span>
    </div>
  );
}
