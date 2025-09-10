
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
import { CategoryForm } from "./category-form";
import type { Category } from "@/lib/types";
import { useCategories } from "@/hooks/use-firestore";
import { useToast } from "@/hooks/use-toast";

export function CategoryManagement() {
  const { data: categories, addData: addCategory, updateData: updateCategory, deleteData: deleteCategory } = useCategories();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const { toast } = useToast();

  const handleAdd = () => {
    setEditingCategory(null);
    setDialogOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setDialogOpen(true);
  };

  const handleDelete = async (categoryId: string) => {
    try {
      await deleteCategory(categoryId);
      toast({
          title: "Category Deleted",
          description: "The category has been successfully deleted.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error Deleting",
        description: "Failed to delete the category.",
      });
    }
  };

  const handleFormSubmit = async (values: Omit<Category, 'id'>) => {
    try {
        if (editingCategory) {
            await updateCategory(editingCategory.id, values);
            toast({
                title: "Category Updated",
                description: "The category has been successfully updated.",
            });
        } else {
            await addCategory(values);
            toast({
                title: "Category Added",
                description: "A new category has been successfully added.",
            });
        }
        setDialogOpen(false);
        setEditingCategory(null);
    } catch (error) {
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
          <PlusCircle className="mr-2 size-4" /> Add Category
        </Button>
      </div>
      <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
        if (!isOpen) setEditingCategory(null);
        setDialogOpen(isOpen);
      }}>
        <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editingCategory ? "Edit Category" : "Add New Category"}
          </DialogTitle>
        </DialogHeader>
        <CategoryForm
          category={editingCategory}
          onSubmit={handleFormSubmit}
        />
      </DialogContent>
      </Dialog>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell>{category.name}</TableCell>
                <TableCell>{category.description}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(category)}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(category.id)}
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
