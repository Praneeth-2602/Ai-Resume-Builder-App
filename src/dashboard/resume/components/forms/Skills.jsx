import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import { LoaderCircle } from 'lucide-react';
import React, { useContext, useState } from 'react';
import { useParams } from 'react-router-dom';
import GlobalApi from '@/service/GlobalApi';
import { skillsToBackend } from '@/lib/resumeTransforms';
import { toast } from 'sonner';
import { Rating } from '@smastrom/react-rating';
import '@smastrom/react-rating/style.css';

const blankEntry = () => ({ name: '', rating: 0 });

export default function Skills() {
  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const { resumeId } = useParams();
  const [entries, setEntries] = useState(() => {
    const list = resumeInfo?.skills || [];
    return list.length ? list : [blankEntry()];
  });
  const [deletedIds, setDeletedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (index, field, value) => {
    const next = entries.slice();
    next[index] = { ...next[index], [field]: value };
    setEntries(next);
  };

  const addEntry = () => setEntries([...entries, blankEntry()]);

  const removeEntry = (index) => {
    const entry = entries[index];
    const next = entries.filter((_, i) => i !== index);
    setEntries(next.length ? next : [blankEntry()]);
    if (entry?.id) setDeletedIds([...deletedIds, entry.id]);
  };

  const onSave = async () => {
    setLoading(true);
    try {
      await Promise.all(deletedIds.map((id) => GlobalApi.DeleteSkill(id)));
      const saved = [];
      for (const entry of entries) {
        if (!entry.id && !entry.name?.trim()) continue;
        const payload = skillsToBackend([entry])[0];
        if (entry.id) {
          await GlobalApi.UpdateSkill(entry.id, payload);
          saved.push(entry);
        } else {
          const resp = await GlobalApi.CreateSkill(resumeId, payload);
          const created = resp.data.skills || resp.data;
          saved.push({ ...entry, id: created.id });
        }
      }
      setResumeInfo((prev) => ({ ...prev, skills: saved }));
      setEntries(saved.length ? saved : [blankEntry()]);
      setDeletedIds([]);
      toast('Skills saved');
    } catch (err) {
      toast(err.response?.data?.error || err.message || 'Failed to save skills');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='p-5 shadow-lg rounded-lg border-t-4 border-primary mt-10'>
      <h2 className='font-serif font-bold text-lg text-foreground mb-1'>Skills</h2>
      <p className='text-muted-foreground text-sm mb-6'>Add your key professional skills.</p>
      <div>
        {entries.map((entry, index) => (
          <div key={entry.id ?? index} className='flex justify-between items-center border p-3 my-2 rounded-lg'>
            <Input
              className='w-full max-w-[200px]'
              value={entry.name || ''}
              onChange={(e) => handleChange(index, 'name', e.target.value)}
            />
            <Rating
              style={{ maxWidth: 120 }}
              value={entry.rating}
              onChange={(v) => handleChange(index, 'rating', v)}
            />
            <button type='button' onClick={() => removeEntry(index)} className='text-xs text-destructive underline underline-offset-4'>Remove</button>
          </div>
        ))}
      </div>
      <div className='flex justify-between mt-6'>
        <div className='flex gap-2'>
          <Button variant='outline' onClick={addEntry} className='text-primary'>+ Add skill</Button>
          <Button variant='outline' type='button' onClick={() => removeEntry(entries.length - 1)} className='text-primary' disabled={entries.length === 0}>
            Remove last
          </Button>
        </div>
        <Button onClick={onSave} disabled={loading}>
          {loading ? <LoaderCircle className='mr-2 animate-spin' /> : 'Save'}
        </Button>
      </div>
    </div>
  );
}
