import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/auth/authContext';
import { useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import { toast } from 'sonner';

export default function SignUpPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(email, password, name);
      toast('Account created');
      navigate('/dashboard');
    } catch (err) {
      toast(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex min-h-[calc(100vh-64px)] items-center justify-center bg-secondary px-4'>
      <div className='w-full max-w-md space-y-6'>
        <div>
          <h1 className='font-serif font-bold text-3xl text-foreground'>Create an account</h1>
          <p className='text-muted-foreground mt-2'>Start building your resume.</p>
        </div>
        <form onSubmit={onSubmit} className='space-y-4'>
          <div className='space-y-2'>
            <label className='text-sm text-foreground'>Full name</label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder='Praneeth Palugula'
            />
          </div>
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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='••••••••'
            />
          </div>
          <Button type='submit' className='w-full' disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
        <p className='text-sm text-muted-foreground text-center'>
          Already have an account?{' '}
          <a href='/auth/sign-in' className='text-primary hover:underline'>
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}
