import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import React, { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { fromBackend } from '@/lib/resumeTransforms';
import { Button } from '@/components/ui/button';
import FormSection from '@/dashboard/resume/components/FormSection';
import AiAgentPanel from '@/dashboard/resume/components/AiAgentPanel';
import ResumePreview from '@/dashboard/resume/components/ResumePreview';
import { toast } from 'sonner';

export default function Editor() {
  const { resumeId } = useParams();
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [loading, setLoading] = useState(true);
  const [templateId, setTemplateId] = useState(resumeInfo?.templateId || 1);

  useEffect(() => {
    let mounted = true;
    GlobalApi.GetResumeById(resumeId)
      .then((resp) => {
        const resume = resp.data.resume || resp.data;
        if (mounted) {
          setResumeInfo(fromBackend(resume));
          setTemplateId(resume.template_id || 1);
        }
      })
      .catch(() => toast('Failed to load resume'))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [resumeId, setResumeInfo]);

  const setTemplate = (id) => {
    setTemplateId(id);
    setResumeInfo({ ...resumeInfo, templateId: id });
    GlobalApi.UpdateResumeDetail(resumeId, { template_id: id }).catch(() => toast('Template update failed'));
  };

  if (loading) return <div className='p-10 text-muted-foreground'>Loading resume…</div>;

  return (
    <div className='p-4 md:p-6 gap-6 grid grid-cols-1 md:grid-cols-12'>
      <aside className='md:col-span-5 space-y-6 border-r border-border pr-6'>
        <div className='flex items-center justify-between mb-2'>
          <Button asChild size='sm' variant='outline'>
            <a href='/dashboard'>← Back to dashboard</a>
          </Button>
          <span className='text-xs font-medium text-muted-foreground uppercase tracking-wider'>Editor</span>
        </div>
        <FormSection />
        <AiAgentPanel resumeId={resumeId} />
      </aside>

      <section className='md:col-span-7 space-y-4'>
        <div className='flex items-center justify-between'>
          <h2 className='font-serif font-bold text-lg text-foreground'>Live preview</h2>
          <div className='flex gap-2'>
            <span className='text-xs text-muted-foreground'>Template</span>
            <Button
              variant={templateId === 1 ? 'default' : 'outline'}
              size='sm'
              onClick={() => setTemplate(1)}
            >
              Classic
            </Button>
            <Button
              variant={templateId === 2 ? 'default' : 'outline'}
              size='sm'
              onClick={() => setTemplate(2)}
            >
              Modern
            </Button>
          </div>
        </div>
        <div className='border rounded-lg bg-white p-1 md:p-4 min-h-[600px]'>
          <ResumePreview />
        </div>
        <div className='flex justify-end'>
          <Button asChild>
            <a href={`/my-resume/${resumeId}/view`}>Open full view</a>
          </Button>
        </div>
      </section>
    </div>
  );
}
