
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
import type { Product, Store, Sale } from "@/lib/types";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useProducts, useStores, useSales } from "@/hooks/use-firestore";

const formSchema = z.object({
  storeId: z.string().min(1, "Please select a store."),
  items: z.array(z.object({
    sku: z.string().min(1, "SKU is required."),
    productName: z.string(),
    sellPrice: z.coerce.number(),
    quantity: z.coerce.number().min(1, "Quantity must be at least 1."),
  })).min(1, "Please add at least one item."),
  discount: z.coerce.number().min(0, "Discount cannot be negative.").optional(),
});

type NewSaleFormValues = z.infer<typeof formSchema>;

export function NewSaleForm() {
  const { toast } = useToast();
  const { data: products, updateData: updateProduct } = useProducts();
  const { data: stores } = useStores();
  const { addData: addSale } = useSales();
  const [discount, setDiscount] = useState(0);

  const form = useForm<NewSaleFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      storeId: "",
      items: [{ sku: "", productName: "", sellPrice: 0, quantity: 1 }],
      discount: 0,
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: "items",
  });
  
  const watchedItems = form.watch("items");

  const subtotal = watchedItems.reduce((acc, currentItem) => {
    return acc + (currentItem.sellPrice * currentItem.quantity);
  }, 0);

  const discountAmount = discount || 0;
  const total = subtotal - discountAmount;

  async function onSubmit(data: NewSaleFormValues) {
    // Update product stock
    for (const item of data.items) {
      const product = products.find(p => p.sku === item.sku);
      if (product) {
          const storeStock = product.stock[data.storeId] ?? 0;
          if (storeStock >= item.quantity) {
              const newStock = { ...product.stock, [data.storeId]: storeStock - item.quantity };
              await updateProduct(product.id, { stock: newStock });
          } else {
              toast({
                  variant: "destructive",
                  title: "Insufficient Stock!",
                  description: `Not enough stock for ${item.productName} in the selected store.`,
              });
              return; // Stop submission
          }
      }
    }


    const store = stores.find(s => s.id === data.storeId);
    if (!store) return; // Should not happen if form is valid

    // Create a new sale record
    const newSale: Omit<Sale, 'id'> = {
        items: data.items.map(item => ({
            sku: item.sku,
            productName: item.productName,
            quantity: item.quantity,
            sellPrice: item.sellPrice
        })),
        storeName: store.name,
        totalPrice: total,
        date: new Date().toISOString(),
    };

    await addSale(newSale);


    toast({
      title: "Sale Processed!",
      description: `Transaction for ${store?.name} completed for ${data.items.length} item(s) with a total of ${total.toLocaleString()} MMK.`,
    });
    form.reset({
        storeId: data.storeId,
        items: [{ sku: "", productName: "", sellPrice: 0, quantity: 1 }],
        discount: 0
    });
    setDiscount(0);
  }

  const handleSkuChange = (index: number, sku: string) => {
    const product = products.find(p => p.sku.toLowerCase() === sku.toLowerCase());
    if (product) {
      update(index, {
        sku: product.sku,
        productName: product.name,
        sellPrice: product.price,
        quantity: watchedItems[index].quantity || 1,
      });
    } else {
       update(index, {
        ...watchedItems[index],
        sku,
        productName: "Product not found",
        sellPrice: 0,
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
                    <SelectValue placeholder="Select a store for this sale" />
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
              <div className="col-span-4">Product Name</div>
              <div className="col-span-2">Sell Price</div>
              <div className="col-span-1">Qty</div>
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
                name={`items.${index}.productName`}
                render={({ field }) => (
                  <FormItem className="col-span-4">
                     <FormControl>
                      <Input placeholder="Product Name" {...field} disabled />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name={`items.${index}.sellPrice`}
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormControl>
                      <Input type="number" placeholder="0" {...field} />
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

              <div className="col-span-1 text-right leading-10 text-sm">
                {(watchedItems[index].quantity * watchedItems[index].sellPrice).toLocaleString()}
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
                onClick={() => append({ sku: "", productName: "", sellPrice: 0, quantity: 1 })}
            >
                <Plus className="mr-2 h-4 w-4" /> Add Item
            </Button>
        </div>
        
        <div className="space-y-4 rounded-lg border bg-card text-card-foreground p-4">
            <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{subtotal.toLocaleString()} MMK</span>
            </div>
            <div className="flex items-center gap-2">
                <FormLabel htmlFor="discount" className="text-muted-foreground flex-shrink-0">Discount Amount</FormLabel>
                <div className="relative w-full">
                    <Input 
                        id="discount"
                        type="number"
                        placeholder="0"
                        value={discount}
                        onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                    />
                </div>
            </div>
            <div className={cn("flex justify-between items-center", discount > 0 && "text-destructive")}>
                <span className="text-muted-foreground">Discount</span>
                <span>-{discountAmount.toLocaleString()} MMK</span>
            </div>
            <hr />
             <div className="flex justify-between items-center text-xl font-bold">
                <span>Total</span>
                <span>{total.toLocaleString()} MMK</span>
            </div>
        </div>


        <Button type="submit">Process Sale</Button>
      </form>
    </Form>
  );
}
