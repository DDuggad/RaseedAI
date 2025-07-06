'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Receipt } from '@/types';

const STORE_KEY = 'raseed-ai-receipts';

export function useReceiptStore() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(STORE_KEY);
      if (item) {
        setReceipts(JSON.parse(item));
      }
    } catch (error) {
      console.error('Failed to load receipts from local storage', error);
      setReceipts([]);
    }
    setIsInitialized(true);
  }, []);

  const addReceipt = useCallback((receipt: Receipt) => {
    try {
      const updatedReceipts = [...receipts, receipt];
      setReceipts(updatedReceipts);
      window.localStorage.setItem(STORE_KEY, JSON.stringify(updatedReceipts));
    } catch (error) {
      console.error('Failed to save receipt to local storage', error);
    }
  }, [receipts]);

  return { receipts, addReceipt, isInitialized };
}
