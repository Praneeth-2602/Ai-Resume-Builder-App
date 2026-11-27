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

export default function TemplateOne({ resumeInfo }) {
  const tc = resumeInfo?.themeColor || '#1F6F68';
  const name = [resumeInfo?.firstName, resumeInfo?.lastName].filter(Boolean).join(' ') || 'Your name';
  const experience = visibleExperience(resumeInfo);
  const education = visibleEducation(resumeInfo);
  const skills = visibleSkills(resumeInfo);
  const contact = contactLine(resumeInfo);

  return (
    <div className='max-w-[7.25in] mx-auto bg-white p-[22px] print:p-[16px] border border-border'>
      <header className='text-center mb-8 border-b-2 pb-5' style={{ borderColor: tc }}>
        <h1 className='font-serif font-bold text-4xl md:text-5xl text-foreground leading-none mb-1'>
          {name}
        </h1>
        <p className='text-sm font-medium text-foreground'>{resumeInfo?.jobTitle || ''}</p>
        {resumeInfo?.address ? <p className='text-xs text-muted-foreground mt-2'>{resumeInfo.address}</p> : null}
        {contact ? <p className='text-xs text-muted-foreground'>{contact}</p> : null}
      </header>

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
        <section className='mb-8'>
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

      {skills.length > 0 && (
        <section>
          <h2 className='font-serif font-bold text-lg text-foreground mb-2 border-b pb-1' style={{ borderColor: tc }}>
            Skills
          </h2>
          <div className='flex flex-wrap gap-2'>
            {skills.map((skill, index) => (
              <span key={skill.id ?? `skill-${index}`} className='text-xs px-2.5 py-1 border border-border bg-secondary text-foreground'>
                {skill.name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
