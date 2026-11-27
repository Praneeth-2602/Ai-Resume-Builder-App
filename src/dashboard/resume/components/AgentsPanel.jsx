import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import GlobalApi from '@/service/GlobalApi';
import { enhanceBullets, enhanceSummary, hasAI, reviewResume, tailorToJob } from '@/service/AIModal';
import { plainText } from '@/lib/resumeDisplay';
import { experienceToBackend } from '@/lib/resumeTransforms';
import { LoaderCircle } from 'lucide-react';
import React, { useContext, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';

const modes = [
  { id: 'review', label: 'Reviewer' },
  { id: 'tailor', label: 'Job tailor' },
  { id: 'enhance', label: 'Content enhancer' },
];

export default function AgentsPanel() {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();
  const [mode, setMode] = useState('review');
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState(null);
  const [jobText, setJobText] = useState('');
  const [tailor, setTailor] = useState(null);
  const [target, setTarget] = useState('summary');
  const [enhanced, setEnhanced] = useState('');

  if (!resumeInfo) return null;

  const roles = resumeInfo.Experience || [];

  const runReview = async () => {
    setLoading(true);
    try {
      setReview(await reviewResume(resumeInfo));
    } catch (err) {
      toast(err.message || 'Review failed');
    } finally {
      setLoading(false);
    }
  };

  const runTailor = async () => {
    if (!jobText.trim()) {
      toast('Paste a job posting first');
      return;
    }
    setLoading(true);
    try {
      const result = await tailorToJob(resumeInfo, jobText.trim());
      if (!result.summary) throw new Error('The tailor did not return a summary');
      setTailor(result);
    } catch (err) {
      toast(err.message || 'Could not tailor this resume');
    } finally {
      setLoading(false);
    }
  };

  const useSummary = async (summary) => {
    setLoading(true);
    try {
      setResumeInfo((prev) => ({ ...prev, summary }));
      await GlobalApi.UpdateResumeDetail(resumeId, { summary });
      toast('Summary updated');
    } catch (err) {
      toast(err.message || 'Could not save the summary');
    } finally {
      setLoading(false);
    }
  };

  const runEnhance = async () => {
    setLoading(true);
    setEnhanced('');
    try {
      if (target === 'summary') {
        const options = await enhanceSummary(resumeInfo.jobTitle, resumeInfo.summary);
        const first = options.find((option) => option.summary)?.summary;
        if (!first) throw new Error('The enhancer did not return a summary');
        setEnhanced(first);
      } else {
        const index = Number(target.replace('role-', ''));
        const role = roles[index];
        if (!role?.title?.trim()) {
          toast('Add a position title on that role first');
          return;
        }
        setEnhanced(await enhanceBullets(role.title, role.workSummery));
      }
    } catch (err) {
      toast(err.message || 'Could not enhance this text');
    } finally {
      setLoading(false);
    }
  };

  const useEnhanced = async () => {
    if (!enhanced) return;
    setLoading(true);
    try {
      if (target === 'summary') {
        await useSummary(plainText(enhanced) || enhanced);
        return;
      }
      const index = Number(target.replace('role-', ''));
      const role = roles[index];
      const nextRoles = roles.map((item, itemIndex) => (
        itemIndex === index ? { ...item, workSummery: enhanced } : item
      ));
      setResumeInfo((prev) => ({ ...prev, Experience: nextRoles }));
      if (role?.id) {
        await GlobalApi.UpdateExperience(role.id, experienceToBackend([{ ...role, workSummery: enhanced }])[0]);
        toast('Bullets updated');
      } else {
        toast('Bullets are in the editor. Save the role to keep them.');
      }
    } catch (err) {
      toast(err.message || 'Could not apply this version');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='border border-border bg-card p-5'>
      <h2 className='font-serif text-2xl text-foreground'>Agents</h2>
      <p className='mt-2 max-w-prose text-sm text-muted-foreground leading-relaxed'>
        Each agent reads this resume and suggests a change. Nothing is saved until you use the suggestion.
      </p>
      {!hasAI && (
        <p className='mt-3 text-sm text-foreground'>
          Add <span className='font-medium'>VITE_GOOGLE_AI_API_KEY</span> to run the agents.
        </p>
      )}

      <div className='mt-5 flex flex-wrap gap-x-4 gap-y-2 border-b border-border' role='tablist' aria-label='Agents'>
        {modes.map((item) => (
          <button
            key={item.id}
            type='button'
            role='tab'
            aria-selected={mode === item.id}
            onClick={() => setMode(item.id)}
            className={mode === item.id
              ? 'border-b-2 border-primary pb-2 text-sm text-foreground'
              : 'pb-2 text-sm text-muted-foreground hover:text-foreground'}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mode === 'review' && (
        <div className='mt-5 space-y-4'>
          <p className='text-sm text-foreground leading-relaxed'>
            The reviewer checks contact details, thin roles, and skills that never show up in the experience.
          </p>
          <Button type='button' onClick={runReview} disabled={loading || !hasAI}>
            {loading ? <LoaderCircle className='mr-2 h-4 w-4 animate-spin' /> : null}
            Review resume
          </Button>
          {review && (
            <div className='space-y-3'>
              <p className='text-sm text-foreground leading-relaxed'>{review.summary}</p>
              {review.findings.length === 0 ? (
                <p className='text-sm text-muted-foreground'>Nothing to flag. Read it once yourself before you send it.</p>
              ) : (
                <ul className='divide-y divide-border border-y border-border'>
                  {review.findings.map((finding, index) => (
                    <li key={`${finding.area}-${index}`} className='py-3'>
                      <p className='text-sm font-medium text-foreground'>{finding.area || 'Note'}</p>
                      <p className='text-sm text-muted-foreground leading-relaxed'>{finding.note}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {mode === 'tailor' && (
        <div className='mt-5 space-y-4'>
          <label className='block text-sm text-foreground' htmlFor='job-posting'>Job posting</label>
          <Textarea
            id='job-posting'
            value={jobText}
            onChange={(event) => setJobText(event.target.value)}
            placeholder='Paste the role description'
            className='min-h-36'
          />
          <Button type='button' onClick={runTailor} disabled={loading || !hasAI}>
            {loading ? <LoaderCircle className='mr-2 h-4 w-4 animate-spin' /> : null}
            Tailor summary
          </Button>
          {tailor && (
            <div className='space-y-4'>
              <blockquote className='border-l-2 border-primary pl-3 text-sm text-foreground leading-relaxed'>
                {tailor.summary}
              </blockquote>
              {tailor.emphasis.length > 0 && (
                <div>
                  <p className='text-sm font-medium text-foreground'>Already in your draft</p>
                  <ul className='mt-1 list-disc pl-5 text-sm text-muted-foreground'>
                    {tailor.emphasis.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              )}
              {tailor.gaps.length > 0 && (
                <div>
                  <p className='text-sm font-medium text-foreground'>The posting asks for this, and the resume does not show it</p>
                  <ul className='mt-1 list-disc pl-5 text-sm text-muted-foreground'>
                    {tailor.gaps.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              )}
              <Button type='button' variant='outline' onClick={() => useSummary(tailor.summary)} disabled={loading}>
                Use this summary
              </Button>
            </div>
          )}
        </div>
      )}

      {mode === 'enhance' && (
        <div className='mt-5 space-y-4'>
          <label className='block text-sm text-foreground' htmlFor='enhance-target'>Text to tighten</label>
          <select
            id='enhance-target'
            value={target}
            onChange={(event) => { setTarget(event.target.value); setEnhanced(''); }}
            className='flex h-10 w-full border border-input bg-background px-3 text-sm'
          >
            <option value='summary'>Summary</option>
            {roles.map((role, index) => (
              <option key={role.id ?? `role-${index}`} value={`role-${index}`}>
                {role.title || `Role ${index + 1}`}
              </option>
            ))}
          </select>
          <Button type='button' onClick={runEnhance} disabled={loading || !hasAI}>
            {loading ? <LoaderCircle className='mr-2 h-4 w-4 animate-spin' /> : null}
            Enhance text
          </Button>
          {enhanced && (
            <div className='space-y-3'>
              {target === 'summary' ? (
                <p className='text-sm text-foreground leading-relaxed'>{enhanced}</p>
              ) : (
                <div className='rich-text text-sm text-foreground' dangerouslySetInnerHTML={{ __html: enhanced }} />
              )}
              <p className='text-sm text-muted-foreground'>Delete anything you did not do before you send the resume.</p>
              <Button type='button' variant='outline' onClick={useEnhanced} disabled={loading}>
                Use this version
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
