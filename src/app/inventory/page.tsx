
"use client";
import { PageHeader } from "@/components/page-header";
import { InventoryManagement } from "@/components/inventory/inventory-management";

export default function InventoryPage() {
  return (
    <>
      <PageHeader
        title="Inventory"
        description="View and manage your product stock levels."
      />
      <main className="p-4 md:p-6">
        <InventoryManagement />
      </main>
    </>
  );
}
