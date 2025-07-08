'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/providers/auth-provider';
import type { Receipt } from '@/types';
import { useToast } from './use-toast';

type ScannableReceipt = Omit<Receipt, 'id' | 'userId'>;
type FirestoreReceipt = Omit<Receipt, 'id' | 'date'> & {
  id: string;
  createdAt: Timestamp;
  date: string;
};


export function useFirestoreReceipts() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setReceipts([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const receiptsCol = collection(db, 'receipts');
    // Temporarily removing `orderBy` to diagnose permission/indexing issue
    const q = query(
      receiptsCol,
      where('userId', '==', user.uid)
      // orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const receiptsData: Receipt[] = querySnapshot.docs.map((doc) => {
          const data = doc.data() as FirestoreReceipt;
          // The date from the receipt is a string 'YYYY-MM-DD'.
          // The `createdAt` is a server timestamp for ordering.
          // The receipt type expects `date` to be the transaction date string.
          return {
            ...data,
            id: doc.id,
            date: data.date, // This was the user-edited/scanned date
          };
        });
        setReceipts(receiptsData);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching receipts:', error);
        toast({
          variant: 'destructive',
          title: 'Error Fetching Receipts',
          description: 'Could not load your saved receipts. Please check your Firestore security rules.',
        });
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, toast]);

  const addReceipt = useCallback(async (receiptData: ScannableReceipt) => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to save a receipt.',
      });
      return;
    }

    try {
      await addDoc(collection(db, 'receipts'), {
        ...receiptData,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'Receipt Saved!',
        description: 'Your receipt has been saved to your account.',
      });
    } catch (error) {
      console.error('Error adding receipt:', error);
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: 'There was an error saving your receipt. Please check your Firestore security rules.',
      });
       throw error; // re-throw to be caught in component
    }
  }, [user, toast]);

  const deleteReceipt = useCallback(async (receiptId: string) => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You must be logged in to delete a receipt.',
      });
      return;
    }
    
    try {
      await deleteDoc(doc(db, 'receipts', receiptId));
      toast({
        title: 'Receipt Deleted',
        description: 'The receipt has been removed from your account.',
      });
    } catch (error) {
        console.error('Error deleting receipt:', error);
        toast({
            variant: 'destructive',
            title: 'Delete Failed',
            description: 'Could not delete the receipt. Please check your Firestore security rules.',
        });
    }
  }, [user, toast]);

  return { receipts, isLoading, addReceipt, deleteReceipt };
}
