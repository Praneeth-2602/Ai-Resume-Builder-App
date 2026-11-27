import React from 'react';
import {
  companyLine,
  contactLine,
  dateLine,
  degreeLine,
  visibleEducation,
  visibleExperience,
  visibleSkills,
} from '@/lib/resumeDisplay';

export default function TemplateTwo({ resumeInfo }) {
  const tc = resumeInfo?.themeColor || '#1F6F68';
  const name = [resumeInfo?.firstName, resumeInfo?.lastName].filter(Boolean).join(' ') || 'Your name';
  const experience = visibleExperience(resumeInfo);
  const education = visibleEducation(resumeInfo);
  const skills = visibleSkills(resumeInfo);
  const contact = contactLine(resumeInfo);

  return (
    <div className='max-w-[7.5in] mx-auto bg-white border border-border print:border-0'>
      <div className='grid grid-cols-1 md:grid-cols-12'>
        <aside className='md:col-span-4 bg-secondary p-5 md:p-6 border-b md:border-b-0 md:border-r border-border print:bg-transparent print:border-r-0'>
          <h1 className='font-serif font-bold text-3xl md:text-4xl text-foreground leading-none mb-2'>{name}</h1>
          <p className='text-sm text-foreground'>{resumeInfo?.jobTitle || ''}</p>
          <div className='mt-4 space-y-1'>
            {resumeInfo?.address ? <p className='text-xs text-muted-foreground'>{resumeInfo.address}</p> : null}
            {contact ? <p className='text-xs text-muted-foreground'>{contact}</p> : null}
          </div>
          {skills.length > 0 && (
            <div className='mt-6 pt-4 border-t border-border'>
              <h2 className='font-serif font-bold text-lg text-foreground mb-3 border-b pb-1' style={{ borderColor: tc }}>
                Skills
              </h2>
              <ul className='space-y-1'>
                {skills.map((skill, index) => (
                  <li key={skill.id ?? `skill-${index}`} className='text-sm text-foreground'>
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        <main className='md:col-span-8 p-5 md:p-6'>
          {resumeInfo?.summary ? (
            <section className='mb-8'>
              <h2 className='font-serif font-bold text-lg text-foreground mb-2 border-b pb-1' style={{ borderColor: tc }}>
                Summary
              </h2>
              <p className='text-sm text-foreground leading-relaxed'>{resumeInfo.summary}</p>
            </section>
          ) : null}

          {experience.length > 0 && (
            <section className='mb-8'>
              <h2 className='font-serif font-bold text-lg text-foreground mb-2 border-b pb-1' style={{ borderColor: tc }}>
                Experience
              </h2>
              {experience.map((exp, index) => (
                <div key={exp.id ?? `exp-${index}`} className='mb-5'>
                  <div className='flex flex-col md:flex-row md:items-baseline justify-between gap-1 mb-1'>
                    <h3 className='font-medium text-sm text-foreground'>{exp.title}</h3>
                    <span className='text-xs text-muted-foreground'>{dateLine(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                  </div>
                  {companyLine(exp) ? <p className='text-xs text-muted-foreground mb-1'>{companyLine(exp)}</p> : null}
                  {exp.workSummery ? (
                    <div className='text-xs text-foreground leading-relaxed rich-text' dangerouslySetInnerHTML={{ __html: exp.workSummery }} />
                  ) : null}
                </div>
              ))}
            </section>
          )}

          {education.length > 0 && (
            <section>
              <h2 className='font-serif font-bold text-lg text-foreground mb-2 border-b pb-1' style={{ borderColor: tc }}>
                Education
              </h2>
              {education.map((edu, index) => (
                <div key={edu.id ?? `edu-${index}`} className='mb-5'>
                  <div className='flex flex-col md:flex-row md:items-baseline justify-between gap-1 mb-1'>
                    <h3 className='font-medium text-sm text-foreground'>{degreeLine(edu) || edu.universityName}</h3>
                    <span className='text-xs text-muted-foreground'>{dateLine(edu.startDate, edu.endDate, false)}</span>
                  </div>
                  {degreeLine(edu) && edu.universityName ? (
                    <p className='text-xs text-muted-foreground mb-1'>{edu.universityName}</p>
                  ) : null}
                  {edu.description ? <p className='text-xs text-foreground leading-relaxed'>{edu.description}</p> : null}
                </div>
              ))}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
