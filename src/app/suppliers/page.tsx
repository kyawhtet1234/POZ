
"use client";
import { PageHeader } from "@/components/page-header";
import { SupplierManagement } from "@/components/suppliers/supplier-management";

export default function SuppliersPage() {
  return (
    <>
      <PageHeader
        title="Suppliers"
        description="Add, edit, and manage your suppliers."
      />
      <main className="p-4 md:p-6">
        <SupplierManagement />
      </main>
    </>
  );
}
