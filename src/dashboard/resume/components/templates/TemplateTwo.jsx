import React from 'react';

// Template Two: modern two-column document. A tinted left column carries the
// name, contact and skills; the right column carries the narrative sections.
// A deliberately different shape from Template One.
export default function TemplateTwo({ resumeInfo }) {
  const tc = resumeInfo?.themeColor || '#B45309';
  const name = [resumeInfo?.firstName, resumeInfo?.lastName].filter(Boolean).join(' ') || 'Your Name';

  return (
    <div className='max-w-[7.5in] mx-auto bg-white border border-border print:border-none'>
      <div className='p-[22px] print:p-[16px] grid grid-cols-1 md:grid-cols-12 gap-8'>
        {/* Left column: identity + skills */}
        <aside className='md:col-span-4 bg-accentSoft p-5 border-r border-border print:bg-transparent print:border-r-none'>
          <div className='mb-6'>
            <h1 className='font-serif font-bold text-3xl md:text-4xl text-foreground leading-none mb-1'>{name}</h1>
            <p className='text-xs font-medium text-primary uppercase tracking-wider'>{resumeInfo?.jobTitle || ''}</p>
          </div>
          <div className='space-y-3'>
            <p className='text-xs text-muted-foreground'>{resumeInfo?.address || ''}</p>
            <p className='text-xs text-muted-foreground'>{[resumeInfo?.phone, resumeInfo?.email].filter(Boolean).join(' &bull; ')}</p>
          </div>
          {resumeInfo?.skills?.length > 0 && (
            <div className='mt-6 pt-4 border-t border-border'>
              <h2 className='font-serif font-bold text-sm text-foreground mb-3 border-b-1 border-solid pb-1' style={{ borderColor: tc }}>
                Skills
              </h2>
              <div className='flex flex-wrap gap-2'>
                {resumeInfo.skills.map((skill) => (
                  <span key={skill.id} className='text-xs px-2.5 py-1 rounded border border-border bg-white text-foreground'>
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Right column: narrative sections */}
        <main className='md:col-span-8'>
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
            <section>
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
        </main>
      </div>
    </div>
  );
}
