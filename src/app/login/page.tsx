'use client';

import { useState } from 'react';
import { auth } from '@/lib/firebase';
import { 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Logo } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';
import { LoaderCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function LoginPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isSendingReset, setIsSendingReset] = useState(false);


  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSigningUp(true);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      // On successful sign-up, AuthProvider will detect the change,
      // and AppLayout will handle the redirect.
    } catch (error: any) {
      console.error("Sign-up error", error);
       toast({
        variant: 'destructive',
        title: 'Sign-up Failed',
        description: error.message || 'Could not create an account. Please try again.',
      });
    } finally {
      setIsSigningUp(false);
    }
  };
  
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // On successful sign-in, AuthProvider will detect the change,
      // and AppLayout will handle the redirect.
    } catch (error: any)
    {
      console.error("Sign-in error", error);
       toast({
        variant: 'destructive',
        title: 'Sign-in Failed',
        description: 'Incorrect email or password. Please try again.',
      });
    } finally {
      setIsSigningIn(false);
    }
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      toast({
        variant: 'destructive',
        title: 'Email Required',
        description: 'Please enter your email address.',
      });
      return;
    }
    setIsSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      toast({
        title: 'Password Reset Email Sent',
        description: 'Check your inbox for a link to reset your password.',
      });
      setIsResetDialogOpen(false);
      setResetEmail('');
    } catch (error: any) {
      console.error('Password reset error', error);
      toast({
        variant: 'destructive',
        title: 'Reset Failed',
        description:
          error.code === 'auth/user-not-found'
            ? 'No account found with this email address.'
            : 'Could not send reset email. Please try again.',
      });
    } finally {
      setIsSendingReset(false);
    }
  };
  
  const isLoading = isSigningIn || isSigningUp;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Tabs defaultValue="sign-in" className="w-full max-w-sm" onValueChange={() => { setEmail(''); setPassword(''); }}>
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
               <Logo className="size-10 text-primary" />
               <h1 className="font-headline text-3xl font-semibold">RaseedAI</h1>
            </div>
            <CardTitle className="font-headline text-2xl">Welcome</CardTitle>
            <CardDescription>Sign in or create an account to continue.</CardDescription>
          </CardHeader>
          <CardContent>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="sign-in">Sign In</TabsTrigger>
              <TabsTrigger value="sign-up">Sign Up</TabsTrigger>
            </TabsList>
            <TabsContent value="sign-in">
              <form onSubmit={handleEmailSignIn}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email-signin">Email</Label>
                    <Input id="email-signin" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} />
                  </div>
                  <div className="grid gap-2">
                    <div className="flex items-center">
                      <Label htmlFor="password-signin">Password</Label>
                      <Button
                        type="button"
                        variant="link"
                        className="ml-auto p-0 h-auto text-sm"
                        onClick={() => {
                          setResetEmail(email);
                          setIsResetDialogOpen(true);
                        }}
                      >
                        Forgot Password?
                      </Button>
                    </div>
                    <Input id="password-signin" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isSigningIn ? <LoaderCircle className="animate-spin" /> : 'Sign In'}
                  </Button>
                </div>
              </form>
            </TabsContent>
            <TabsContent value="sign-up">
              <form onSubmit={handleEmailSignUp}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email-signup">Email</Label>
                    <Input id="email-signup" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password-signup">Password</Label>
                    <Input id="password-signup" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isSigningUp ? <LoaderCircle className="animate-spin" /> : 'Create Account'}
                  </Button>
                </div>
              </form>
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
      <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Reset Your Password</DialogTitle>
                <DialogDescription>
                Enter your email address and we&apos;ll send you a link to get back into your account.
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handlePasswordReset}>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="reset-email">Email</Label>
                        <Input
                            id="reset-email"
                            type="email"
                            placeholder="m@example.com"
                            required
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                            disabled={isSendingReset}
                        />
                    </div>
                    <Button type="submit" disabled={isSendingReset} className="w-full">
                        {isSendingReset ? <LoaderCircle className="animate-spin" /> : 'Send Reset Link'}
                    </Button>
                </div>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
