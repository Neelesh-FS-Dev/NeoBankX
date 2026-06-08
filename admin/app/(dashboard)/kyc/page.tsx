'use client';
import { Badge, Button, Card } from '@/components/ui';
import { useKyc, useKycReview } from '@/lib/hooks';

export default function KycPage() {
  const { data, isLoading, isError, error } = useKyc();
  const review = useKycReview();

  const approve = (id: string) => review.mutate({ id, decision: 'APPROVE' });
  const reject = (id: string) => {
    const reason = typeof window !== 'undefined' ? window.prompt('Rejection reason?') ?? undefined : undefined;
    review.mutate({ id, decision: 'REJECT', reason });
  };

  return (
    <div className="p-8">
      <h1 className="mb-1 text-2xl font-bold">KYC review</h1>
      <p className="mb-6 text-sm text-slate-500">Documents pending verification ({data?.meta.total ?? '—'} in queue).</p>

      <Card className="overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Document</th>
              <th className="px-4 py-3">Number</th>
              <th className="px-4 py-3">Liveness</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading…</td></tr>}
            {isError && <tr><td colSpan={6} className="px-4 py-8 text-center text-red-600">{(error as Error).message}</td></tr>}
            {data?.items.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{r.user.firstName} {r.user.lastName}</div>
                  <div className="text-xs text-slate-400">{r.user.email}</div>
                </td>
                <td className="px-4 py-3 text-slate-600">{r.docType}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{r.docNumber ?? '—'}</td>
                <td className="px-4 py-3 text-slate-600">{r.livenessScore != null ? `${Math.round(r.livenessScore * 100)}%` : '—'}</td>
                <td className="px-4 py-3"><Badge label={r.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button onClick={() => approve(r.id)} className="bg-emerald-600 px-2.5 py-1 text-xs hover:bg-emerald-700">Approve</Button>
                    <Button onClick={() => reject(r.id)} className="bg-red-600 px-2.5 py-1 text-xs hover:bg-red-700">Reject</Button>
                  </div>
                </td>
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Queue is empty 🎉</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
