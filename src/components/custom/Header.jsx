import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/authContext';
import { Button } from '@/components/ui/button';

export default function Header() {
  const { user, logout } = useAuth();
  return (
    <div className='flex items-center justify-between px-4 py-3 border-b border-border bg-background'>
      <Link
        to={user ? '/dashboard' : '/'}
        className='flex items-center gap-2 text-decoration-none'
      >
        <span className='font-serif font-bold text-xl tracking-tight text-foreground'>
          RESUME.
        </span>
      </Link>
      <div className='flex items-center gap-3'>
        {user ? (
          <>
            <Link to='/dashboard'>
              <Button variant='outline' size='sm'>
                Dashboard
              </Button>
            </Link>
            <Button onClick={logout} variant='ghost' size='sm'>
              Sign out
            </Button>
          </>
        ) : (
          <Link to='/auth/sign-in'>
            <Button size='sm'>Get started</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
