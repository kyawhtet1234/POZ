"use client";

import { useState } from "react";
import { generateReportAction } from "@/app/actions/generate-report";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, Clipboard } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export function ReportGenerator() {
  const [report, setReport] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGenerateReport = async () => {
    setLoading(true);
    setReport(null);
    setError(null);
    try {
      const result = await generateReportAction();
      if (result.error) {
        setError(result.error);
      } else if (result.report) {
        setReport(result.report);
      }
    } catch (e) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if(report) {
        navigator.clipboard.writeText(report);
        toast({
            title: "Copied to clipboard!",
        })
    }
  }

  return (
    <div className="space-y-6">
       <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bot className="mr-2" />
              AI-Powered Sales Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
                Automatically analyze all your sales data from the cloud and generate a report on key trends, top-performing products, and more.
            </p>
            <Button onClick={handleGenerateReport} disabled={loading}>
              {loading ? "Analyzing Data..." : "Generate Insights"}
              <Bot className="ml-2 size-4" />
            </Button>
          </CardContent>
        </Card>
      

      {loading && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bot className="mr-2" />
              Generating Report...
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </CardContent>
        </Card>
      )}
      {error && <p className="text-destructive">{error}</p>}
      {report && (
        <Card className="bg-secondary/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center">
              <Bot className="mr-2" />
              AI Generated Report
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCopy}
            >
              <Clipboard className="size-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
              {report}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
