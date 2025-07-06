'use client';

import { useReceiptStore } from '@/hooks/use-receipt-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from './ui/button';
import { ReceiptDisplay } from './receipt-display';
import { Skeleton } from './ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { FileQuestion } from 'lucide-react';

export function SpendingOverview() {
  const { receipts, isInitialized } = useReceiptStore();

  if (!isInitialized) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-1/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (receipts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
        <FileQuestion className="w-16 h-16 text-muted-foreground" />
        <h2 className="mt-6 font-headline text-2xl font-semibold">No Receipts Found</h2>
        <p className="mt-2 text-muted-foreground">Start by scanning your first receipt to see it here.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {receipts.slice().reverse().map((receipt) => (
        <Dialog key={receipt.id}>
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle>Receipt</CardTitle>
              <CardDescription>{receipt.date}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-end">
              <div className="text-3xl font-bold font-headline mb-4">${receipt.total.toFixed(2)}</div>
              <DialogTrigger asChild>
                <Button className="w-full">View Details</Button>
              </DialogTrigger>
            </CardContent>
          </Card>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="font-headline">Receipt Details</DialogTitle>
            </DialogHeader>
            <div className="max-h-[80vh] overflow-y-auto p-1">
              <ReceiptDisplay receipt={receipt} />
            </div>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
