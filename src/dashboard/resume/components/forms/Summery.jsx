import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import React, { useContext, useState } from 'react';
import { useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { toBackend } from '@/lib/resumeTransforms';
import { toast } from 'sonner';
import { Brain } from 'lucide-react';

const hasAI = Boolean(import.meta.env.VITE_GOOGLE_AI_API_KEY);

export default function Summery({ enabledNext }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();
  const [summary, setSummary] = useState(resumeInfo?.summary || '');
  const [loading, setLoading] = useState(false);

  if (!resumeInfo) return null;

  const onSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      setResumeInfo({ ...resumeInfo, summary });
      await GlobalApi.UpdateResumeDetail(resumeId, { summary });
      enabledNext(true);
      toast('Summary saved');
    } catch (err) {
      toast('Failed to save summary');
    } finally {
      setLoading(false);
    }
  };

  const generateFromAI = async () => {
    if (!hasAI) {
      toast('AI summary requires a Google AI API key');
      return;
    }
    setLoading(true);
    try {
      const { AIChatSession } = await import('@/service/AIModal');
      const PROMPT = `Job Title: ${resumeInfo.jobTitle}. Give me 3 short professional resume summaries (mid level and fresher) as a JSON array with summary and experience_level fields.`;
      const result = await AIChatSession.sendMessage(PROMPT);
      const list = JSON.parse(result.response.text());
      const first = list?.[0]?.summary;
      if (first) setSummary(first);
    } catch (err) {
      toast('AI generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-5 shadow-lg rounded-lg border-t-4 border-primary mt-10'>
      <h2 className='font-serif font-bold text-lg text-foreground mb-1'>Summary</h2>
      <p className='text-muted-foreground text-sm mb-6'>A short professional summary for your job title.</p>
      <form onSubmit={onSave} className='mt-4'>
        <div className='flex justify-between items-end mb-4'>
          <label className='text-sm text-foreground'>Add summary</label>
          {hasAI && (
            <Button variant='outline' onClick={generateFromAI} type='button' size='sm' className='border-primary text-primary flex gap-2' disabled={loading}>
              <Brain className='h-4 w-4' /> Generate from AI
            </Button>
          )}
        </div>
        <Textarea className='mt-4' required value={summary} onChange={(e) => setSummary(e.target.value)} />
        <div className='mt-4 flex justify-end'>
          <Button type='submit' disabled={loading}>
            {loading ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  );
}
