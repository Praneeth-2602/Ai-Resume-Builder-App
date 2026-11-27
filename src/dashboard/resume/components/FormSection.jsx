import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Home } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import PersonalDetail from './forms/PersonalDetail';
import Summery from './forms/Summery';
import Experience from './forms/Experience';
import Education from './forms/Education';
import Skills from './forms/Skills';
import ThemeColor from './ThemeColor';

const sectionLabels = {
  1: 'Personal detail',
  2: 'Summary',
  3: 'Experience',
  4: 'Education',
  5: 'Skills',
};

export default function FormSection() {
  const [active, setActive] = useState(1);
  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between mb-2'>
        <Link to='/dashboard'>
          <Button size='sm' variant='outline'><Home /></Button>
        </Link>
        <ThemeColor />
      </div>
      <div className='flex items-center gap-2 text-xs text-muted-foreground mb-4'>
        {active > 1 && (
          <Button variant='ghost' size='sm' onClick={() => setActive(active - 1)}>
            <ArrowLeft className='mr-1' /> Previous
          </Button>
        )}
        <span className='font-serif font-medium text-foreground'>{sectionLabels[active]}</span>
        {active < 5 && (
          <Button variant='ghost' size='sm' onClick={() => setActive(active + 1)}>
            Next <ArrowRight className='ml-1' />
          </Button>
        )}
      </div>
      {active === 1 && <PersonalDetail enabledNext={() => {}} />}
      {active === 2 && <Summery enabledNext={() => {}} />}
      {active === 3 && <Experience />}
      {active === 4 && <Education />}
      {active === 5 && <Skills />}
    </div>
  );
}
