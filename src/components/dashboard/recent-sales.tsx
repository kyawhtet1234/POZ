
"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSales } from "@/hooks/use-firestore";
import type { Sale } from "@/lib/types";

export function RecentSales() {
  const { data: sales } = useSales();

  return (
    <Card className="lg:col-span-3">
      <CardHeader>
        <CardTitle>Recent Sales</CardTitle>
        <CardDescription>
          {sales.length > 0
            ? `You have ${sales.length} recent sales.`
            : "No sales have been recorded yet."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {sales.length > 0 ? (
          <div className="space-y-8">
            {sales.slice(0, 5).map((sale) => (
              <div key={sale.id} className="flex items-center">
                <Avatar className="h-9 w-9">
                  <AvatarImage
                    data-ai-hint="avatar"
                    src={`https://picsum.photos/40?random=${sale.id}`}
                    alt="Avatar"
                  />
                  <AvatarFallback>
                    {sale.items[0]?.productName.charAt(0) ?? "S"}
                  </AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {sale.items.map((i) => i.productName).join(", ")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Store: {sale.storeName}
                  </p>
                </div>
                <div className="ml-auto font-medium">
                  +{sale.totalPrice.toLocaleString()} MMK
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-muted-foreground">Your recent sales will appear here.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
