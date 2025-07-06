'use client';

import { ReceiptScanner } from '@/components/receipt-scanner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-semibold">Scan Receipt</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Upload a new receipt</CardTitle>
        </CardHeader>
        <CardContent>
          <ReceiptScanner />
        </CardContent>
      </Card>
    </div>
  );
}
