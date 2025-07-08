'use client';

import { useFirestoreReceipts } from '@/hooks/use-firestore-receipts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from './ui/button';
import { ReceiptDisplay } from './receipt-display';
import { Skeleton } from './ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { FileQuestion, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Receipt } from '@/types';

export function SpendingOverview() {
  const { receipts, deleteReceipt, isLoading } = useFirestoreReceipts();
  const { toast } = useToast();

  const handleDelete = (receipt: Receipt) => {
    deleteReceipt(receipt).then(() => {
      toast({
        title: 'Receipt Deleted',
        description: 'The receipt has been successfully removed.',
      });
    }).catch(error => {
      console.error("Failed to delete receipt", error);
      toast({
        variant: 'destructive',
        title: 'Delete Failed',
        description: 'There was a problem deleting your receipt.',
      });
    });
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
               <Skeleton className="h-8 w-1/3 mb-4" />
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
      {receipts.map((receipt) => (
        <Dialog key={receipt.id}>
          <Card className="flex flex-col">
            <CardHeader className="flex flex-row items-start justify-between">
              <div className="overflow-hidden pr-2">
                <CardTitle className="truncate font-headline">{receipt.merchantName}</CardTitle>
                <CardDescription>{receipt.date}</CardDescription>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive -mt-2 -mr-2 shrink-0">
                    <Trash2 className="size-4" />
                    <span className="sr-only">Delete Receipt</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete this receipt.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(receipt)} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-end">
              <div className="text-3xl font-bold font-headline mb-4">₹{receipt.total.toFixed(2)}</div>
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
