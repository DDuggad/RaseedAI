'use client';

import { useState, useCallback } from 'react';
import { UploadCloud, LoaderCircle, AlertCircle, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { extractLineItems } from '@/ai/flows/extract-line-items';
import { ReceiptDisplay } from './receipt-display';
import { useFirestoreReceipts, type ReceiptForUpload } from '@/hooks/use-firestore-receipts';
import { Button } from './ui/button';
import type { Receipt } from '@/types';

type ScanState = 'idle' | 'scanning' | 'success' | 'error';
type ScannableReceipt = Omit<Receipt, 'id' | 'userId'>;

export function ReceiptScanner() {
  const { toast } = useToast();
  const { addReceipt } = useFirestoreReceipts();
  const [scanState, setScanState] = useState<ScanState>('idle');
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedReceipt, setEditedReceipt] = useState<ScannableReceipt | null>(null);
  const [originalReceipt, setOriginalReceipt] = useState<ScannableReceipt | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleFileChange = useCallback(async (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: 'Invalid File Type',
        description: 'Please upload an image file.',
      });
      return;
    }

    setScanState('scanning');
    setErrorMessage('');
    setEditedReceipt(null);
    setOriginalReceipt(null);
    setIsEditing(false);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const receiptDataUri = reader.result as string;
      try {
        const result = await extractLineItems({ receiptDataUri });
        if (!result.lineItems || result.lineItems.length === 0) {
            throw new Error('No line items found. Please try another image.');
        }
        if (!result.merchantName || !result.transactionDate) {
          throw new Error('Could not extract merchant name or date. Please try another image.');
        }

        const total = result.lineItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
        
        let formattedDate;
        try {
            // Validate the date format from the AI
            const parsedDate = new Date(result.transactionDate);
            if (isNaN(parsedDate.getTime())) {
                throw new Error('Invalid date format from AI');
            }
            // Re-format to a consistent YYYY-MM-DD to be safe
            formattedDate = parsedDate.toISOString().split('T')[0];
        } catch (e) {
            console.warn("Could not parse extracted date, falling back to today's date.");
            formattedDate = new Date().toISOString().split('T')[0];
        }

        const newReceipt: ScannableReceipt = {
          merchantName: result.merchantName,
          date: formattedDate,
          lineItems: result.lineItems,
          total,
          imageUrl: receiptDataUri,
        };
        setOriginalReceipt(newReceipt);
        setEditedReceipt(newReceipt);
        setScanState('success');
      } catch (error) {
        console.error('AI processing failed:', error);
        const message = error instanceof Error ? error.message : 'An unknown error occurred.';
        setErrorMessage(message);
        setScanState('error');
        toast({
          variant: 'destructive',
          title: 'Scan Failed',
          description: message,
        });
      }
    };
    reader.onerror = () => {
      setErrorMessage('Failed to read the file.');
      setScanState('error');
    };
  }, [toast]);

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    handleFileChange(file || null);
  };
  
  const handleReceiptUpdate = useCallback((updatedReceipt: Receipt) => {
     const { id, userId, ...rest } = updatedReceipt;
    setEditedReceipt(rest);
  }, []);

  const handleSaveReceipt = async () => {
    if (editedReceipt) {
      setIsSaving(true);
      const receiptToUpload: ReceiptForUpload = {
        ...editedReceipt,
        imageDataUri: editedReceipt.imageUrl,
      };
      
      try {
        await addReceipt(receiptToUpload);
        toast({
          title: 'Receipt Saved!',
          description: 'You can now find it in the spending overview.',
        });
        resetScanner();
      } catch (error) {
         console.error('Failed to save receipt:', error);
        toast({
          variant: 'destructive',
          title: 'Save Failed',
          description: 'There was an error saving your receipt. Please try again.',
        });
      } finally {
        setIsSaving(false);
      }
    }
  };

  const resetScanner = () => {
    setScanState('idle');
    setEditedReceipt(null);
    setOriginalReceipt(null);
    setErrorMessage('');
    setIsSaving(false);
    setIsEditing(false);
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedReceipt(originalReceipt);
  }

  return (
    <div className="w-full">
      {scanState === 'idle' && (
        <div
          onDragOver={onDragOver}
          onDrop={onDrop}
          className="relative flex flex-col items-center justify-center w-full p-12 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/20 transition-colors"
        >
          <UploadCloud className="w-12 h-12 text-muted-foreground" />
          <p className="mt-4 text-center text-muted-foreground">
            <span className="font-semibold text-accent">Click to upload</span> or drag and drop a receipt image
          </p>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      )}

      {(scanState === 'scanning' || isSaving) && (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
          <p className="mt-4 font-semibold text-lg">{isSaving ? 'Saving receipt...' : 'Scanning your receipt...'}</p>
          <p className="text-muted-foreground">{isSaving ? 'Please wait a moment.' : 'The AI is working its magic.'}</p>
        </div>
      )}

      {scanState === 'error' && (
        <div className="flex flex-col items-center justify-center p-12 text-center text-destructive-foreground bg-destructive/80 rounded-lg">
          <AlertCircle className="w-12 h-12" />
          <p className="mt-4 font-semibold text-lg">Oops! Something went wrong.</p>
          <p className="max-w-md mt-1">{errorMessage}</p>
          <Button variant="secondary" onClick={resetScanner} className="mt-6">Try Again</Button>
        </div>
      )}
      
      {scanState === 'success' && editedReceipt && !isSaving && (
        <div>
            <h2 className="text-xl font-headline font-semibold mb-2">
              {isEditing ? 'Edit Receipt' : 'Review Receipt'}
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              {isEditing 
                ? 'You can edit any field, add missing items, or remove incorrect ones before saving.' 
                : 'Please review the details extracted by the AI. Click "Edit" to make changes or "Save" to approve.'}
            </p>
            <ReceiptDisplay
              receipt={{...editedReceipt, id: '', userId: ''}}
              isEditable={isEditing}
              onUpdate={handleReceiptUpdate}
            />
            <div className="flex justify-end gap-2 mt-6">
              {isEditing ? (
                 <>
                  <Button variant="outline" onClick={handleCancelEdit}>Cancel</Button>
                  <Button onClick={handleSaveReceipt} className="bg-accent hover:bg-accent/90">Save Changes</Button>
                 </>
              ) : (
                <>
                  <Button variant="outline" onClick={resetScanner}>Scan Another</Button>
                  <Button variant="secondary" onClick={() => setIsEditing(true)}>
                    <Edit className="mr-2 size-4" />
                    Edit
                  </Button>
                  <Button onClick={handleSaveReceipt} className="bg-accent hover:bg-accent/90">Save Receipt</Button>
                </>
              )}
            </div>
        </div>
      )}
    </div>
  );
}
