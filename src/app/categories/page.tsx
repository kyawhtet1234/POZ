
"use client";
import { PageHeader } from "@/components/page-header";
import { CategoryManagement } from "@/components/categories/category-management";

export default function CategoriesPage() {
  return (
    <>
      <PageHeader
        title="Categories"
        description="Add, edit, and manage your product categories."
      />
      <main className="p-4 md:p-6">
        <CategoryManagement />
      </main>
    </>
  );
}
