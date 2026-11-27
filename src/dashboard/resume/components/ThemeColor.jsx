import React, { useContext, useState } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { LayoutGrid } from 'lucide-react';
import { ResumeInfoContext } from '@/context/ResumeInfoContext';
import GlobalApi from '@/service/GlobalApi';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';

export default function ThemeColor() {
  const colors = [
    '#1F6F68', '#1B2421', '#0EA5E9', '#7C3AED', '#BE185D',
    '#047857', '#D97706', '#4338CA', '#DB2777', '#0F766E',
  ];

  const { resumeInfo, setResumeInfo } = useContext(ResumeInfoContext);
  const [selectedColor, setSelectedColor] = useState(resumeInfo?.themeColor || colors[0]);
  const { resumeId } = useParams();

  const onColorSelect = (color) => {
    setSelectedColor(color);
    setResumeInfo((prev) => ({ ...prev, themeColor: color }));
    GlobalApi.UpdateResumeDetail(resumeId, { theme_color: color })
      .then(() => toast('Theme updated'))
      .catch(() => toast('Failed to update theme'));
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='outline' size='sm' className='flex gap-2'>
          <LayoutGrid /> Theme
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <h2 className='mb-2 text-sm font-bold text-foreground'>Theme color</h2>
        <div className='grid grid-cols-5 gap-2'>
          {colors.map((color) => (
            <button
              key={color}
              type='button'
              aria-label={`Use color ${color}`}
              aria-pressed={selectedColor === color}
              onClick={() => onColorSelect(color)}
              className={`h-6 w-6 rounded-full border ${selectedColor === color ? 'border-2 border-foreground' : 'border-transparent'}`}
              style={{ background: color }}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
