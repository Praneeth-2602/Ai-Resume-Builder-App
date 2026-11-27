import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import React, { useContext } from 'react';
import TemplateOne from './templates/TemplateOne';
import TemplateTwo from './templates/TemplateTwo';

export default function ResumePreview() {
  const { resumeInfo } = useContext(ResumeInfoContext);
  const templateId = resumeInfo?.templateId || 1;
  const Template = templateId === 2 ? TemplateTwo : TemplateOne;

  if (!resumeInfo) {
    return <div className='h-full flex items-center justify-center text-muted-foreground text-sm'>No resume data.</div>;
  }

  return (
    <div className='h-full border border-border bg-white overflow-auto'>
      <Template resumeInfo={resumeInfo} />
    </div>
  );
}
