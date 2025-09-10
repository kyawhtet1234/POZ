
"use client";
import { PageHeader } from "@/components/page-header";
import { ReportsDashboard } from "@/components/reports/reports-dashboard";

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Reports"
        description="View sales, profit, and inventory reports for your business."
      />
      <main className="p-4 md:p-6">
        <ReportsDashboard />
      </main>
    </>
  );
}
