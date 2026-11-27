import { Button } from '@/components/ui/button';
import { Brain, LoaderCircle } from 'lucide-react';
import React, { useState } from 'react';
import { BtnBold, BtnBulletList, BtnItalic, BtnLink, BtnNumberedList, BtnStrikeThrough, BtnUnderline, Editor, EditorProvider, Separator, Toolbar } from 'react-simple-wysiwyg';
import { enhanceBullets, hasAI } from '@/service/AIModal';
import { toast } from 'sonner';

export default function RichTextEditor({ onChange, positionTitle, value }) {
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!positionTitle?.trim()) {
      toast('Add a position title first');
      return;
    }
    if (!hasAI) {
      toast('Add a Google AI key to enhance bullets');
      return;
    }
    setLoading(true);
    try {
      const html = await enhanceBullets(positionTitle, value);
      onChange(html);
      toast('Draft bullets are ready. Delete any line that is not your work.');
    } catch (err) {
      toast(err.message || 'Could not enhance this section');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className='flex justify-between items-end gap-3 my-2'>
        <label className='text-sm text-foreground'>What you did</label>
        <Button
          variant='outline'
          size='sm'
          onClick={generate}
          disabled={loading}
          type='button'
          className='flex gap-2'
        >
          {loading ? <LoaderCircle className='animate-spin' /> : <Brain className='h-4 w-4' />}
          Enhance bullets
        </Button>
      </div>
      <EditorProvider>
        <Editor value={value || ''} onChange={(event) => onChange(event.target.value)}>
          <Toolbar>
            <BtnBold />
            <BtnItalic />
            <BtnUnderline />
            <BtnStrikeThrough />
            <Separator />
            <BtnNumberedList />
            <BtnBulletList />
            <Separator />
            <BtnLink />
          </Toolbar>
        </Editor>
      </EditorProvider>
    </div>
  );
}
