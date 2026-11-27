import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { LoaderCircle } from 'lucide-react';
import React, { useContext, useState } from 'react';
import { useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { experienceToBackend } from '@/lib/resumeTransforms';
import { toast } from 'sonner';
import RichTextEditor from '../RichTextEditor';

const blankEntry = () => ({
  title: '',
  companyName: '',
  city: '',
  state: '',
  startDate: '',
  endDate: '',
  currentlyWorking: false,
  workSummery: '',
});

const isBlank = (entry) => !entry.title && !entry.companyName && !entry.city && !entry.state && !entry.workSummery;

export default function Experience() {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();
  const [entries, setEntries] = useState(() => resumeInfo?.Experience || []);
  const [deletedIds, setDeletedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const commit = (next) => {
    setEntries(next);
    setResumeInfo((prev) => ({ ...prev, Experience: next }));
  };

  const handleChange = (index, field, value) => {
    const next = entries.slice();
    next[index] = { ...next[index], [field]: value };
    commit(next);
  };

  const addEntry = () => commit([...entries, blankEntry()]);

  const removeEntry = (index) => {
    const entry = entries[index];
    const next = entries.filter((_, itemIndex) => itemIndex !== index);
    if (entry?.id) setDeletedIds((ids) => [...ids, entry.id]);
    commit(next);
  };

  const onSave = async () => {
    setLoading(true);
    try {
      await Promise.all(deletedIds.map((id) => GlobalApi.DeleteExperience(id)));
      const saved = [];
      for (const entry of entries) {
        if (!entry.id && isBlank(entry)) continue;
        const payload = experienceToBackend([entry])[0];
        if (entry.id) {
          await GlobalApi.UpdateExperience(entry.id, payload);
          saved.push(entry);
        } else {
          const resp = await GlobalApi.CreateExperience(resumeId, payload);
          const created = resp.data.experience || resp.data;
          saved.push({ ...entry, id: created.id });
        }
      }
      setDeletedIds([]);
      setResumeInfo((prev) => ({ ...prev, Experience: saved }));
      toast('Experience saved');
    } catch (err) {
      toast(err.response?.data?.error || err.message || 'Failed to save experience');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='border border-border bg-card p-5'>
      <h2 className='font-serif text-2xl'>Experience</h2>
      <p className='mt-1 text-sm text-muted-foreground'>Add the roles you want a reader to see. Save to keep them on your account.</p>
      <div>
        {entries.map((entry, index) => (
          <div key={entry.id ?? `new-${index}`} className='my-4 grid grid-cols-2 gap-3 border border-border p-3'>
            <div>
              <label className='mb-1 block text-sm'>Position</label>
              <Input value={entry.title || ''} onChange={(event) => handleChange(index, 'title', event.target.value)} />
            </div>
            <div>
              <label className='mb-1 block text-sm'>Company</label>
              <Input value={entry.companyName || ''} onChange={(event) => handleChange(index, 'companyName', event.target.value)} />
            </div>
            <div>
              <label className='mb-1 block text-sm'>City</label>
              <Input value={entry.city || ''} onChange={(event) => handleChange(index, 'city', event.target.value)} />
            </div>
            <div>
              <label className='mb-1 block text-sm'>State</label>
              <Input value={entry.state || ''} onChange={(event) => handleChange(index, 'state', event.target.value)} />
            </div>
            <div>
              <label className='mb-1 block text-sm'>Start date</label>
              <Input type='date' value={entry.startDate || ''} onChange={(event) => handleChange(index, 'startDate', event.target.value)} />
            </div>
            <div>
              <label className='mb-1 block text-sm'>End date</label>
              <Input type='date' value={entry.endDate || ''} disabled={!!entry.currentlyWorking} onChange={(event) => handleChange(index, 'endDate', event.target.value)} />
            </div>
            <label className='col-span-2 flex items-center gap-2 text-sm'>
              <input type='checkbox' checked={!!entry.currentlyWorking} onChange={() => handleChange(index, 'currentlyWorking', !entry.currentlyWorking)} />
              I currently work here
            </label>
            <div className='col-span-2'>
              <RichTextEditor
                positionTitle={entry.title}
                value={entry.workSummery}
                onChange={(html) => handleChange(index, 'workSummery', html)}
              />
            </div>
            <div className='col-span-2'>
              <button type='button' onClick={() => removeEntry(index)} className='text-sm text-destructive underline underline-offset-4'>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className='mt-6 flex flex-wrap items-center justify-between gap-3'>
        <Button variant='outline' type='button' onClick={addEntry}>Add experience</Button>
        <Button type='button' onClick={onSave} disabled={loading}>
          {loading ? <LoaderCircle className='mr-2 animate-spin' /> : 'Save'}
        </Button>
      </div>
    </div>
  );
}
