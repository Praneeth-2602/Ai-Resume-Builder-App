import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import React, { useContext, useState } from 'react';
import { useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { enhanceSummary } from '@/service/AIModal';
import { toast } from 'sonner';
import { Brain, LoaderCircle } from 'lucide-react';

export default function Summery() {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();
  const [summary, setSummary] = useState(resumeInfo?.summary || '');
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  if (!resumeInfo) return null;

  const updateSummary = (value) => {
    setSummary(value);
    setResumeInfo((prev) => ({ ...prev, summary: value }));
  };

  const onSave = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await GlobalApi.UpdateResumeDetail(resumeId, { summary });
      toast('Summary saved');
    } catch (err) {
      toast(err.response?.data?.error || err.message || 'Failed to save summary');
    } finally {
      setLoading(false);
    }
  };

  const generateFromAI = async () => {
    setLoading(true);
    try {
      const list = await enhanceSummary(resumeInfo.jobTitle, summary);
      const usable = list.filter((item) => item?.summary);
      if (!usable.length) throw new Error('The enhancer did not return a summary');
      setOptions(usable);
    } catch (err) {
      toast(err.message || 'Could not draft a summary');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='border border-border bg-card p-5'>
      <h2 className='font-serif text-2xl'>Summary</h2>
      <p className='mt-1 text-sm text-muted-foreground'>A short account of the work you want this resume to be about.</p>
      <form onSubmit={onSave} className='mt-5'>
        <div className='mb-3 flex items-end justify-between gap-3'>
          <label className='text-sm' htmlFor='summary'>Summary</label>
          <Button variant='outline' onClick={generateFromAI} type='button' size='sm' disabled={loading}>
            {loading ? <LoaderCircle className='h-4 w-4 animate-spin' /> : <Brain className='h-4 w-4' />}
            Draft options
          </Button>
        </div>
        <Textarea id='summary' required value={summary} onChange={(event) => updateSummary(event.target.value)} />
        {options.length > 0 && (
          <div className='mt-4 space-y-2'>
            <p className='text-sm text-muted-foreground'>Choose a draft. Delete anything you did not do.</p>
            {options.map((option) => (
              <button
                key={option.summary}
                type='button'
                className='block w-full border border-border p-3 text-left text-sm leading-relaxed hover:border-primary'
                onClick={() => updateSummary(option.summary)}
              >
                {option.level ? <span className='mb-1 block text-muted-foreground'>{option.level}</span> : null}
                {option.summary}
              </button>
            ))}
          </div>
        )}
        <div className='mt-4 flex justify-end'>
          <Button type='submit' disabled={loading}>{loading ? 'Saving…' : 'Save'}</Button>
        </div>
      </form>
    </div>
  );
}
