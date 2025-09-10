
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
  FormMessage,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Trash, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Product, Store } from "@/lib/types";
import { useProducts, useStores } from "@/hooks/use-firestore";

const formSchema = z.object({
  storeId: z.string().min(1, "Please select a store."),
  items: z.array(z.object({
    sku: z.string().min(1, "SKU is required."),
    name: z.string(),
    quantity: z.coerce.number().min(1, "Quantity must be at least 1."),
    buyPrice: z.coerce.number().min(0, "Price must be non-negative."),
  })).min(1, "Please add at least one item."),
});

type NewPurchaseFormValues = z.infer<typeof formSchema>;

export function NewPurchaseForm() {
  const { toast } = useToast();
  const { data: products, updateData: updateProduct } = useProducts();
  const { data: stores } = useStores();

  const form = useForm<NewPurchaseFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      storeId: "",
      items: [{ sku: "", name: "", quantity: 1, buyPrice: 0 }],
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "items",
  });
  
  const watchedItems = form.watch("items");
  const total = watchedItems.reduce((acc, currentItem) => {
    return acc + (currentItem.buyPrice * currentItem.quantity);
  }, 0);

  function onSubmit(data: NewPurchaseFormValues) {
    data.items.forEach(item => {
        const product = products.find(p => p.sku === item.sku);
        if (product) {
            const currentStock = product.stock[data.storeId] ?? 0;
            const newStock = { ...product.stock, [data.storeId]: currentStock + item.quantity };
            updateProduct(product.id, { stock: newStock });
        }
    });

    const store = stores.find(s => s.id === data.storeId);
    toast({
      title: "Purchase Recorded!",
      description: `Purchase for ${store?.name} recorded for ${data.items.length} item(s) with a total of ${total.toLocaleString()} MMK.`,
    });
    form.reset({
      storeId: data.storeId, // Keep store selected
      items: [{ sku: "", name: "", quantity: 1, buyPrice: 0 }],
    });
  }
  
  const handleSkuChange = (index: number, sku: string) => {
    const product = products.find(p => p.sku.toLowerCase() === sku.toLowerCase());
    if (product) {
      update(index, {
        sku: product.sku,
        name: product.name,
        quantity: watchedItems[index].quantity || 1,
        buyPrice: product.cost,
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
         <FormField
            control={form.control}
            name="storeId"
            render={({ field }) => (
            <FormItem className="max-w-xs">
                <FormLabel>Store</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                <FormControl>
                    <SelectTrigger>
                    <SelectValue placeholder="Select a store" />
                    </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {stores.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                        {s.name}
                    </SelectItem>
                    ))}
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
        />
        <div className="space-y-4">
          <div className="grid grid-cols-12 gap-2 items-center font-medium text-sm text-muted-foreground px-1">
              <div className="col-span-3">SKU</div>
              <div className="col-span-4">Item Name</div>
              <div className="col-span-1">Qty</div>
              <div className="col-span-2">Buy Price</div>
              <div className="col-span-1 text-right">Total</div>
              <div className="col-span-1"></div>
          </div>
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
              <FormField
                control={form.control}
                name={`items.${index}.sku`}
                render={({ field }) => (
                   <FormItem className="col-span-3">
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
                  <FormItem className="col-span-4">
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
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`items.${index}.buyPrice`}
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormControl>
                      <Input type="number" placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <div className="col-span-1 text-right leading-10 text-sm">
                {(watchedItems[index].quantity * watchedItems[index].buyPrice).toLocaleString()}
               </div>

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
                onClick={() => append({ sku: "", name: "", quantity: 1, buyPrice: 0 })}
            >
                <Plus className="mr-2 h-4 w-4" /> Add Item
            </Button>
        </div>
        
        <div className="space-y-4 rounded-lg border bg-card text-card-foreground p-4">
             <div className="flex justify-between items-center text-xl font-bold">
                <span>Total</span>
                <span>{total.toLocaleString()} MMK</span>
            </div>
        </div>


        <Button type="submit">Record Purchase</Button>
      </form>
    </Form>
  );
}
