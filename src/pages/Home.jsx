import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className='min-h-screen bg-background'>
      <section className='px-6 py-16 md:px-12 md:py-32'>
        <div className='max-w-3xl mx-auto'>
          <h1 className='font-serif font-bold text-5xl md:text-7xl text-foreground leading-tight mb-6'>
            Build your resume.<br />
            <span className='text-primary'>Print-ready.</span>
          </h1>
          <p className='text-lg text-muted-foreground mb-10 max-w-xs leading-relaxed'>
            Choose a template, fill in your details, and download a polished
            resume &mdash; no CMS, no lock-in.
          </p>
          <div className='flex flex-col sm:flex-row gap-3'>
            <Link to='/auth/sign-up'>
              <Button size='lg' className='w-auto'>
                Get started <ArrowRight className='ml-2' />
              </Button>
            </Link>
            <Link to='/dashboard'>
              <Button variant='outline' size='lg' className='w-auto'>
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
