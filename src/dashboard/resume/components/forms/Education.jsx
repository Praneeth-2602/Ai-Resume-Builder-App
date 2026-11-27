import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { LoaderCircle } from 'lucide-react';
import React, { useContext, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { educationToBackend } from '@/lib/resumeTransforms';
import { toast } from 'sonner';

const blankEntry = () => ({
  universityName: '',
  degree: '',
  major: '',
  startDate: '',
  endDate: '',
  description: '',
});

export default function Education() {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();
  const [entries, setEntries] = useState([blankEntry()]);
  const [deletedIds, setDeletedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resumeInfo?.Education) setEntries(resumeInfo.Education);
  }, [resumeInfo]);

  const handleChange = (index, field, value) => {
    const next = entries.slice();
    next[index] = { ...next[index], [field]: value };
    setEntries(next);
  };

  const addEntry = () => setEntries([...entries, blankEntry()]);

  const removeEntry = (index) => {
    const entry = entries[index];
    const next = entries.filter((_, i) => i !== index);
    setEntries(next);
    if (entry && entry.id) setDeletedIds([...deletedIds, entry.id]);
    if (next.length === 0) setEntries([blankEntry()]);
  };

  const onSave = async () => {
    setLoading(true);
    try {
      await Promise.all(deletedIds.map((id) => GlobalApi.DeleteEducation(id)));
      for (const entry of entries) {
        const payload = educationToBackend([entry])[0];
        if (entry.id) {
          await GlobalApi.UpdateEducation(entry.id, payload);
        } else {
          const resp = await GlobalApi.CreateEducation(resumeId, payload);
          const created = resp.data.education || resp.data;
          const idx = entries.findIndex((e) => !e.id && e.universityName === entry.universityName);
          if (idx !== -1) {
            const updated = entries.slice();
            updated[idx] = { ...updated[idx], id: created.id };
            setEntries(updated);
          }
        }
      }
      setResumeInfo({ ...resumeInfo, Education: entries });
      setDeletedIds([]);
      toast('Education saved');
    } catch (err) {
      toast('Failed to save education');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-5 shadow-lg rounded-lg border-t-4 border-primary mt-10'>
      <h2 className='font-serif font-bold text-lg text-foreground mb-1'>Education</h2>
      <p className='text-muted-foreground text-sm mb-6'>Add your academic background.</p>
      <div>
        {entries.map((entry, index) => (
          <div key={entry.id ?? index} className='grid grid-cols-2 gap-3 border p-3 my-4 rounded-lg'>
            <div className='col-span-2'>
              <label className='text-xs text-foreground block mb-1'>University</label>
              <Input defaultValue={entry.universityName} onChange={(e) => handleChange(index, 'universityName', e.target.value)} />
            </div>
            <div>
              <label className='text-xs text-foreground block mb-1'>Degree</label>
              <Input defaultValue={entry.degree} onChange={(e) => handleChange(index, 'degree', e.target.value)} />
            </div>
            <div>
              <label className='text-xs text-foreground block mb-1'>Major</label>
              <Input defaultValue={entry.major} onChange={(e) => handleChange(index, 'major', e.target.value)} />
            </div>
            <div>
              <label className='text-xs text-foreground block mb-1'>Start date</label>
              <Input type='date' defaultValue={entry.startDate} onChange={(e) => handleChange(index, 'startDate', e.target.value)} />
            </div>
            <div>
              <label className='text-xs text-foreground block mb-1'>End date</label>
              <Input type='date' defaultValue={entry.endDate} onChange={(e) => handleChange(index, 'endDate', e.target.value)} />
            </div>
            <div className='col-span-2'>
              <label className='text-xs text-foreground block mb-1'>Description</label>
              <Textarea defaultValue={entry.description} onChange={(e) => handleChange(index, 'description', e.target.value)} />
            </div>
            <div className='col-span-2'>
              <button type='button' onClick={() => removeEntry(index)} className='text-xs text-destructive underline underline-offset-4'>Remove</button>
            </div>
          </div>
        ))}
      </div>
      <div className='flex justify-between mt-6'>
        <div className='flex gap-2'>
          <Button variant='outline' onClick={addEntry} className='text-primary'>+ Add education</Button>
          <Button variant='outline' onClick={() => setEntries(entries.slice(0, -1))} className='text-primary' disabled={entries.length <= 1}>
            &ndash; Remove last
          </Button>
        </div>
        <Button onClick={onSave} disabled={loading}>
          {loading ? <LoaderCircle className='mr-2 animate-spin' /> : 'Save'}
        </Button>
      </div>
    </div>
  );
}
