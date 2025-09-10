import { PageHeader } from '@/components/page-header';
import { StatsCard } from '@/components/dashboard/stats-card';
import { SalesChart } from '@/components/dashboard/sales-chart';
import { RecentSales } from '@/components/dashboard/recent-sales';
import { DollarSign, Package, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Here's a snapshot of your business today." />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <StatsCard
            title="Today's Sale"
            value="1,329,000 MMK"
            icon={DollarSign}
            description="+20.1% from yesterday"
          />
          <StatsCard
            title="Today's Profit"
            value="453,000 MMK"
            icon={TrendingUp}
            description="+18.1% from yesterday"
            accentColor="text-green-500"
          />
          <StatsCard
            title="Best Selling Item (Month)"
            value="Nitro Cold Brew"
            icon={Package}
            description="2,310 units sold"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-7">
          <SalesChart />
          <RecentSales />
        </div>
      </main>
    </>
  );
}
