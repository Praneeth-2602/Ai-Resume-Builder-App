import React, { useState } from 'react';
import PersonalDetail from './forms/PersonalDetail';
import Summery from './forms/Summery';
import Experience from './forms/Experience';
import Education from './forms/Education';
import Skills from './forms/Skills';
import ThemeColor from './ThemeColor';
import AiAgentPanel from './AiAgentPanel';
import { Button } from '@/components/ui/button';

const sections = [
  { id: 1, label: 'Personal' },
  { id: 2, label: 'Summary' },
  { id: 3, label: 'Experience' },
  { id: 4, label: 'Education' },
  { id: 5, label: 'Skills' },
  { id: 6, label: 'Agents' },
];

export default function FormSection() {
  const [active, setActive] = useState(1);

  return (
    <div className='space-y-5'>
      <div className='flex items-start justify-between gap-3'>
        <p className='max-w-sm text-sm text-muted-foreground leading-relaxed'>
          Edits show in the preview. Save a section to keep it on your account.
        </p>
        <ThemeColor />
      </div>
      <nav aria-label='Resume sections' className='flex flex-wrap gap-x-4 gap-y-2 border-b border-border'>
        {sections.map((section) => (
          <button
            key={section.id}
            type='button'
            onClick={() => setActive(section.id)}
            aria-current={active === section.id ? 'page' : undefined}
            className={active === section.id
              ? 'border-b-2 border-primary pb-2 text-sm text-foreground'
              : 'pb-2 text-sm text-muted-foreground hover:text-foreground'}
          >
            {section.label}
          </button>
        ))}
      </nav>
      {active === 1 && <PersonalDetail />}
      {active === 2 && <Summery />}
      {active === 3 && <Experience />}
      {active === 4 && <Education />}
      {active === 5 && <Skills />}
      {active === 6 && <AiAgentPanel />}
      <div className='flex justify-between'>
        <Button type='button' variant='ghost' disabled={active === 1} onClick={() => setActive((value) => value - 1)}>
          Previous
        </Button>
        <Button type='button' variant='ghost' disabled={active === sections.length} onClick={() => setActive((value) => value + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
