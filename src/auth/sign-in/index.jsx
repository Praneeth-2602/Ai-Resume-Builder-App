import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/auth/authContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Header from '@/components/custom/Header';
import React, { useState } from 'react';
import { toast } from 'sonner';

export default function SignInPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast('Welcome back');
      navigate(location.state?.from?.pathname || '/dashboard');
    } catch (err) {
      toast(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <Header />
    <div className='flex min-h-[calc(100vh-64px)] items-center justify-center bg-background px-4'>
      <div className='w-full max-w-md space-y-6'>
        <div>
          <h1 className='font-serif font-bold text-3xl text-foreground'>Sign in</h1>
          <p className='text-muted-foreground mt-2'>Enter your credentials to continue.</p>
        </div>
        <form onSubmit={onSubmit} className='space-y-4'>
          <div className='space-y-2'>
            <label className='text-sm text-foreground'>Email address</label>
            <Input
              type='email'
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='you@example.com'
            />
          </div>
          <div className='space-y-2'>
            <label className='text-sm text-foreground'>Password</label>
            <Input
              type='password'
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='••••••••'
            />
          </div>
          <Button type='submit' className='w-full' disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
        <p className='text-sm text-muted-foreground text-center'>
          Don't have an account?{' '}
          <Link to='/auth/sign-up' className='text-primary underline underline-offset-4'>
            Create one
          </Link>
        </p>
      </div>
    </div>
    </>
  );
}
