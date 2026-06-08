'use client';
import { useState } from 'react';
import { Badge, Button, Card } from '@/components/ui';
import { useFraud, useFraudTriage } from '@/lib/hooks';
import { formatINR } from '@/lib/utils';
import type { TriageAction } from '@/lib/types';

const STATUS_FILTERS = ['', 'OPEN', 'INVESTIGATING', 'CONFIRMED', 'FALSE_POSITIVE', 'RESOLVED'];

export default function FraudPage() {
  const [status, setStatus] = useState('');
  const { data, isLoading, isError, error } = useFraud(status || undefined);
  const triage = useFraudTriage();

  const act = (id: string, action: TriageAction) => triage.mutate({ id, action });

  return (
    <div className="p-8">
      <h1 className="mb-1 text-2xl font-bold">Fraud monitoring</h1>
      <p className="mb-6 text-sm text-slate-500">Alerts sorted by risk score ({data?.meta.total ?? '—'} total).</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s || 'all'}
            onClick={() => setStatus(s)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              status === s ? 'bg-brand text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {s ? s.replace('_', ' ') : 'All'}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Rule</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Txn</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading…</td></tr>}
            {isError && <tr><td colSpan={7} className="px-4 py-8 text-center text-red-600">{(error as Error).message}</td></tr>}
            {data?.items.map((a) => (
              <tr key={a.id} className="align-top hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{a.user.firstName} {a.user.lastName}</div>
                  <div className="text-xs text-slate-400">{a.user.email}</div>
                </td>
                <td className="px-4 py-3 text-slate-600">{a.rule.replace(/_/g, ' ')}</td>
                <td className="px-4 py-3"><Badge label={a.riskLevel} /></td>
                <td className="px-4 py-3 font-semibold">{a.riskScore}</td>
                <td className="px-4 py-3 text-slate-600">{a.transaction ? formatINR(a.transaction.amount) : '—'}</td>
                <td className="px-4 py-3"><Badge label={a.status} /></td>
                <td className="px-4 py-3">
                  {['CONFIRMED', 'FALSE_POSITIVE', 'RESOLVED'].includes(a.status) ? (
                    <span className="text-xs text-slate-400">Closed</span>
                  ) : (
                    <div className="flex justify-end gap-2">
                      <Button onClick={() => act(a.id, 'CONFIRM')} className="bg-red-600 px-2.5 py-1 text-xs hover:bg-red-700">Confirm</Button>
                      <Button onClick={() => act(a.id, 'FALSE_POSITIVE')} className="bg-slate-500 px-2.5 py-1 text-xs hover:bg-slate-600">False +</Button>
                      <Button onClick={() => act(a.id, 'RESOLVE')} className="bg-emerald-600 px-2.5 py-1 text-xs hover:bg-emerald-700">Resolve</Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No alerts.</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
