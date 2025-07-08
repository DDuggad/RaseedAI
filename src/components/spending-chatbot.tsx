/**
 * @fileoverview A chatbot component for querying spending data.
 * It allows users to ask natural language questions about their saved receipts.
 */
'use client';

import { useState, useRef, useEffect } from 'react';
import { useFirestoreReceipts } from '@/hooks/use-firestore-receipts';
import { answerSpendingQuery } from '@/ai/flows/natural-language-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, LoaderCircle, Bot } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Message {
  role: 'user' | 'bot';
  content: string;
}

export function SpendingChatbot() {
  const { receipts, isLoading: receiptsLoading } = useFirestoreReceipts();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      content: "I can answer questions about your saved receipts. What would you like to know?",
    },
  ]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    if (receipts.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No Receipts Found',
        description: receiptsLoading ? 'Still loading your receipts, please wait a moment.' : 'Please scan at least one receipt before asking questions.',
      });
      return;
    }

    const userMessage: Message = { role: 'user', content: query };
    const newMessages = [...messages, userMessage];
    
    setMessages(newMessages);
    setIsLoading(true);
    setQuery('');

    try {
      // Omit image and user data to avoid exceeding token limit
      const sanitizedReceipts = receipts.map(({ imageUrl, userId, ...rest }) => rest);
      const receiptData = JSON.stringify(sanitizedReceipts);
      
      const result = await answerSpendingQuery({ messages: newMessages, receiptData });
      const botMessage: Message = { role: 'bot', content: result.answer };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Chatbot query failed:', error);
      const errorMessage: Message = {
        role: 'bot',
        content: 'Sorry, I had trouble understanding that. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Bot />
          Ask About Your Spending
        </CardTitle>
        {receiptsLoading && <CardDescription>Loading your receipts...</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="h-64 overflow-y-auto p-4 border rounded-md mb-4 flex flex-col gap-4 bg-muted/20">
          {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-2 items-start ${
                  msg.role === 'user' ? 'justify-end' : ''
                }`}
              >
                {msg.role === 'bot' && (
                  <div className="p-2 rounded-full bg-primary/20 shrink-0">
                    <Bot className="size-5 text-primary" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))
          }
          {isLoading && (
            <div className="flex gap-2 items-start">
              <div className="p-2 rounded-full bg-primary/20 shrink-0">
                <Bot className="size-5 text-primary" />
              </div>
              <div className="max-w-[80%] p-3 rounded-lg bg-card flex items-center gap-2">
                <LoaderCircle className="animate-spin size-4" /> Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={handleQuery} className="flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={receiptsLoading ? "Loading receipts..." : "e.g., What was my most expensive receipt?"}
            disabled={isLoading || receiptsLoading}
          />
          <Button
            type="submit"
            size="icon"
            disabled={isLoading || receiptsLoading || !query.trim()}
          >
            {isLoading ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <Send />
            )}
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
