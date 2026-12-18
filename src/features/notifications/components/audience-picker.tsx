import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import type { AnnouncementSummary } from '../api/types';
import {
  ANNOUNCEMENT_AUDIENCE,
  AUDIENCE_HINT,
  AUDIENCE_LABEL,
  type AnnouncementAudience
} from '../constants';
import { formatCount } from '../utils';
import { AudienceIcon } from './announcement-badges';

const AUDIENCES = Object.values(ANNOUNCEMENT_AUDIENCE);

interface AudiencePickerProps {
  value: AnnouncementAudience;
  onChange: (value: AnnouncementAudience) => void;
  sizes?: AnnouncementSummary['audienceSizes'];
  selectedCount: number;
  disabled?: boolean;
}

// 4 thẻ chọn đối tượng, mỗi thẻ ghi số người sẽ nhận nếu gửi lúc này
export function AudiencePicker({
  value,
  onChange,
  sizes,
  selectedCount,
  disabled
}: AudiencePickerProps) {
  const countOf = (audience: AnnouncementAudience) => {
    if (audience === ANNOUNCEMENT_AUDIENCE.USERS) {
      return selectedCount > 0
        ? `${formatCount(selectedCount)} người đã chọn`
        : AUDIENCE_HINT[audience];
    }
    return sizes ? `≈ ${formatCount(sizes[audience])} người` : AUDIENCE_HINT[audience];
  };

  return (
    <div role='radiogroup' aria-label='Gửi tới' className='grid grid-cols-2 gap-2'>
      {AUDIENCES.map((audience) => {
        const checked = value === audience;
        return (
          <button
            key={audience}
            type='button'
            role='radio'
            aria-checked={checked}
            disabled={disabled}
            onClick={() => onChange(audience)}
            className={cn(
              'bg-card focus-visible:ring-ring/50 relative flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-60',
              checked ? 'border-primary bg-primary/5' : 'hover:border-primary/40'
            )}
          >
            <span
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-md',
                checked ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              )}
            >
              <AudienceIcon audience={audience} className='size-4' />
            </span>
            <span className='min-w-0'>
              <span className='block text-sm font-medium'>{AUDIENCE_LABEL[audience]}</span>
              <span className='text-muted-foreground block text-xs'>{countOf(audience)}</span>
            </span>
            {checked && (
              <Icons.circleCheck
                className='text-primary absolute top-2 right-2 size-4'
                aria-hidden='true'
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
