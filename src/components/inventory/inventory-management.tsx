
"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Product, Store } from "@/lib/types";
import { useProducts, useStores } from "@/hooks/use-firestore";

export function InventoryManagement() {
  const { data: products, updateData: updateProduct } = useProducts();
  const { data: stores } = useStores();
  const [selectedStoreId, setSelectedStoreId] = useState("all");
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newStock, setNewStock] = useState(0);
  const { toast } = useToast();

  const handleAdjustStock = (product: Product) => {
    setEditingProduct(product);
    const currentStock = selectedStoreId === 'all' ? 
      Object.values(product.stock).reduce((a,b) => a+b, 0) :
      product.stock[selectedStoreId] ?? 0;
    setNewStock(currentStock);
    setDialogOpen(true);
  };

  const handleStockUpdate = () => {
    if (editingProduct && selectedStoreId !== 'all') {
      const updatedStock = { ...editingProduct.stock, [selectedStoreId]: newStock };
      updateProduct(editingProduct.id, { stock: updatedStock });
      
      const storeName = stores.find(s => s.id === selectedStoreId)?.name;
      toast({
        title: "Stock Updated!",
        description: `Stock for ${editingProduct.name} in ${storeName} has been updated to ${newStock}.`,
      });
    }
    setDialogOpen(false);
    setEditingProduct(null);
  };

  const selectedStore = stores.find(s => s.id === selectedStoreId);

  return (
    <Card>
      <div className="p-4 border-b">
        <Select value={selectedStoreId} onValueChange={setSelectedStoreId}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select a Store" />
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
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Stock for {editingProduct?.name}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="stock" className="text-right">
                New Stock
              </Label>
              <Input
                id="stock"
                type="number"
                value={newStock}
                onChange={(e) => setNewStock(Number(e.target.value))}
                className="col-span-3"
                disabled={selectedStoreId === 'all'}
              />
            </div>
             {selectedStoreId === 'all' && <p className="text-sm text-muted-foreground text-center col-span-4">Select a specific store to adjust stock.</p>}
          </div>
          <DialogFooter>
            <Button onClick={handleStockUpdate} disabled={selectedStoreId === 'all'}>Update Stock</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>
                Store ({selectedStore?.name ?? "All"})
              </TableHead>
              <TableHead>Qty in Stock</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.sku}</TableCell>
                <TableCell>{product.name}</TableCell>
                <TableCell>
                  {selectedStore?.name ?? "All Stores"}
                </TableCell>
                <TableCell>
                  {
                    selectedStoreId === "all"
                      ? Object.values(product.stock).reduce((sum, qty) => sum + qty, 0)
                      : product.stock[selectedStoreId] ?? 0
                  }
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAdjustStock(product)}
                    disabled={selectedStoreId === 'all'}
                  >
                    Adjust Stock
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
