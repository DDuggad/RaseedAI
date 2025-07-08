'use client';

import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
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
import type { LineItem, Receipt } from '@/types';
import { Separator } from './ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { PlusCircle, Trash2 } from 'lucide-react';

interface ReceiptDisplayProps {
  receipt: Receipt;
  isEditable?: boolean;
  onUpdate?: (updatedReceipt: Receipt) => void;
}

export function ReceiptDisplay({ receipt, isEditable = false, onUpdate = () => {} }: ReceiptDisplayProps) {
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
  
  const handleFieldChange = (field: keyof Omit<Receipt, 'lineItems' | 'total' | 'id' | 'imageDataUri'>, value: string) => {
    onUpdate({ ...receipt, [field]: value });
  };
  
  const handleLineItemChange = (index: number, field: keyof LineItem, value: string) => {
    const updatedLineItems = [...receipt.lineItems];
    const currentItem = { ...updatedLineItems[index] };

    if (field === 'description') {
        currentItem.description = value;
    } else {
        const numericValue = value === '' ? 0 : parseFloat(value);
        // Only update if it's a valid non-negative number
        if (!isNaN(numericValue) && numericValue >= 0) {
            currentItem[field] = numericValue;
        }
    }

    updatedLineItems[index] = currentItem;
    
    const newTotal = updatedLineItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    onUpdate({
      ...receipt,
      lineItems: updatedLineItems,
      total: newTotal,
    });
  };

  const addLineItem = () => {
    const updatedLineItems = [
      ...receipt.lineItems,
      { description: '', quantity: 1, price: 0 },
    ];
    const newTotal = updatedLineItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    onUpdate({ ...receipt, lineItems: updatedLineItems, total: newTotal });
  };

  const removeLineItem = (index: number) => {
    const updatedLineItems = receipt.lineItems.filter((_, i) => i !== index);
    const newTotal = updatedLineItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    onUpdate({
      ...receipt,
      lineItems: updatedLineItems,
      total: newTotal,
    });
  };

  return (
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-3">
        <div className="md:col-span-2">
          <CardHeader>
            <div className="grid gap-4">
              {isEditable ? (
                <div className="space-y-1.5">
                  <Label htmlFor="merchantName">Merchant Name</Label>
                  <Input
                    id="merchantName"
                    value={receipt.merchantName}
                    onChange={(e) => handleFieldChange('merchantName', e.target.value)}
                  />
                </div>
              ) : (
                <CardTitle className="font-headline">{receipt.merchantName}</CardTitle>
              )}
              {isEditable ? (
                <div className="space-y-1.5">
                  <Label htmlFor="transactionDate">Transaction Date</Label>
                  <Input
                    id="transactionDate"
                    value={receipt.date}
                    onChange={(e) => handleFieldChange('date', e.target.value)}
                  />
                </div>
              ) : (
                <CardDescription>Transaction Date: {receipt.date}</CardDescription>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-center w-28">Qty</TableHead>
                  <TableHead className="text-right w-32">Price (₹)</TableHead>
                  <TableHead className="text-right w-32">Total (₹)</TableHead>
                  {isEditable && <TableHead className="w-12 px-2"></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipt.lineItems.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      {isEditable ? (
                        <Input value={item.description} onChange={e => handleLineItemChange(index, 'description', e.target.value)} />
                      ) : (
                        item.description
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditable ? (
                        <Input type="number" value={item.quantity} onChange={e => handleLineItemChange(index, 'quantity', e.target.value)} className="text-center" min="0" />
                      ) : (
                        <div className="text-center">{item.quantity}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditable ? (
                        <Input type="number" value={item.price} onChange={e => handleLineItemChange(index, 'price', e.target.value)} className="text-right" min="0" step="0.01"/>
                      ) : (
                        <div className="text-right">₹{item.price.toFixed(2)}</div>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-semibold">₹{(item.price * item.quantity).toFixed(2)}</TableCell>
                    {isEditable && (
                      <TableCell className="px-2">
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => removeLineItem(index)}>
                          <Trash2 className="size-4" />
                          <span className="sr-only">Delete Item</span>
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {isEditable && (
              <Button onClick={addLineItem} variant="outline" size="sm" className="mt-4">
                <PlusCircle className="mr-2 size-4" />
                Add Item
              </Button>
            )}
            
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
              Add to Google Wallet (Simulated)
            </Button>
        </div>
      </div>
    </Card>
  );
}
