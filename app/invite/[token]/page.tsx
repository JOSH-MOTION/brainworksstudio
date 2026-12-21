'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, Variants } from 'framer-motion';
import Image from 'next/image';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { Eye, EyeOff } from 'lucide-react';

const formVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut', staggerChildren: 0.1 } },
};
const inputVariants: Variants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

type InvitationLookup = { email: string; invitedByName: string };

export default function AcceptInvitationPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const { signIn } = useAuth();

  const [lookupState, setLookupState] = useState<'loading' | 'valid' | 'invalid'>('loading');
  const [invalidReason, setInvalidReason] = useState('');
  const [invitation, setInvitation] = useState<InvitationLookup | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/invitations/${params.token}`);
        const data = await res.json();
        if (!res.ok) {
          setInvalidReason(data.error || 'This invitation link is invalid.');
          setLookupState('invalid');
          return;
        }
        setInvitation(data);
        setLookupState('valid');
      } catch {
        setInvalidReason('Something went wrong looking up this invitation.');
        setLookupState('invalid');
      }
    })();
  }, [params.token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!displayName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/invitations/${params.token}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName: displayName.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to set up your account');
      }

      await signIn(data.email, password);
      router.replace('/dashboard/creative/profile?welcome=1');
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-navy-50 to-white">
        <motion.div variants={formVariants} initial="hidden" animate="visible" className="w-full max-w-md">
          <Card className="rounded-2xl bg-white shadow-lg border border-gold-200">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4">
                <Image src="/newlogo.png" alt="Brain Works Studio Africa Logo" width={48} height={48} className="object-contain" />
              </div>
              <CardTitle className="text-3xl font-bold text-navy-900">Join as a Creative</CardTitle>
              {lookupState === 'valid' && invitation && (
                <CardDescription className="text-gray-600">
                  {invitation.invitedByName} invited <strong>{invitation.email}</strong> to Brain Works Studio Africa.
                  Set your password to finish setting up your account.
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              {lookupState === 'loading' && (
                <p className="text-center text-gray-600 py-6">Checking your invitation&hellip;</p>
              )}

              {lookupState === 'invalid' && (
                <div className="text-center py-6">
                  <p className="text-red-500 text-sm bg-red-50 p-3 rounded-md">{invalidReason}</p>
                  <p className="mt-4 text-sm text-gray-600">
                    If you believe this is a mistake, ask your Brain Works Studio Africa administrator to send a new invitation.
                  </p>
                </div>
              )}

              {lookupState === 'valid' && (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <motion.div variants={inputVariants} className="space-y-2">
                    <Label htmlFor="displayName" className="text-navy-900 font-semibold">Full Name</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required
                      placeholder="Your full name"
                      className="border-gold-300 focus:border-gold-500 focus:ring-gold-500"
                    />
                  </motion.div>

                  <motion.div variants={inputVariants} className="space-y-2">
                    <Label htmlFor="password" className="text-navy-900 font-semibold">Create Password</Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="At least 8 characters"
                        className="border-gold-300 focus:border-gold-500 focus:ring-gold-500 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gold-600 hover:text-gold-700"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </motion.div>

                  <motion.div variants={inputVariants} className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-navy-900 font-semibold">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      placeholder="Re-enter your password"
                      className="border-gold-300 focus:border-gold-500 focus:ring-gold-500"
                    />
                  </motion.div>

                  {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm bg-red-50 p-3 rounded-md">
                      {error}
                    </motion.div>
                  )}

                  <Button type="submit" className="w-full bg-gold-600 hover:bg-gold-700 text-white" disabled={submitting}>
                    {submitting ? 'Setting Up Your Account...' : 'Create My Account'}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}
