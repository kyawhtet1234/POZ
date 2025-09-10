
"use client";
import { PageHeader } from "@/components/page-header";
import { NewSaleForm } from "@/components/sales/new-sale-form";
import { Card, CardContent } from "@/components/ui/card";

export default function NewSalePage() {
  return (
    <>
      <PageHeader
        title="New Sale"
        description="Process a new customer transaction."
      />
      <main className="p-4 md:p-6">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-6">
            <NewSaleForm />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
