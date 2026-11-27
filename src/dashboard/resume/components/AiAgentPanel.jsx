import React, { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { fromBackend } from '@/lib/resumeTransforms';
import { plainText } from '@/lib/resumeDisplay';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { LoaderCircle } from 'lucide-react';

const modes = [
  { id: 'review', label: 'Reviewer' },
  { id: 'tailor', label: 'Job tailor' },
  { id: 'enhance', label: 'Content enhancer' },
];

function errorMessage(err, fallback) {
  return err.response?.data?.error || err.message || fallback;
}

function fieldLabel(field) {
  const labels = {
    summary: 'Summary',
    job_title: 'Job title',
    work_summary: 'What you did',
    title: 'Title',
    description: 'Description',
    name: 'Skill',
  };
  return labels[field] || 'Suggestion';
}

export default function AiAgentPanel() {
  const { resumeId } = useParams();
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [mode, setMode] = useState('review');
  const [suggestions, setSuggestions] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [focus, setFocus] = useState('');
  const [jobText, setJobText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [componentType, setComponentType] = useState('experience');
  const [componentId, setComponentId] = useState('');
  const [note, setNote] = useState('');

  const lists = {
    experience: (resumeInfo?.Experience || []).filter((item) => item.id),
    education: (resumeInfo?.Education || []).filter((item) => item.id),
    skills: (resumeInfo?.skills || []).filter((item) => item.id),
  };
  const options = lists[componentType] || [];

  const reloadResume = async () => {
    const updated = await GlobalApi.GetResumeById(resumeId);
    const resume = updated.data.resume || updated.data;
    setResumeInfo(fromBackend(resume));
  };

  const loadSuggestions = async () => {
    try {
      const resp = await GlobalApi.GetAiSuggestions(resumeId);
      setSuggestions(resp.data.suggestions || []);
    } catch (err) {
      toast(errorMessage(err, 'Could not load suggestions'));
    }
  };

  useEffect(() => {
    loadSuggestions();
  }, [resumeId]);

  const runAgent = async () => {
    setLoading(true);
    setReport(null);
    try {
      if (mode === 'review') {
        const resp = await GlobalApi.AiReview({ resume_id: resumeId, focus_areas: focus.trim() || undefined });
        setReport({ kind: 'review', ...resp.data.review });
        await loadSuggestions();
        toast('Review ready');
      } else if (mode === 'tailor') {
        if (!jobText.trim()) {
          toast('Paste a job posting first');
          return;
        }
        const resp = await GlobalApi.AiTailor({
          resume_id: resumeId,
          job_description: jobText.trim(),
          target_role: targetRole.trim() || undefined,
        });
        setReport({ kind: 'tailor', ...resp.data.tailor });
        await loadSuggestions();
        toast('Tailoring ready');
      } else if (!componentId) {
        toast('Save the section first, then choose it here');
      } else {
        const resp = await GlobalApi.AiEnhance({
          component_type: componentType,
          component_id: Number(componentId),
          target_metric: note.trim() || undefined,
        });
        setReport({ kind: 'enhance', ...resp.data.enhance });
        await loadSuggestions();
        toast('Enhancement ready');
      }
    } catch (err) {
      toast(errorMessage(err, 'The agent could not finish'));
    } finally {
      setLoading(false);
    }
  };

  const applySuggestion = async (id) => {
    setLoading(true);
    try {
      await GlobalApi.ApplyAiSuggestion(id);
      await reloadResume();
      await loadSuggestions();
      toast('Suggestion used');
    } catch (err) {
      toast(errorMessage(err, 'Could not use this suggestion'));
    } finally {
      setLoading(false);
    }
  };

  const dismissSuggestion = async (id) => {
    setLoading(true);
    try {
      await GlobalApi.RejectAiSuggestion(id);
      await loadSuggestions();
      toast('Suggestion dismissed');
    } catch (err) {
      toast(errorMessage(err, 'Could not dismiss this suggestion'));
    } finally {
      setLoading(false);
    }
  };

  if (!resumeInfo) return null;

  return (
    <section className='border border-border bg-card p-5'>
      <h2 className='font-serif text-2xl'>Agents</h2>
      <p className='mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground'>
        Each agent reads the saved resume. Nothing changes until you use a suggestion.
      </p>

      <div className='mt-5 flex flex-wrap gap-x-4 gap-y-2 border-b border-border' role='tablist' aria-label='Agents'>
        {modes.map((item) => (
          <button
            key={item.id}
            type='button'
            role='tab'
            aria-selected={mode === item.id}
            onClick={() => { setMode(item.id); setReport(null); }}
            className={mode === item.id
              ? 'border-b-2 border-primary pb-2 text-sm text-foreground'
              : 'pb-2 text-sm text-muted-foreground hover:text-foreground'}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className='mt-5 space-y-4'>
        {mode === 'review' && (
          <>
            <label className='block text-sm' htmlFor='review-focus'>Anything you want the reviewer to look at</label>
            <Textarea id='review-focus' value={focus} onChange={(event) => setFocus(event.target.value)} placeholder='Optional. For example, the summary.' />
          </>
        )}
        {mode === 'tailor' && (
          <>
            <label className='block text-sm' htmlFor='job-posting'>Job posting</label>
            <Textarea id='job-posting' className='min-h-36' value={jobText} onChange={(event) => setJobText(event.target.value)} placeholder='Paste the role description' />
            <label className='block text-sm' htmlFor='target-role'>Role title, if the posting does not make it obvious</label>
            <input id='target-role' className='flex h-10 w-full border border-input bg-background px-3 text-sm' value={targetRole} onChange={(event) => setTargetRole(event.target.value)} />
          </>
        )}
        {mode === 'enhance' && (
          <>
            <label className='block text-sm' htmlFor='enhance-type'>Section</label>
            <select
              id='enhance-type'
              className='flex h-10 w-full border border-input bg-background px-3 text-sm'
              value={componentType}
              onChange={(event) => { setComponentType(event.target.value); setComponentId(''); }}
            >
              <option value='experience'>Experience</option>
              <option value='education'>Education</option>
              <option value='skills'>Skills</option>
            </select>
            {options.length === 0 ? (
              <p className='text-sm text-muted-foreground'>Save this section first. The enhancer only reads what is already on your account.</p>
            ) : (
              <>
                <label className='block text-sm' htmlFor='enhance-item'>Which one</label>
                <select
                  id='enhance-item'
                  className='flex h-10 w-full border border-input bg-background px-3 text-sm'
                  value={componentId}
                  onChange={(event) => setComponentId(event.target.value)}
                >
                  <option value=''>Choose</option>
                  {options.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title || item.universityName || item.name}
                    </option>
                  ))}
                </select>
              </>
            )}
            <label className='block text-sm' htmlFor='enhance-note'>What should change</label>
            <input id='enhance-note' className='flex h-10 w-full border border-input bg-background px-3 text-sm' value={note} onChange={(event) => setNote(event.target.value)} placeholder='Optional. For example, shorter bullets.' />
          </>
        )}
        <Button type='button' onClick={runAgent} disabled={loading || (mode === 'tailor' && !jobText.trim()) || (mode === 'enhance' && !componentId)}>
          {loading ? <LoaderCircle className='mr-2 h-4 w-4 animate-spin' /> : null}
          {mode === 'review' ? 'Review resume' : mode === 'tailor' ? 'Tailor summary' : 'Enhance text'}
        </Button>
      </div>

      {report?.kind === 'review' && (
        <div className='mt-6 space-y-3'>
          <p className='text-sm leading-relaxed'>{report.findings?.length ? 'The reviewer found these gaps.' : 'The reviewer did not flag a rewrite.'}</p>
          <ul className='divide-y divide-border border-y border-border'>
            {(report.findings || []).map((finding, index) => (
              <li key={`${finding.category}-${index}`} className='py-3'>
                <p className='text-sm font-medium'>{finding.category || 'Note'}</p>
                <p className='text-sm text-muted-foreground'>{finding.issue}</p>
                {finding.suggestion ? <p className='mt-1 text-sm'>{finding.suggestion}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      )}

      {report?.kind === 'tailor' && (
        <div className='mt-6 space-y-3 text-sm leading-relaxed'>
          {report.gap_analysis ? <p>{report.gap_analysis}</p> : null}
          {report.missing_keywords?.length > 0 && (
            <p className='text-muted-foreground'>The posting asks for this, and the resume does not show it: {report.missing_keywords.join(', ')}.</p>
          )}
          {report.matched_keywords?.length > 0 && (
            <p className='text-muted-foreground'>Already in the draft: {report.matched_keywords.join(', ')}.</p>
          )}
        </div>
      )}

      {report?.kind === 'enhance' && report.enhanced_content && (
        <p className='mt-6 text-sm leading-relaxed'>{plainText(report.enhanced_content)}</p>
      )}

      <div className='mt-6'>
        <h3 className='font-serif text-xl'>Suggestions</h3>
        {suggestions.length === 0 ? (
          <p className='mt-2 text-sm text-muted-foreground'>No pending suggestions. Run an agent when you want a second read.</p>
        ) : (
          <ul className='mt-3 divide-y divide-border border-y border-border'>
            {suggestions.map((suggestion) => (
              <li key={suggestion.id} className='py-4'>
                <p className='text-sm font-medium'>{fieldLabel(suggestion.field)}</p>
                {suggestion.rationale ? <p className='mt-1 text-sm text-muted-foreground'>{suggestion.rationale}</p> : null}
                <p className='mt-2 text-sm leading-relaxed'>{plainText(suggestion.suggested_value)}</p>
                <div className='mt-3 flex gap-2'>
                  <Button type='button' size='sm' onClick={() => applySuggestion(suggestion.id)} disabled={loading}>Use this</Button>
                  <Button type='button' size='sm' variant='ghost' onClick={() => dismissSuggestion(suggestion.id)} disabled={loading}>Dismiss</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
