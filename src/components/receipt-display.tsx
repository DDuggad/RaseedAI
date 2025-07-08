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
    console.log('Wallet pass data:', {
      merchant_name: receipt.merchantName,
      total_amount: `₹${receipt.total.toFixed(2)}`,
      transaction_date: receipt.date,
    });
    toast({
      title: 'Added to Google Wallet (Simulated)',
      description: `Data for ${receipt.merchantName} prepared.`,
    });
  };

  return (
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-3">
        <div className="md:col-span-2">
          <CardHeader>
            <CardTitle className="font-headline">{receipt.merchantName}</CardTitle>
            <CardDescription>Transaction Date: {receipt.date}</CardDescription>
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
            <Button onClick={handleAddToWallet} className="w-full mt-4 bg-black text-white hover:bg-black/90 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 48 48" fill="none"><path d="M37.288 15.3626L10.3291 15.3625C8.94165 15.3625 7.82422 16.5293 7.82422 17.9149L7.82422 30.0849C7.82422 31.4705 8.94165 32.6373 10.3291 32.6373H37.288C38.6755 32.6373 39.7929 31.4705 39.7929 30.0849V17.9149C39.7929 16.5293 38.6755 15.3626 37.288 15.3626Z" fill="#FFC107"></path><path d="M40.1768 24C40.1768 32.2843 33.4611 39 25.1768 39C25.1768 39 25.1768 39 25.1768 39C16.8925 39 10.1768 32.2843 10.1768 24" fill="#FFC107"></path><path d="M24 22.0287C26.7614 22.0287 29 19.7901 29 17.0287C29 14.2672 26.7614 12.0287 24 12.0287C21.2386 12.0287 19 14.2672 19 17.0287C19 19.7901 21.2386 22.0287 24 22.0287Z" fill="#3F51B5"></path><path d="M40.1768 24C40.1768 15.7157 33.4611 9 25.1768 9C25.1768 9 25.1768 9 25.1768 9C16.8925 9 10.1768 15.7157 10.1768 24" fill="#4CAF50"></path><path d="M37.288 15.3626L10.3291 15.3625C8.94165 15.3625 7.82422 16.5293 7.82422 17.9149V24H39.7929V17.9149C39.7929 16.5293 38.6755 15.3626 37.288 15.3626Z" fill="#2196F3"></path><path d="M37.288 32.6373L10.3291 32.6373C8.94165 32.6373 7.82422 31.4705 7.82422 30.0849V24H39.7929V30.0849C39.7929 31.4705 38.6755 32.6373 37.288 32.6373Z" fill="#F44336"></path></svg>
              Add to Google Wallet
            </Button>
        </div>
      </div>
    </Card>
  );
}
