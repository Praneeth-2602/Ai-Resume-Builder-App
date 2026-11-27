import React from 'react';

// Template One: classic document. Centered serif name header, left-aligned
// sections, theme-coloured rules. One column, print-friendly letter width.
export default function TemplateOne({ resumeInfo }) {
  const tc = resumeInfo?.themeColor || '#B45309';
  const name = [resumeInfo?.firstName, resumeInfo?.lastName].filter(Boolean).join(' ') || 'Your Name';

  return (
    <div className='max-w-[7.25in] mx-auto bg-white p-[22px] print:p-[16px] border border-border'>
      <header className='text-center mb-10 border-b-2 border-solid pb-5' style={{ borderColor: tc }}>
        <h1 className='font-serif font-bold text-4xl md:text-5xl text-foreground leading-none mb-1'>
          {name}
        </h1>
        <p className='text-sm font-medium text-foreground uppercase tracking-wider'>{resumeInfo?.jobTitle || ''}</p>
        <p className='text-xs text-muted-foreground mt-2'>{resumeInfo?.address || ''}</p>
        <p className='text-xs text-muted-foreground'>{[resumeInfo?.phone, resumeInfo?.email].filter(Boolean).join(' &bull; ')}</p>
      </header>

      {resumeInfo?.summary && (
        <section className='mb-8'>
          <h2 className='font-serif font-bold text-lg text-foreground mb-2 border-b-1 border-solid pb-1' style={{ borderColor: tc }}>
            Summary
          </h2>
          <p className='text-sm text-muted-foreground leading-relaxed'>{resumeInfo.summary}</p>
        </section>
      )}

      {resumeInfo?.Experience?.length > 0 && (
        <section className='mb-8'>
          <h2 className='font-serif font-bold text-lg text-foreground mb-2 border-b-1 border-solid pb-1' style={{ borderColor: tc }}>
            Professional Experience
          </h2>
          {resumeInfo.Experience.map((exp) => (
            <div key={exp.id} className='mb-5'>
              <div className='flex flex-col md:flex-row md:items-baseline justify-between gap-1 mb-1'>
                <h3 className='font-bold text-sm text-foreground'>{exp.title}</h3>
                <span className='text-xs text-muted-foreground'>{exp.startDate} &ndash; {exp.currentlyWorking ? 'Present' : exp.endDate}</span>
              </div>
              <p className='text-xs text-muted-foreground mb-1'>{exp.companyName}, {exp.city}, {exp.state}</p>
              <div className='text-xs text-foreground leading-relaxed rich-text' dangerouslySetInnerHTML={{ __html: exp.workSummary || '' }} />
            </div>
          ))}
        </section>
      )}

      {resumeInfo?.Education?.length > 0 && (
        <section className='mb-8'>
          <h2 className='font-serif font-bold text-lg text-foreground mb-2 border-b-1 border-solid pb-1' style={{ borderColor: tc }}>
            Education
          </h2>
          {resumeInfo.Education.map((edu) => (
            <div key={edu.id} className='mb-5'>
              <div className='flex flex-col md:flex-row md:items-baseline justify-between gap-1 mb-1'>
                <h3 className='font-bold text-sm text-foreground'>{edu.degree} in {edu.major}</h3>
                <span className='text-xs text-muted-foreground'>{edu.startDate} &ndash; {edu.endDate}</span>
              </div>
              <p className='text-xs text-muted-foreground mb-1'>{edu.universityName}</p>
              {edu.description && <p className='text-xs text-muted-foreground leading-relaxed'>{edu.description}</p>}
            </div>
          ))}
        </section>
      )}

      {resumeInfo?.skills?.length > 0 && (
        <section>
          <h2 className='font-serif font-bold text-lg text-foreground mb-2 border-b-1 border-solid pb-1' style={{ borderColor: tc }}>
            Skills
          </h2>
          <div className='flex flex-wrap gap-2'>
            {resumeInfo.skills.map((skill) => (
              <span key={skill.id} className='text-xs px-2.5 py-1 rounded border border-border bg-secondary text-muted-foreground'>
                {skill.name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
