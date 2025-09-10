"use server";

import { generateSalesReport } from "@/ai/flows/generate-sales-report";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import type { Sale } from "@/lib/types";

export async function generateReportAction() {
  try {
    const salesRef = collection(db, "sales");
    const salesSnapshot = await getDocs(salesRef);
    const salesData = salesSnapshot.docs.map(doc => ({...doc.data(), id: doc.id})) as Sale[];

    if (salesData.length === 0) {
      return { report: "No sales data available to generate a report." };
    }
    
    // Convert the data to a string format for the AI prompt
    const transactionData = salesData.map(sale => 
        `Sale ID: ${sale.id}, Date: ${sale.date}, Store: ${sale.storeName}, Total: ${sale.totalPrice}, Items: ${sale.items.map(i => `${i.productName} (x${i.quantity})`).join(', ')}`
    ).join('; ');


    const output = await generateSalesReport({ transactionData });
    return { report: output.report };
  } catch (error) {
    console.error("Error generating sales report:", error);
    return { error: "Failed to generate AI report. Please try again." };
  }
}
