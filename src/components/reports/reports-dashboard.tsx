"use client";

import { useState, useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X } from "lucide-react";
import type { Product, Sale, Store, SaleItem } from "@/lib/types";
import { useProducts, useSales, useStores } from "@/hooks/use-firestore";
import { ReportGenerator } from "./report-generator";

export function ReportsDashboard() {
  const { data: products } = useProducts();
  const { data: sales } = useSales();
  const { data: stores } = useStores();
  const [selectedStore, setSelectedStore] = useState("all");
  const [selectedPeriod, setSelectedPeriod] = useState("daily");
  const [isLowStockVisible, setLowStockVisible] = useState(true);

  const lowStockProducts = useMemo(
    () => {
        return products.filter(p => Object.values(p.stock).some(s => s <=10));
    },
    [products]
  );

  const filteredSales = useMemo(() => {
    let periodSales = sales; // Placeholder for actual date filtering
    if (selectedStore === "all") {
      return periodSales;
    }
    const store = stores.find(s => s.id === selectedStore);
    return periodSales.filter((s) => s.storeName === store?.name);
  }, [sales, selectedStore, stores]);

  const totalSales = useMemo(
    () =>
      filteredSales.reduce((acc, sale) => acc + sale.totalPrice, 0),
    [filteredSales]
  );
  
  const totalProfit = useMemo(() => {
    return filteredSales.reduce((acc, sale) => {
        const saleProfit = sale.items.reduce((itemAcc, item) => {
            const product = products.find(p => p.sku === item.sku);
            if(product) {
                return itemAcc + (item.sellPrice - product.cost) * item.quantity;
            }
            return itemAcc;
        }, 0);
        return acc + saleProfit;
    }, 0)
  }, [filteredSales, products]);


  return (
    <div className="space-y-6">
       <div className="grid gap-6 lg:grid-cols-2">
            <ReportGenerator />
            {isLowStockVisible && lowStockProducts.length > 0 && (
                <Alert variant="destructive" className="self-start">
                <AlertTriangle className="h-4 w-4" />
                <div className="flex justify-between items-start">
                    <div>
                    <AlertTitle>Low Stock Alert!</AlertTitle>
                    <AlertDescription>
                        The following products are running low:{" "}
                        {lowStockProducts.map((p) => p.name).join(", ")}.
                    </AlertDescription>
                    </div>
                    <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => setLowStockVisible(false)}
                    >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Dismiss</span>
                    </Button>
                </div>
                </Alert>
            )}
       </div>


      <Card>
        <CardHeader>
          <CardTitle>Sales & Profit Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4">
            <Select value={selectedStore} onValueChange={setSelectedStore}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Store" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stores</SelectItem>
                {stores.map((store) => (
                  <SelectItem key={store.id} value={store.id}>
                    {store.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 md:grid-cols-2 mb-6">
             <Card className="p-4">
                <p className="text-sm text-muted-foreground">Total Sales</p>
                <p className="text-2xl font-bold">{totalSales.toLocaleString()} MMK</p>
             </Card>
             <Card className="p-4">
                <p className="text-sm text-muted-foreground">Total Profit</p>
                <p className="text-2xl font-bold">{totalProfit.toLocaleString()} MMK</p>
             </Card>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead className="text-right">Total Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.flatMap((sale) => 
                sale.items.map(item => (
                    <TableRow key={`${sale.id}-${item.sku}`}>
                        <TableCell>{item.productName}</TableCell>
                        <TableCell>{sale.storeName}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell className="text-right">
                            {(item.sellPrice * item.quantity).toLocaleString()} MMK
                        </TableCell>
                    </TableRow>
                ))
              )}
               {filteredSales.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No sales data for the selected period.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
