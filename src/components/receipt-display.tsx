'use client';

import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import type { Receipt } from '@/types';
import { Separator } from './ui/separator';
import { useToast } from '@/hooks/use-toast';

interface ReceiptDisplayProps {
  receipt: Receipt;
}

export function ReceiptDisplay({ receipt }: ReceiptDisplayProps) {
  const { toast } = useToast();

  const handleAddToWallet = () => {
    toast({
      title: 'Wallet Pass',
      description: 'Your receipt has been added to Google Wallet (simulated).',
    });
  };

  return (
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-3">
        <div className="md:col-span-2">
          <CardHeader>
            <CardTitle className="font-headline">Receipt Details</CardTitle>
            <CardDescription>Scanned on {receipt.date}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-center w-24">Qty</TableHead>
                  <TableHead className="text-right w-32">Price</TableHead>
                  <TableHead className="text-right w-32">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipt.lineItems.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{item.description}</TableCell>
                    <TableCell className="text-center">{item.quantity}</TableCell>
                    <TableCell className="text-right">₹{item.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-semibold">₹{(item.price * item.quantity).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Separator className="my-4" />
            <div className="flex justify-end">
              <div className="w-full max-w-xs">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>₹{receipt.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </div>
        <div className="md:col-span-1 bg-muted/30 p-4 flex flex-col justify-between order-first md:order-last">
            <div>
              <h3 className="font-headline text-lg font-semibold mb-2">Receipt Image</h3>
              <div className="aspect-w-3 aspect-h-4 rounded-md overflow-hidden ring-1 ring-border">
                <Image
                  src={receipt.imageDataUri}
                  alt="Scanned receipt"
                  width={300}
                  height={400}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <Button onClick={handleAddToWallet} className="w-full mt-4 bg-accent hover:bg-accent/90">
              Add to Wallet (Simulated)
            </Button>
        </div>
      </div>
    </Card>
  );
}
