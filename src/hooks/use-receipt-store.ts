import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Receipt } from '@/types';

type ScannableReceipt = Omit<Receipt, 'id' | 'userId'>;

interface ReceiptState {
  receipts: Receipt[];
  addReceipt: (receipt: ScannableReceipt) => void;
  deleteReceipt: (receiptId: string) => void;
}

export const useReceiptStore = create<ReceiptState>()(
  persist(
    (set) => ({
      receipts: [],
      addReceipt: (receipt) => {
        const newReceipt: Receipt = {
          ...receipt,
          id: `local-${Date.now()}`, // Use timestamp for a simple unique ID
          userId: 'local', // Not tied to a real user
        };
        set((state) => ({
          receipts: [newReceipt, ...state.receipts],
        }));
      },
      deleteReceipt: (receiptId) => {
        set((state) => ({
          receipts: state.receipts.filter((r) => r.id !== receiptId),
        }));
      },
    }),
    {
      name: 'receipt-storage', 
    }
  )
);
