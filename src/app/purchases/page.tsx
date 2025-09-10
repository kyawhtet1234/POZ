
"use client";
import { PageHeader } from "@/components/page-header";
import { NewPurchaseForm } from "@/components/purchases/new-purchase-form";
import { Card, CardContent } from "@/components/ui/card";

export default function NewPurchasePage() {
  return (
    <>
      <PageHeader
        title="New Purchase"
        description="Record a new purchase of inventory."
      />
      <main className="p-4 md:p-6">
        <Card className="max-w-4xl mx-auto">
          <CardContent className="p-6">
            <NewPurchaseForm />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
