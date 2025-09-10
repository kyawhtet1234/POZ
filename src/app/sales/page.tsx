
"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SalesDataTable } from "@/components/sales/sales-data-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Sale } from "@/lib/types";
import { useSales, useStores } from "@/hooks/use-firestore";

export default function SalesPage() {
    const { data: salesData } = useSales();
    const { data: storesData } = useStores();
    const [selectedStore, setSelectedStore] = useState("all");

    const filteredSales = useMemo(() => {
        if (selectedStore === "all") {
            return salesData;
        }
        const store = storesData.find(s => s.id === selectedStore);
        return salesData.filter((sale) => sale.storeName === store?.name);
    }, [salesData, selectedStore, storesData]);

  return (
    <>
      <PageHeader
        title="Sales Transactions"
        description="View and manage all your sales."
      />
      <main className="p-4 md:p-6">
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle>All Sales</CardTitle>
                    <Select value={selectedStore} onValueChange={setSelectedStore}>
                        <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Select a Store" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Stores</SelectItem>
                            {storesData.map((store) => (
                            <SelectItem key={store.id} value={store.id}>
                                {store.name}
                            </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
          <CardContent className="p-4">
            <SalesDataTable data={filteredSales} />
          </CardContent>
        </Card>
      </main>
    </>
  );
}
