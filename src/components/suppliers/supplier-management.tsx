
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
import { SupplierForm } from "./supplier-form";
import type { Supplier } from "@/lib/types";
import { useSuppliers } from "@/hooks/use-firestore";
import { useToast } from "@/hooks/use-toast";

export function SupplierManagement() {
  const { data: suppliers, addData: addSupplier, updateData: updateSupplier, deleteData: deleteSupplier } = useSuppliers();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const { toast } = useToast();

  const handleAdd = () => {
    setEditingSupplier(null);
    setDialogOpen(true);
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setDialogOpen(true);
  };

  const handleDelete = async (supplierId: string) => {
    try {
      await deleteSupplier(supplierId);
      toast({
          title: "Supplier Deleted",
          description: "The supplier has been successfully deleted.",
      });
    } catch (e) {
      toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to delete supplier.",
      });
    }
  };

  const handleFormSubmit = async (supplier: Omit<Supplier, 'id'>) => {
    try {
        if (editingSupplier) {
            await updateSupplier(editingSupplier.id, supplier);
            toast({
                title: "Supplier Updated",
                description: "The supplier has been successfully updated.",
            });
        } else {
            await addSupplier(supplier);
            toast({
                title: "Supplier Added",
                description: "A new supplier has been successfully added.",
            });
        }
        setDialogOpen(false);
        setEditingSupplier(null);
    } catch (e) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "An unexpected error occurred while saving.",
        });
    }
  };

  return (
    <Card>
      <div className="p-4 border-b">
        <Button onClick={handleAdd}>
          <PlusCircle className="mr-2 size-4" /> Add Supplier
        </Button>
      </div>
      <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
          if (!isOpen) setEditingSupplier(null);
          setDialogOpen(isOpen);
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingSupplier ? "Edit Supplier" : "Add New Supplier"}
            </DialogTitle>
          </DialogHeader>
          <SupplierForm
            supplier={editingSupplier}
            onSubmit={handleFormSubmit}
          />
        </DialogContent>
      </Dialog>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact Person</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliers.map((supplier) => (
              <TableRow key={supplier.id}>
                <TableCell>{supplier.name}</TableCell>
                <TableCell>{supplier.contactPerson}</TableCell>
                <TableCell>{supplier.phone}</TableCell>
                <TableCell>{supplier.email}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(supplier)}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(supplier.id)}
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
