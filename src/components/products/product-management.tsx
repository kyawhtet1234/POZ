
"use client";

import { useState, useMemo, useCallback } from "react";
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
} from "@/components/ui/dialog";
import { PlusCircle, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card } from "@/components/ui/card";
import { ProductForm } from "./product-form";
import type { Product, Category, Supplier } from "@/lib/types";
import { useProducts, useCategories, useSuppliers, useStores } from "@/hooks/use-firestore";
import { useToast } from "@/hooks/use-toast";

export function ProductManagement() {
  const { data: products, addData: addProduct, updateData: updateProduct, deleteData: deleteProduct } = useProducts();
  const { data: categories } = useCategories();
  const { data: suppliers } = useSuppliers();
  const { data: stores } = useStores();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { toast } = useToast();

  const handleAdd = () => {
    setEditingProduct(null);
    setDialogOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setDialogOpen(true);
  };

  const handleDelete = async (productId: string) => {
    try {
      await deleteProduct(productId);
      toast({
          title: "Product Deleted",
          description: "The product has been successfully deleted.",
      });
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Error Deleting",
        description: "Failed to delete the product.",
      });
    }
  };

  const handleFormSubmit = async (productData: Omit<Product, 'id' | 'stock'>) => {
    try {
        if (editingProduct) {
            await updateProduct(editingProduct.id, productData);
             toast({
                title: "Product Updated",
                description: "The product has been successfully updated.",
            });
        } else {
            const newStock = stores.reduce((acc, store) => {
                acc[store.id] = 0;
                return acc;
            }, {} as {[storeId: string]: number});
            await addProduct({ ...productData, stock: newStock });
            toast({
                title: "Product Added",
                description: "A new product has been successfully added.",
            });
        }
        setDialogOpen(false);
        setEditingProduct(null);
    } catch (error) {
         toast({
            variant: "destructive",
            title: "Error",
            description: "An unexpected error occurred while saving.",
        });
    }
  };
  
  const dialogContent = useMemo(() => {
    if (!isDialogOpen) return null;
    return (
       <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>
          <ProductForm
            product={editingProduct}
            categories={categories}
            suppliers={suppliers}
            onSubmit={handleFormSubmit}
          />
        </DialogContent>
    )
  }, [isDialogOpen, editingProduct, categories, suppliers, handleFormSubmit]);
  
  const getTotalStock = (stock: {[storeId: string]: number}) => {
    if (!stock) return 0;
    return Object.values(stock).reduce((sum, qty) => sum + qty, 0);
  }

  return (
    <Card>
      <div className="p-4 border-b">
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 size-4" /> Add Product
        </Button>
      </div>
      <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
          if (!isOpen) setEditingProduct(null);
          setDialogOpen(isOpen);
      }}>
        {dialogContent}
      </Dialog>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead>Total Stock</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.sku}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>{product.price.toLocaleString()} MMK</TableCell>
                <TableCell>{product.cost.toLocaleString()} MMK</TableCell>
                <TableCell>{getTotalStock(product.stock)}</TableCell>
                <TableCell>{product.supplier}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(product)}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
