'use client';
import { ReactNode } from 'react';
import { OverviewChart } from '@/components/OverviewChart';
import { Card } from '@/components/ui';
import { useOverview } from '@/lib/hooks';
import { formatCompact } from '@/lib/utils';

function Kpi({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <Card>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </Card>
  );
}

export default function OverviewPage() {
  const { data, isLoading, isError, error } = useOverview();

  return (
    <div className="p-8">
      <h1 className="mb-1 text-2xl font-bold">Platform overview</h1>
      <p className="mb-6 text-sm text-slate-500">Key metrics across the NeoBank X platform (demo data).</p>

      {isLoading && <p className="text-slate-400">Loading metrics…</p>}
      {isError && <p className="text-red-600">Failed to load: {(error as Error).message}</p>}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Kpi label="Total deposits" value={formatCompact(data.totalDeposits)} />
            <Kpi label="Total withdrawals" value={formatCompact(data.totalWithdrawals)} />
            <Kpi label="Revenue (interest)" value={formatCompact(data.revenue)} />
            <Kpi label="Active users (30d)" value={data.activeUsers} sub={`${data.counts.totalUsers} customers`} />
            <Kpi label="Loan volume" value={formatCompact(data.loanVolume)} />
            <Kpi label="Investment AUM" value={formatCompact(data.investmentVolume)} />
            <Kpi label="Open fraud alerts" value={data.fraudAlerts.open} sub={`${data.fraudAlerts.total} total`} />
            <Kpi label="KYC success rate" value={`${data.kycSuccessRate}%`} />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <p className="mb-4 text-sm font-semibold text-slate-700">Deposits vs withdrawals vs revenue</p>
              <OverviewChart
                data={[
                  { name: 'Deposits', value: data.totalDeposits },
                  { name: 'Withdrawals', value: data.totalWithdrawals },
                  { name: 'Revenue', value: data.revenue },
                ]}
              />
            </Card>
            <Card>
              <p className="mb-4 text-sm font-semibold text-slate-700">Portfolio counts</p>
              <ul className="space-y-3 text-sm">
                <li className="flex justify-between"><span className="text-slate-500">Accounts</span><span className="font-semibold">{data.counts.totalAccounts}</span></li>
                <li className="flex justify-between"><span className="text-slate-500">Transactions</span><span className="font-semibold">{data.counts.totalTransactions.toLocaleString('en-IN')}</span></li>
                <li className="flex justify-between"><span className="text-slate-500">Cards</span><span className="font-semibold">{data.counts.totalCards}</span></li>
                <li className="flex justify-between"><span className="text-slate-500">Customers</span><span className="font-semibold">{data.counts.totalUsers}</span></li>
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
