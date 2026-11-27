import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { LoaderCircle } from 'lucide-react';
import React, { useContext, useState, useEffect } from 'react';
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

export default function Experience() {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();
  const [entries, setEntries] = useState([]);
  const [deletedIds, setDeletedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resumeInfo?.Experience) setEntries(resumeInfo.Experience);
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
  };

  const toggleWorking = (index) => {
    const next = entries.slice();
    next[index] = { ...next[index], currentlyWorking: !next[index].currentlyWorking };
    setEntries(next);
  };

  const onSave = async () => {
    setLoading(true);
    try {
      // Delete removed entries.
      await Promise.all(deletedIds.map((id) => GlobalApi.DeleteExperience(id)));
      // Upsert remaining entries.
      for (const entry of entries) {
        const payload = experienceToBackend([entry])[0];
        if (entry.id) {
          await GlobalApi.UpdateExperience(entry.id, payload);
        } else {
          const resp = await GlobalApi.CreateExperience(resumeId, payload);
          const created = resp.data.experience || resp.data;
          // Stamp the backend id so subsequent saves update instead of create.
          const idx = entries.findIndex((e) => !e.id && e.title === entry.title && e.companyName === entry.companyName);
          if (idx !== -1) {
            const updated = entries.slice();
            updated[idx] = { ...updated[idx], id: created.id };
            setEntries(updated);
            setResumeInfo({ ...resumeInfo, Experience: updated });
          }
        }
      }
      setResumeInfo({ ...resumeInfo, Experience: entries });
      setDeletedIds([]);
      toast('Experience saved');
    } catch (err) {
      toast('Failed to save experience');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-5 shadow-lg rounded-lg border-t-4 border-primary mt-10'>
      <h2 className='font-serif font-bold text-lg text-foreground mb-1'>Professional experience</h2>
      <p className='text-muted-foreground text-sm mb-6'>Add your work history.</p>
      <div>
        {entries.map((entry, index) => (
          <div key={entry.id ?? index} className='grid grid-cols-2 gap-3 border p-3 my-4 rounded-lg'>
            <div>
              <label className='text-xs text-foreground block mb-1'>Position title</label>
              <Input name='title' defaultValue={entry.title} onChange={(e) => handleChange(index, 'title', e.target.value)} />
            </div>
            <div>
              <label className='text-xs text-foreground block mb-1'>Company</label>
              <Input name='companyName' defaultValue={entry.companyName} onChange={(e) => handleChange(index, 'companyName', e.target.value)} />
            </div>
            <div>
              <label className='text-xs text-foreground block mb-1'>City</label>
              <Input defaultValue={entry.city} onChange={(e) => handleChange(index, 'city', e.target.value)} />
            </div>
            <div>
              <label className='text-xs text-foreground block mb-1'>State</label>
              <Input defaultValue={entry.state} onChange={(e) => handleChange(index, 'state', e.target.value)} />
            </div>
            <div>
              <label className='text-xs text-foreground block mb-1'>Start date</label>
              <Input type='date' defaultValue={entry.startDate} onChange={(e) => handleChange(index, 'startDate', e.target.value)} />
            </div>
            <div>
              <label className='text-xs text-foreground block mb-1'>End date</label>
              <Input type='date' defaultValue={entry.endDate} onChange={(e) => handleChange(index, 'endDate', e.target.value)} />
            </div>
            <div className='col-span-2 flex items-end gap-2'>
              <label className='text-xs text-foreground mb-2'>Currently working here</label>
              <button type='button' onClick={() => toggleWorking(index)} className={`rounded border p-1 text-xs ${entry.currentlyWorking ? 'bg-primary text-white border-primary' : ''}`}>
                {entry.currentlyWorking ? 'Yes' : 'No'}
              </button>
            </div>
            <div className='col-span-2'>
              <label className='text-xs text-foreground block mb-1'>Work summary</label>
              <RichTextEditor
                index={index}
                defaultValue={entry.workSummery}
                onRichTextEditorChange={(v) => handleChange(index, 'workSummery', v)}
              />
            </div>
            <div className='col-span-2'>
              <button type='button' onClick={() => removeEntry(index)} className='text-xs text-destructive underline underline-offset-4'>Remove</button>
            </div>
          </div>
        ))}
      </div>
      <div className='flex justify-between mt-6'>
        <div className='flex gap-2'>
          <Button variant='outline' onClick={addEntry} className='text-primary'>+ Add experience</Button>
          <Button variant='outline' onClick={() => setEntries(entries.slice(0, -1))} className='text-primary' disabled={entries.length === 0}>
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
