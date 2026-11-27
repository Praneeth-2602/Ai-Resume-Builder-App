import React, { useContext, useEffect, useState } from 'react';
import GlobalApi from '@/service/GlobalApi';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { fromBackend } from '@/lib/resumeTransforms';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

const HAS_KEY = Boolean(import.meta.env.VITE_GOOGLE_AI_API_KEY);

const TABS = [
  { key: 'review', label: 'Review Resume', desc: 'ATS score & best-practice findings' },
  { key: 'tailor', label: 'Tailor to Job', desc: 'Match keywords & close gaps' },
  { key: 'enhance', label: 'Enhance Content', desc: 'Rewrite weak bullets metric-first' },
];

const tabConfig = {
  review: { field: 'resume_id', type: 'number' },
  tailor: { field: 'job_description', type: 'text' },
  enhance: { field: 'component_id', type: 'number' },
};

export default function AiAgentPanel({ resumeId }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [tab, setTab] = useState('review');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [targetMetric, setTargetMetric] = useState('');
  const [componentType, setComponentType] = useState('experience');
  const [componentId, setComponentId] = useState('');
  const [reviseFeedback, setReviseFeedback] = useState('');
  const [revisingId, setRevisingId] = useState(null);

  const experienceList = resumeInfo?.Experience || [];
  const educationList = resumeInfo?.Education || [];
  const skillsList = resumeInfo?.skills || [];

  const runAgent = async () => {
    if (loading) return;
    setLoading(true);
    try {
      if (tab === 'review') {
        const resp = await GlobalApi.AiReview({ resume_id: resumeId, focus_areas: input || undefined });
        setSuggestions(resp.data.suggestions || []);
        toast('Review complete');
      } else if (tab === 'tailor') {
        const resp = await GlobalApi.AiTailor({ resume_id: resumeId, job_description: input, target_role: targetRole || undefined });
        setSuggestions(resp.data.suggestions || []);
        toast('Tailoring complete');
      } else if (tab === 'enhance') {
        const resp = await GlobalApi.AiEnhance({
          component_type: componentType,
          component_id: parseInt(componentId, 10),
          target_metric: targetMetric || undefined,
        });
        setSuggestions(resp.data.suggestions || []);
        toast('Enhancement complete');
      }
    } catch (err) {
      toast(err.response?.data?.error || 'AI agent request failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestions = async () => {
    try {
      const resp = await GlobalApi.GetAiSuggestions(resumeId);
      setSuggestions(resp.data.suggestions || []);
    } catch (err) {
      toast('Failed to load suggestions');
    }
  };

  const applySuggestion = async (id) => {
    try {
      await GlobalApi.ApplyAiSuggestion(id);
      toast('Suggestion applied');
      const updated = await GlobalApi.GetResumeById(resumeId);
      const resume = updated.data.resume || updated.data;
      setResumeInfo(fromBackend(resume));
      await fetchSuggestions();
    } catch (err) {
      toast(err.response?.data?.error || 'Apply failed');
    }
  };

  const rejectSuggestion = async (id) => {
    try {
      await GlobalApi.RejectAiSuggestion(id);
      toast('Suggestion rejected');
      await fetchSuggestions();
    } catch (err) {
      toast(err.response?.data?.error || 'Reject failed');
    }
  };

  const reviseSuggestion = async (id) => {
    setRevisingId(id);
  };

  const submitRevise = async (id) => {
    setLoading(true);
    try {
      // Re-run the same agent with the feedback appended so the LLM can adjust.
      if (tab === 'review') {
        await GlobalApi.AiReview({ resume_id: resumeId, focus_areas: (input || '') + ' | Revise feedback: ' + reviseFeedback });
      } else if (tab === 'tailor') {
        await GlobalApi.AiTailor({ resume_id: resumeId, job_description: input + '\n\nRevise feedback: ' + reviseFeedback, target_role: targetRole || undefined });
      } else if (tab === 'enhance') {
        await GlobalApi.AiEnhance({ component_type: componentType, component_id: parseInt(componentId, 10), target_metric: (targetMetric || '') + ' | ' + reviseFeedback });
      }
      toast('Revised');
      setReviseFeedback('');
      setRevisingId(null);
      await fetchSuggestions();
    } catch (err) {
      toast(err.response?.data?.error || 'Revise failed');
    } finally {
      setLoading(false);
    }
  };

  const componentOptions = componentType === 'experience' ? experienceList
    : componentType === 'education' ? educationList
    : skillsList;

  if (!HAS_KEY) {
    return (
      <section className='space-y-3'>
        <h2 className='text-lg font-serif font-bold text-foreground tracking-tight'>AI Agents</h2>
        <p className='text-sm text-muted-foreground leading-relaxed'>
          AI agents need a Google Generative AI key. Set {`VITE_GOOGLE_AI_API_KEY`} in your frontend
          <code className='text-xs bg-muted px-1.5 py-0.5 rounded'>.env</code> and restart the dev server.
        </p>
      </section>
    );
  }

  return (
    <section className='space-y-5'>
      <div className='flex items-center justify-between'>
        <h2 className='text-lg font-serif font-bold text-foreground tracking-tight'>AI Agents</h2>
        <span className='inline-flex items-center gap-1 px-2 py-0.5 rounded bg-accent text-accent-foreground text-xs font-medium'>
          <span className='w-1.5 h-1.5 rounded-full bg-accent-foreground'></span>
          Live
        </span>
      </div>

      {/* Tabs */}
      <div className='flex gap-1 border-b border-border pb-2'>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => { setTab(t.key); setSuggestions([]); }}
            className={`flex flex-col items-center gap-1 px-3 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? 'border-b-2 border-accent text-accent'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <span className='font-serif'>{t.label}</span>
            <span className='text-xs text-muted-foreground'>{t.desc}</span>
          </button>
        ))}
      </div>

      {/* Tab inputs */}
      <div className='space-y-3'>
        {tab === 'review' && (
          <div className='flex items-end gap-2'>
            <input
              className='flex-1 border border-input rounded bg-background px-3 py-2 text-sm focus-2:ring-2 focus-2:ring-ring outline-none'
              placeholder='Focus areas (optional, e.g. "skills section, summary")'
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <Button onClick={runAgent} disabled={loading} className='h-10 px-4'>
              {loading ? 'Reviewing…' : 'Review'}
            </Button>
          </div>
        )}
        {tab === 'tailor' && (
          <div className='space-y-2'>
            <textarea
              className='w-full border border-input rounded bg-background px-3 py-2 text-sm focus-2:ring-2 focus-2:ring-ring outline-none'
              rows={3}
              placeholder='Paste the job description here…'
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <input
              className='border border-input rounded bg-background px-3 py-2 text-sm focus-2:ring-2 focus-2:ring-ring outline-none'
              placeholder='Target role (optional)'
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
            />
            <Button onClick={runAgent} disabled={loading} className='w-full h-10'>
              {loading ? 'Tailoring…' : 'Tailor Resume'}
            </Button>
          </div>
        )}
        {tab === 'enhance' && (
          <div className='space-y-2'>
            <select
              className='border border-input rounded bg-background px-3 py-2 text-sm focus-2:ring-2 focus-2:ring-ring outline-none'
              value={componentType}
              onChange={(e) => { setComponentType(e.target.value); setComponentId(''); }}
            >
              <option value='experience'>Experience</option>
              <option value='education'>Education</option>
              <option value='skills'>Skills</option>
            </select>
            <select
              className='border border-input rounded bg-background px-3 py-2 text-sm focus-2:ring-2 focus-2:ring-ring outline-none'
              value={componentId}
              onChange={(e) => setComponentId(e.target.value)}
              disabled={!componentOptions.length}
            >
              <option value=''>Select a component</option>
              {componentOptions.map((c) => (
                <option key={c.id} value={c.id}>{c.title || c.universityName || c.name}</option>
              ))}
            </select>
            <input
              className='border border-input rounded bg-background px-3 py-2 text-sm focus-2:ring-2 focus-2:ring-ring outline-none'
              placeholder='Target metric (optional, e.g. "increase by 20%")'
              value={targetMetric}
              onChange={(e) => setTargetMetric(e.target.value)}
            />
            <Button onClick={runAgent} disabled={loading || !componentId} className='w-full h-10'>
              {loading ? 'Enhancing…' : 'Enhance'}
            </Button>
          </div>
        )}
      </div>

      {/* Suggestions */}
      <h3 className='text-sm font-serif font-semibold text-foreground tracking-tight'>Suggestions</h3>
      {loading && <p className='text-sm text-muted-foreground'>Generating suggestions…</p>}
      {suggestions.length === 0 && !loading && (
        <p className='text-sm text-muted-foreground'>No suggestions yet. Run an agent above to generate some.</p>
      )}
      <ul className='space-y-3'>
        {suggestions.map((s) => (
          <li
            key={s.id}
            className='border rounded-lg bg-card p-3 relative'
          >
            <div className='flex items-start gap-3'>
              <div className='flex-1 min-w-0'>
                <div className='flex items-center gap-1.5 mb-1'>
                  <span className='text-[10px] uppercase tracking-wider text-muted-foreground font-semibold'>
                    {s.agent_type}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground font-semibold ${s.confidence != null && s.confidence >= 0.7 ? 'bg-green/10 text-green-foreground' : ''}`}>
                    {s.confidence != null ? (Math.round(s.confidence * 100)) + '%' : '—'}
                  </span>
                  {s.status !== 'pending' && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                      s.status === 'applied' ? 'bg-green/10 text-green-foreground' : 'bg-red/10 text-red-foreground'
                    } font-semibold`}>
                      {s.status}
                    </span>
                  )}
                </div>
                {s.field && (
                  <p className='text-xs text-muted-foreground mb-1.5'>{s.field}</p>
                )}
                <div className='flex items-center gap-2 mb-2'>
                  <span className='flex-1 min-w-0 line-through text-sm text-muted-foreground italic'>
                    {s.original_value || '—'}
                  </span>
                  <span className='text-xs font-serif text-accent font-medium'>→</span>
                  <span className='flex-1 min-w-0 text-sm text-foreground font-medium break-words'>
                    {s.suggested_value || '—'}
                  </span>
                </div>
                {s.rationale && (
                  <p className='text-xs text-muted-foreground leading-relaxed'>{s.rationale}</p>
                )}
              </div>
              <div className='flex flex-col gap-1.5 ml-2'>
                {s.status === 'pending' && (
                  <>
                    <Button
                      onClick={() => applySuggestion(s.id)}
                      disabled={loading || revisingId !== null}
                      size='sm'
                      className='h-8 px-2.5 text-xs bg-accent text-accent-foreground hover:bg-accent/90'
                    >
                      Accept
                    </Button>
                    <Button
                      onClick={() => rejectSuggestion(s.id)}
                      disabled={loading || revisingId !== null}
                      size='sm'
                      variant='outline'
                      className='h-8 px-2.5 text-xs'
                    >
                      Reject
                    </Button>
                    {revisingId === s.id && (
                      <div className='flex flex-col gap-1'>
                        <textarea
                          className='border border-input rounded bg-background px-2 py-1.5 text-xs focus-2:ring-2 focus-2:ring-ring outline-none'
                          rows={2}
                          placeholder='Revision feedback…'
                          value={reviseFeedback}
                          onChange={(e) => setReviseFeedback(e.target.value)}
                        />
                        <div className='flex gap-1'>
                          <Button
                            onClick={() => submitRevise(s.id)}
                            disabled={loading}
                            size='sm'
                            className='flex-1 h-8 px-2 text-xs text-accent bg-accent/10 hover:bg-accent/20 border border-accent/30'
                          >
                            Save revision
                          </Button>
                          <Button
                            onClick={() => { setRevisingId(null); setReviseFeedback(''); }}
                            size='sm'
                            variant='outline'
                            className='h-8 px-2 text-xs'
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                    {revisingId !== s.id && (
                      <Button
                        onClick={() => reviseSuggestion(s.id)}
                        disabled={loading}
                        size='sm'
                        variant='ghost'
                        className='h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground'
                      >
                        Revise
                      </Button>
                    )}
                  </>
                )}
                {s.status === 'applied' && (
                  <span className='text-[10px] text-green-foreground font-semibold'>Applied</span>
                )}
                {s.status === 'rejected' && (
                  <span className='text-[10px] text-red-foreground font-semibold'>Rejected</span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className='flex items-center gap-2 pt-2 border-t border-border'>
        <Button
          onClick={fetchSuggestions}
          disabled={loading}
          size='sm'
          variant='outline'
          className='px-3 py-1.5 text-xs'
        >
          Refresh
        </Button>
      </div>
    </section>
  );
}
