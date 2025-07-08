export interface LineItem {
  description: string;
  quantity: number;
  price: number;
}

export interface Receipt {
  id: string;
  merchantName: string;
  date: string;
  lineItems: LineItem[];
  total: number;
  imageDataUri: string;
}
