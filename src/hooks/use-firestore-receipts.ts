'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Receipt } from '@/types';
import { useAuth } from '@/components/providers/auth-provider';
import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

export type ReceiptForUpload = Omit<Receipt, 'id' | 'userId' | 'imageUrl'> & { imageDataUri: string };

interface FirestoreReceiptDoc extends Omit<Receipt, 'id' | 'date'> {
    createdAt: Timestamp;
    date: string;
}

export function useFirestoreReceipts() {
  const { user } = useAuth();
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setReceipts([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const receiptsRef = collection(db, 'users', user.uid, 'receipts');
    const q = query(receiptsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const receiptsData = querySnapshot.docs.map((doc) => {
        const data = doc.data() as FirestoreReceiptDoc;
        return {
          ...data,
          id: doc.id,
        } as Receipt;
      });
      setReceipts(receiptsData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching receipts: ", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addReceipt = useCallback(async (receiptData: ReceiptForUpload) => {
    if (!user) throw new Error('User not authenticated');

    const { imageDataUri, ...rest } = receiptData;

    const receiptsRef = collection(db, 'users', user.uid, 'receipts');
    await addDoc(receiptsRef, {
      ...rest,
      userId: user.uid,
      imageUrl: imageDataUri, // Store the data URI directly
      createdAt: serverTimestamp(),
    });
  }, [user]);

  const deleteReceipt = useCallback(async (receipt: Receipt) => {
    if (!user) throw new Error('User not authenticated');
    
    const docRef = doc(db, 'users', user.uid, 'receipts', receipt.id);
    await deleteDoc(docRef);
    // No longer need to delete from Storage
  }, [user]);

  return { receipts, addReceipt, deleteReceipt, isLoading };
}
