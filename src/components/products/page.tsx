

import { PageHeader } from "@/components/page-header";
import { ProductManagement } from "@/components/products/product-management";
import { products, categories, suppliers } from "@/lib/data";

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        title="Products"
        description="Add, edit, and manage your product inventory."
      />
      <main className="p-4 md:p-6">
        <ProductManagement
          initialProducts={products}
          initialCategories={categories}
          initialSuppliers={suppliers}
        />
      </main>
    </>
  );
}
