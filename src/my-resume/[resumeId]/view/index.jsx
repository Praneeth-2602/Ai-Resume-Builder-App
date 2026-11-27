import Header from '@/components/custom/Header';
import { Button } from '@/components/ui/button';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import ResumePreview from '@/dashboard/resume/components/ResumePreview';
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { fromBackend } from '@/lib/resumeTransforms';
import { RWebShare } from 'react-web-share';
import { toast } from 'sonner';

export default function ViewResume() {
  const { resumeId } = useParams();
  const [resumeInfo, setResumeInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const baseUrl = import.meta.env.VITE_API_BASE_URL || window.location.origin;

  useEffect(() => {
    GlobalApi.GetResumeById(resumeId)
      .then((resp) => {
        const resume = resp.data.resume || resp.data;
        setResumeInfo(fromBackend(resume));
      })
      .catch(() => toast('Failed to load resume'))
      .finally(() => setLoading(false));
  }, [resumeId]);

  const HandleDownload = () => window.print();

  if (loading) return <div className='p-10 text-muted-foreground'>Loading resume…</div>;

  return (
    <ResumeInfoContext.Provider value={{ resumeInfo, setResumeInfo }}>
      <div id='no-print'>
        <Header />
        <div className='my-10 mx-10 md:mx-20 lg:mx-36'>
          <h2 className='text-center text-2xl font-serif font-bold text-foreground'>Your resume is ready</h2>
          <p className='text-center text-muted-foreground'>Download or share your resume.</p>
          <div className='flex justify-center gap-3 mt-10'>
            <Button onClick={HandleDownload}>Download (Print)</Button>
            <RWebShare
              data={{
                text: 'Here is my resume',
                url: `${baseUrl}/my-resume/${resumeId}/view`,
                title: `${resumeInfo?.firstName} ${resumeInfo?.lastName} resume`,
              }}
            >
              <Button variant='outline'>Share</Button>
            </RWebShare>
          </div>
        </div>
      </div>
      <div id='print-area' className='my-10 mx-10 md:mx-20 lg:mx-36'>
        <ResumePreview />
      </div>
    </ResumeInfoContext.Provider>
  );
}
