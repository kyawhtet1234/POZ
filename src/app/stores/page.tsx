
"use client";
import { PageHeader } from "@/components/page-header";
import { StoreManagement } from "@/components/stores/store-management";

export default function StoresPage() {
  return (
    <>
      <PageHeader
        title="Stores"
        description="Add, edit, and manage your store locations."
      />
      <main className="p-4 md:p-6">
        <StoreManagement />
      </main>
    </>
  );
}
