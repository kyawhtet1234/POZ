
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
import { StoreForm } from "./store-form";
import type { Store } from "@/lib/types";
import { useStores } from "@/hooks/use-firestore";
import { useToast } from "@/hooks/use-toast";

export function StoreManagement() {
  const { data: stores, addData: addStore, updateData: updateStore, deleteData: deleteStore } = useStores();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const { toast } = useToast();

  const handleAdd = () => {
    setEditingStore(null);
    setDialogOpen(true);
  };

  const handleEdit = (store: Store) => {
    setEditingStore(store);
    setDialogOpen(true);
  };

  const handleDelete = async (storeId: string) => {
    try {
      await deleteStore(storeId);
       toast({
          title: "Store Deleted",
          description: "The store has been successfully deleted.",
      });
    } catch(e) {
       toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to delete store.",
      });
    }
  };

  const handleFormSubmit = async (store: Omit<Store, 'id'>) => {
    try {
        if (editingStore) {
            await updateStore(editingStore.id, store);
            toast({
                title: "Store Updated",
                description: "The store has been successfully updated.",
            });
        } else {
            await addStore(store);
            toast({
                title: "Store Added",
                description: "A new store has been successfully added.",
            });
        }
        setDialogOpen(false);
        setEditingStore(null);
    } catch(e) {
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
          <PlusCircle className="mr-2 size-4" /> Add Store
        </Button>
      </div>
      <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
        if (!isOpen) setEditingStore(null);
        setDialogOpen(isOpen);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingStore ? "Edit Store" : "Add New Store"}
            </DialogTitle>
          </DialogHeader>
          <StoreForm
            store={editingStore}
            onSubmit={handleFormSubmit}
          />
        </DialogContent>
      </Dialog>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Manager</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stores.map((store) => (
              <TableRow key={store.id}>
                <TableCell>{store.name}</TableCell>
                <TableCell>{store.location}</TableCell>
                <TableCell>{store.manager}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(store)}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(store.id)}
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
