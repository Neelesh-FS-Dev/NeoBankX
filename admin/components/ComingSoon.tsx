export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="p-8">
      <h1 className="mb-1 text-2xl font-bold">{title}</h1>
      <p className="text-sm text-slate-500">
        Specified in <code className="rounded bg-slate-100 px-1">docs/07-admin-dashboard.md</code> — built in a later phase.
      </p>
      <div className="mt-8 flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-300 text-slate-400">
        {title} module coming soon
      </div>
    </div>
  );
}
