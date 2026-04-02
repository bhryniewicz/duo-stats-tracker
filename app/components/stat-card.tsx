export function StatCard({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string | number;
  className?: string;
}) {
  return (
    <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800 text-center">
      <p className="text-sm text-zinc-400">Check{label}</p>
      <p className={`text-2xl font-bold mt-1 ${className}`}>{value}</p>
    </div>
  );
}
