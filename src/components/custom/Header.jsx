import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/authContext';
import { Button } from '@/components/ui/button';

export default function Header() {
  const { user, logout } = useAuth();
  return (
    <header className='flex items-center justify-between gap-4 border-b border-border bg-background px-5 py-3 md:px-8'>
      <Link to={user ? '/dashboard' : '/'} className='font-serif text-2xl leading-none text-foreground'>
        Resume desk
      </Link>
      <nav className='flex items-center gap-2' aria-label='Account'>
        {user ? (
          <>
            <Button asChild variant='outline' size='sm'>
              <Link to='/dashboard'>Resumes</Link>
            </Button>
            <Button onClick={logout} variant='ghost' size='sm' type='button'>
              Sign out
            </Button>
          </>
        ) : (
          <>
            <Button asChild variant='ghost' size='sm'>
              <Link to='/auth/sign-in'>Sign in</Link>
            </Button>
            <Button asChild size='sm'>
              <Link to='/auth/sign-up'>Start a resume</Link>
            </Button>
          </>
        )}
      </nav>
    </header>
  );
}
