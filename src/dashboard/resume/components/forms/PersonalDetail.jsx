import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { LoaderCircle } from 'lucide-react';
import React, { useContext, useState } from 'react';
import { useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { toBackend } from '@/lib/resumeTransforms';
import { toast } from 'sonner';

export default function PersonalDetail({ enabledNext }) {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();
  const [loading, setLoading] = useState(false);

  if (!resumeInfo) return null;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setResumeInfo({ ...resumeInfo, [name]: value });
  };

  const onSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await GlobalApi.UpdateResumeDetail(resumeId, toBackend(resumeInfo));
      enabledNext(true);
      toast('Details updated');
    } catch (err) {
      toast('Failed to save details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-5 shadow-lg rounded-lg border-t-4 border-primary mt-10'>
      <h2 className='font-serif font-bold text-lg text-foreground mb-1'>Personal detail</h2>
      <p className='text-muted-foreground text-sm mb-6'>Get started with the basics.</p>
      <form onSubmit={onSave} id='save-form' className='grid grid-cols-2 mt-4 gap-4'>
        <div className='col-span-2 sm:col-span-1'>
          <label className='text-sm text-foreground block mb-1'>First name</label>
          <Input name='firstName' defaultValue={resumeInfo.firstName} required onChange={handleInputChange} />
        </div>
        <div className='col-span-2 sm:col-span-1'>
          <label className='text-sm text-foreground block mb-1'>Last name</label>
          <Input name='lastName' defaultValue={resumeInfo.lastName} required onChange={handleInputChange} />
        </div>
        <div className='col-span-2'>
          <label className='text-sm text-foreground block mb-1'>Job title</label>
          <Input name='jobTitle' defaultValue={resumeInfo.jobTitle} required onChange={handleInputChange} />
        </div>
        <div className='col-span-2'>
          <label className='text-sm text-foreground block mb-1'>Address</label>
          <Input name='address' defaultValue={resumeInfo.address} onChange={handleInputChange} />
        </div>
        <div className='col-span-2 sm:col-span-1'>
          <label className='text-sm text-foreground block mb-1'>Phone</label>
          <Input name='phone' defaultValue={resumeInfo.phone} onChange={handleInputChange} />
        </div>
        <div className='col-span-2 sm:col-span-1'>
          <label className='text-sm text-foreground block mb-1'>Email</label>
          <Input name='email' type='email' defaultValue={resumeInfo.email} onChange={handleInputChange} />
        </div>
      </form>
      <div className='mt-6 flex justify-end'>
        <Button type='submit' form='save-form' disabled={loading}>
          {loading ? <LoaderCircle className='mr-2 animate-spin' /> : 'Save'}
        </Button>
      </div>
    </div>
  );
}
