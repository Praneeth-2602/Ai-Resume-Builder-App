import React, { useEffect, useState } from 'react';
import { useAuth } from '@/auth/authContext';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import GlobalApi from '@/service/GlobalApi';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { MoreVertical } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchResumes();
  }, [user]);

  const fetchResumes = async () => {
    setLoading(true);
    try {
      const resp = await GlobalApi.GetUserResumes();
      setResumes(resp.data.resumes || resp.data || []);
    } catch (err) {
      toast('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const onCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const resp = await GlobalApi.CreateNewResume({
        title,
        user_email: user?.email,
        user_name: user?.name,
        first_name: user?.name?.split(' ')[0] || '',
        last_name: user?.name?.split(' ').slice(1).join(' ') || '',
        theme_color: '#B45309',
        template_id: 1,
      });
      const created = resp.data.resume || resp.data;
      setCreating(false);
      setOpen(false);
      setTitle('');
      navigate(`/dashboard/resume/${created.id}/edit`);
    } catch (err) {
      setCreating(false);
      toast(err.message || 'Failed to create resume');
    }
  };

  return (
    <div className='px-6 py-8 md:px-12'>
      <div className='flex items-center justify-between mb-8'>
        <div>
          <h1 className='font-serif font-bold text-3xl text-foreground'>My resumes</h1>
          <p className='text-muted-foreground'>Create and edit your resumes.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className='mr-2' /> New resume
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New resume</DialogTitle>
              <DialogDescription>Give your resume a title.</DialogDescription>
            </DialogHeader>
            <form onSubmit={onCreate} className='space-y-4 pt-4'>
              <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder='e.g. Software Engineer Resume' />
              <div className='flex justify-end gap-2'>
                <Button onClick={() => setOpen(false)} variant='ghost'>Cancel</Button>
                <Button type='submit' disabled={creating || !title}>
                  {creating ? <Loader2 className='mr-2 animate-spin' /> : 'Create'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className='h-64 flex items-center justify-center'>Loading…</div>
      ) : resumes.length === 0 ? (
        <div className='flex flex-col items-center justify-center h-64 text-muted-foreground'>
          No resumes yet. Create your first one.
        </div>
      ) : (
        <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
          {resumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} onRefresh={fetchResumes} />
          ))}
        </div>
      )}
    </div>
  );
}

function ResumeCard({ resume, onRefresh }) {
  const navigate = useNavigate();
  const [openDelete, setOpenDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const onDelete = async () => {
    setDeleting(true);
    try {
      await GlobalApi.DeleteResumeById(resume.id);
      toast('Resume deleted');
      onRefresh();
    } catch (err) {
      toast('Failed to delete');
    } finally {
      setDeleting(false);
      setOpenDelete(false);
    }
  };

  return (
    <div className='border rounded p-5 hover:border-primary/50 transition'>
      <div className='flex items-center justify-between mb-3'>
        <h2 className='font-serif font-bold text-lg text-foreground'>{resume.title}</h2>
        <AlertDialog open={openDelete} onOpenChange={setOpenDelete}>
          <AlertDialogTrigger asChild>
            <button className='rounded p-2 hover:bg-muted text-muted-foreground'>
              <MoreVertical className='h-4 w-4' />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete resume?</AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setOpenDelete(false)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={onDelete} disabled={deleting}>
                {deleting ? <Loader2 className='mr-2 animate-spin' /> : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <p className='text-sm text-muted-foreground mb-4'>
        {resume.summary || 'No summary yet.'}
      </p>
      <div className='flex sm:flex-col gap-2'>
        <Link to={`/dashboard/resume/${resume.id}/edit`}>
          <Button variant='outline' className='w-full sm:w-auto'>Edit</Button>
        </Link>
        <Link to={`/my-resume/${resume.id}/view`}>
          <Button variant='ghost' size='sm' className='w-full sm:w-auto'>View</Button>
        </Link>
      </div>
    </div>
  );
}
