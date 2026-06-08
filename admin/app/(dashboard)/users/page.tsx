'use client';
import { useState } from 'react';
import { Badge, Card, Input } from '@/components/ui';
import { useUsers } from '@/lib/hooks';

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const { data, isLoading, isError, error } = useUsers(search);

  return (
    <div className="p-8">
      <h1 className="mb-1 text-2xl font-bold">Users</h1>
      <p className="mb-6 text-sm text-slate-500">Customer directory ({data?.meta.total ?? '—'} total).</p>

      <div className="mb-4 max-w-sm">
        <Input placeholder="Search name, email or phone…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <Card className="overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Products</th>
              <th className="px-4 py-3">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading…</td></tr>
            )}
            {isError && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-red-600">{(error as Error).message}</td></tr>
            )}
            {data?.items.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{u.firstName} {u.lastName}</td>
                <td className="px-4 py-3 text-slate-600">
                  <div>{u.email}</div>
                  <div className="text-xs text-slate-400">{u.phone}</div>
                </td>
                <td className="px-4 py-3 text-slate-600">{u.city ?? '—'}</td>
                <td className="px-4 py-3"><Badge label={u.status} /></td>
                <td className="px-4 py-3 text-slate-600">
                  {u._count.accounts}a · {u._count.cards}c · {u._count.loans}l
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-20 rounded-full bg-slate-200">
                      <div className="h-1.5 rounded-full bg-brand" style={{ width: `${u.profileCompletion}%` }} />
                    </div>
                    <span className="text-xs text-slate-400">{u.profileCompletion}%</span>
                  </div>
                </td>
              </tr>
            ))}
            {data && data.items.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No users found.</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
