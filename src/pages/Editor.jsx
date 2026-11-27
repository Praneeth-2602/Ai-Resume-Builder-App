import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import React, { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { fromBackend } from '@/lib/resumeTransforms';
import { Button } from '@/components/ui/button';
import FormSection from '@/dashboard/resume/components/FormSection';
import AiAgentPanel from '@/dashboard/resume/components/AiAgentPanel';
import ResumePreview from '@/dashboard/resume/components/ResumePreview';
import { toast } from 'sonner';

export default function Editor() {
  const { resumeId } = useParams();
  const [resumeInfo, setResumeInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    GlobalApi.GetResumeById(resumeId)
      .then((resp) => {
        const resume = resp.data.resume || resp.data;
        if (!resume?.id) throw new Error('Resume not found');
        if (mounted) setResumeInfo(fromBackend(resume));
      })
      .catch((err) => {
        if (mounted) setError(err.response?.data?.error || err.message || 'Failed to load resume');
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [resumeId]);

  return (
    <ResumeInfoContext.Provider value={{ resumeInfo, setResumeInfo }}>
      <EditorScreen loading={loading} error={error} />
    </ResumeInfoContext.Provider>
  );
}

function EditorScreen({ loading, error }) {
  const { resumeId } = useParams();
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const templateId = Number(resumeInfo?.templateId) || 1;

  const setTemplate = (id) => {
    setResumeInfo((prev) => ({ ...prev, templateId: id }));
    GlobalApi.UpdateResumeDetail(resumeId, { template_id: id }).catch((err) => {
      toast(err.response?.data?.error || err.message || 'Template update failed');
    });
  };

  if (loading) return <div className='p-10 text-muted-foreground'>Loading resume…</div>;

  if (error || !resumeInfo) {
    return (
      <div className='mx-auto max-w-lg px-6 py-16'>
        <h1 className='font-serif text-4xl'>This resume did not load</h1>
        <p className='mt-3 text-muted-foreground'>{error || 'Resume not found.'}</p>
        <Button asChild className='mt-6'>
          <Link to='/dashboard'>Back to resumes</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-1 gap-8 p-4 md:p-6 lg:grid-cols-12'>
      <aside className='space-y-6 lg:col-span-5'>
        <div className='flex items-center justify-between gap-3'>
          <Button asChild size='sm' variant='outline'>
            <Link to='/dashboard'>Back to resumes</Link>
          </Button>
          <span className='text-sm text-muted-foreground'>{resumeInfo.title || 'Untitled resume'}</span>
        </div>
        <FormSection />
        <AiAgentPanel />
      </aside>

      <section className='space-y-4 lg:sticky lg:top-4 lg:col-span-7 lg:self-start'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h2 className='font-serif text-2xl text-foreground'>Preview</h2>
          <div className='flex flex-wrap items-center gap-2' role='group' aria-label='Template'>
            <Button variant={templateId === 1 ? 'default' : 'outline'} size='sm' type='button' onClick={() => setTemplate(1)}>
              Classic
            </Button>
            <Button variant={templateId === 2 ? 'default' : 'outline'} size='sm' type='button' onClick={() => setTemplate(2)}>
              Modern
            </Button>
          </div>
        </div>
        <div className='min-h-[480px] border border-border bg-white p-1 md:p-4'>
          <ResumePreview />
        </div>
        <div className='flex justify-end'>
          <Button asChild>
            <Link to={`/my-resume/${resumeId}/view`}>Open print view</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
