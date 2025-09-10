
"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Sale } from "@/lib/types";
import { format } from "date-fns";

export function SalesDataTable({ data }: { data: Sale[] }) {
  const getProductNames = (sale: Sale) => {
    return sale.items.map(item => `${item.productName} (x${item.quantity})`).join(', ');
  }

  return (
    <div className="w-full">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Products</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Total Price</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length ? (
                data.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">
                      {getProductNames(sale)}
                    </TableCell>
                    <TableCell>{sale.storeName}</TableCell>
                    <TableCell>{sale.totalPrice.toLocaleString()} MMK</TableCell>
                    <TableCell>
                      {format(new Date(sale.date), "PPP p")}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
    </div>
  );
}
