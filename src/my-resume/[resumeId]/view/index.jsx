import Header from '@/components/custom/Header';
import { Button } from '@/components/ui/button';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import ResumePreview from '@/dashboard/resume/components/ResumePreview';
import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { fromBackend } from '@/lib/resumeTransforms';
import { RWebShare } from 'react-web-share';

export default function ViewResume() {
  const { resumeId } = useParams();
  const [resumeInfo, setResumeInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    GlobalApi.GetResumeById(resumeId)
      .then((resp) => {
        const resume = resp.data.resume || resp.data;
        setResumeInfo(fromBackend(resume));
      })
      .catch((err) => setError(err.response?.data?.error || err.message || 'Failed to load resume'))
      .finally(() => setLoading(false));
  }, [resumeId]);

  const HandleDownload = () => window.print();

  if (loading) return <div className='p-10 text-muted-foreground'>Loading resume…</div>;
  if (error || !resumeInfo) {
    return (
      <div className='mx-auto max-w-lg px-6 py-16'>
        <Header />
        <h1 className='mt-10 font-serif text-4xl'>This resume did not load</h1>
        <p className='mt-3 text-muted-foreground'>{error || 'Resume not found.'}</p>
        <Button asChild className='mt-6'><Link to='/dashboard'>Back to resumes</Link></Button>
      </div>
    );
  }

  return (
    <ResumeInfoContext.Provider value={{ resumeInfo, setResumeInfo }}>
      <div id='no-print'>
        <Header />
        <div className='my-10 mx-10 md:mx-20 lg:mx-36'>
          <h2 className='text-center text-2xl font-serif font-bold text-foreground'>Your resume is ready</h2>
          <p className='text-center text-muted-foreground'>Download or share your resume.</p>
          <div className='flex justify-center gap-3 mt-10'>
            <Button asChild variant='outline'><Link to={`/dashboard/resume/${resumeId}/edit`}>Edit</Link></Button>
            <Button onClick={HandleDownload}>Download</Button>
            <RWebShare
              data={{
                text: 'Here is my resume',
                url: window.location.href,
                title: `${resumeInfo?.firstName || ''} ${resumeInfo?.lastName || ''} resume`.trim(),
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
