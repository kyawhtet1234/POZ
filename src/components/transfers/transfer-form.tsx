
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Product, Store, Transfer } from "@/lib/types";
import { useProducts, useStores } from "@/hooks/use-firestore";

const formSchema = z.object({
  fromStore: z.string().min(1, "Please select a source store."),
  toStore: z.string().min(1, "Please select a destination store."),
  items: z.array(z.object({
    sku: z.string().min(1, "SKU is required."),
    name: z.string(),
    quantity: z.coerce.number().min(1, "Quantity must be at least 1."),
  })).min(1, "Please add at least one item."),
}).refine(data => data.fromStore !== data.toStore, {
    message: "Source and destination stores cannot be the same.",
    path: ["toStore"],
});

type TransferFormValues = z.infer<typeof formSchema>;

type TransferFormProps = {
  onTransfer: (transfer: Omit<Transfer, "id" | "date">) => void;
};

export function TransferForm({ onTransfer }: TransferFormProps) {
  const { toast } = useToast();
  const { data: products, updateData: updateProduct } = useProducts();
  const { data: stores } = useStores();

  const form = useForm<TransferFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fromStore: "",
      toStore: "",
      items: [{ sku: "", name: "", quantity: 1 }],
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "items",
  });
  
  const watchedItems = form.watch("items");

  async function onSubmit(data: TransferFormValues) {
    const fromStore = stores.find(s => s.name === data.fromStore);
    const toStore = stores.find(s => s.name === data.toStore);

    if(!fromStore || !toStore) {
        toast({
            variant: "destructive",
            title: "Error!",
            description: "Invalid source or destination store selected.",
        });
        return;
    }

    for (const item of data.items) {
      const product = products.find(p => p.sku === item.sku);
      if (product) {
          const fromStoreStock = product.stock[fromStore.id] ?? 0;
          if (fromStoreStock < item.quantity) {
              toast({
                  variant: "destructive",
                  title: "Insufficient Stock!",
                  description: `Not enough stock for ${item.name} in ${fromStore.name}.`,
              });
              return;
          }
          const toStoreStock = product.stock[toStore.id] ?? 0;
          
          const newStock = {
            ...product.stock,
            [fromStore.id]: fromStoreStock - item.quantity,
            [toStore.id]: toStoreStock + item.quantity
          }
          await updateProduct(product.id, { stock: newStock });
      }
    }


    onTransfer(data);
    toast({
      title: "Transfer Initiated!",
      description: `Stock transfer from ${data.fromStore} to ${data.toStore} has been recorded.`,
    });
    form.reset({
      fromStore: "",
      toStore: "",
      items: [{ sku: "", name: "", quantity: 1 }],
    });
  }

  const handleSkuChange = (index: number, sku: string) => {
    const product = products.find(p => p.sku.toLowerCase() === sku.toLowerCase());
    if (product) {
      update(index, {
        sku: product.sku,
        name: product.name,
        quantity: watchedItems[index].quantity || 1,
      });
    } else {
       update(index, {
        ...watchedItems[index],
        sku,
        name: "Product not found",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="fromStore"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>From Store</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a source store" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {stores.map((s) => (
                        <SelectItem key={s.id} value={s.name}>
                            {s.name}
                        </SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="toStore"
                render={({ field }) => (
                <FormItem>
                    <FormLabel>To Store</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                        <SelectTrigger>
                        <SelectValue placeholder="Select a destination store" />
                        </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {stores.map((s) => (
                        <SelectItem key={s.id} value={s.name}>
                            {s.name}
                        </SelectItem>
                        ))}
                    </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
        </div>
        
        <div className="space-y-4">
          <div className="grid grid-cols-12 gap-2 items-center font-medium text-sm text-muted-foreground px-1">
              <div className="col-span-4">SKU</div>
              <div className="col-span-6">Item Name</div>
              <div className="col-span-1">Qty</div>
              <div className="col-span-1"></div>
          </div>
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
              <FormField
                control={form.control}
                name={`items.${index}.sku`}
                render={({ field }) => (
                  <FormItem className="col-span-4">
                     <FormControl>
                        <Input 
                            placeholder="Enter SKU" 
                            {...field}
                            onChange={(e) => {
                                field.onChange(e.target.value);
                                handleSkuChange(index, e.target.value);
                            }}
                        />
                     </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`items.${index}.name`}
                render={({ field }) => (
                  <FormItem className="col-span-6">
                     <FormControl>
                      <Input placeholder="Item Name" {...field} disabled />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`items.${index}.quantity`}
                render={({ field }) => (
                  <FormItem className="col-span-1">
                    <FormControl>
                      <Input type="number" placeholder="1" {...field} />
                    </FormControl>                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="col-span-1">
                <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)} disabled={fields.length <= 1}>
                    <Trash className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-start">
            <Button
                type="button"
                variant="outline"
                onClick={() => append({ sku: "", name: "", quantity: 1 })}
            >
                <Plus className="mr-2 h-4 w-4" /> Add Item
            </Button>
        </div>
        
        <Button type="submit">Transfer Items</Button>
      </form>
    </Form>
  );
}
