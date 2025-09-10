
"use client";

import { PageHeader } from "@/components/page-header";
import { TransferForm } from "@/components/transfers/transfer-form";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Transfer } from "@/lib/types";
import { format } from "date-fns";
import { useTransfers } from "@/hooks/use-firestore";

export default function TransfersPage() {
  const { data: transfers, addData: addTransfer } = useTransfers();

  const handleNewTransfer = (transfer: Omit<Transfer, "id" | "date">) => {
    const newTransfer: Omit<Transfer, "id"> = {
      ...transfer,
      date: new Date().toISOString(),
    };
    addTransfer(newTransfer as any);
  };

  return (
    <>
      <PageHeader
        title="Stock Transfer"
        description="Move items from one store to another."
      />
      <main className="p-4 md:p-6 space-y-6">
        <Card className="max-w-4xl mx-auto">
          <CardContent className="p-6">
            <TransferForm onTransfer={handleNewTransfer} />
          </CardContent>
        </Card>

        <Card className="max-w-4xl mx-auto">
            <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">Transfer History</h2>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>From</TableHead>
                            <TableHead>To</TableHead>
                            <TableHead>Items</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {transfers.map((transfer) => (
                            <TableRow key={transfer.id}>
                                <TableCell>{format(new Date(transfer.date), "PPP p")}</TableCell>
                                <TableCell>{transfer.fromStore}</TableCell>
                                <TableCell>{transfer.toStore}</TableCell>
                                <TableCell>
                                    <ul className="list-disc pl-4">
                                        {transfer.items.map(item => (
                                            <li key={item.sku}>{item.name} (Qty: {item.quantity})</li>
                                        ))}
                                    </ul>
                                </TableCell>
                            </TableRow>
                        ))}
                         {transfers.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center">No transfers yet.</TableCell>
                            </TableRow>
                         )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </main>
    </>
  );
}
