import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { staffOptionsQueryOptions } from '../api/queries';
import type { AnnouncementTarget, UserOption } from '../api/types';
import { ANNOUNCEMENT_MAX_USERS } from '../constants';

interface UserMultiSelectProps {
  value: number[];
  onChange: (value: number[]) => void;
  // Tên của người đã chọn từ trước (khi sửa), phòng khi họ không còn trong danh sách đang hoạt động
  knownTargets?: AnnouncementTarget[];
  invalid?: boolean;
  disabled?: boolean;
}

// Chọn nhiều người nhận, chia nhóm Sale / Giao hàng, có tìm theo tên
export function UserMultiSelect({
  value,
  onChange,
  knownTargets = [],
  invalid,
  disabled
}: UserMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const { data, isPending, isError, refetch } = useQuery(staffOptionsQueryOptions());
  const selected = useMemo(() => new Set(value), [value]);

  const nameById = useMemo(() => {
    const map = new Map<number, string>();
    knownTargets.forEach((target) =>
      map.set(target.userId, target.fullName ?? `#${target.userId}`)
    );
    [...(data?.sales ?? []), ...(data?.drivers ?? [])].forEach((user) =>
      map.set(user.id, user.fullName)
    );
    return map;
  }, [data, knownTargets]);

  const toggle = (id: number) => {
    if (selected.has(id)) onChange(value.filter((item) => item !== id));
    else if (value.length < ANNOUNCEMENT_MAX_USERS) onChange([...value, id]);
  };

  const toggleGroup = (users: UserOption[]) => {
    const ids = users.map((user) => user.id);
    const allSelected = ids.every((id) => selected.has(id));
    if (allSelected) onChange(value.filter((id) => !ids.includes(id)));
    else
      onChange(
        [...value, ...ids.filter((id) => !selected.has(id))].slice(0, ANNOUNCEMENT_MAX_USERS)
      );
  };

  const groups = [
    { label: 'NV kinh doanh', users: data?.sales ?? [] },
    { label: 'NV giao hàng', users: data?.drivers ?? [] }
  ];

  return (
    <div className='space-y-2'>
      {/* modal: để cuộn danh sách bằng con lăn chuột được khi ô nằm trong Dialog */}
      <Popover modal open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type='button'
            variant='outline'
            disabled={disabled}
            aria-invalid={invalid}
            className={cn(
              'w-full justify-between font-normal',
              value.length === 0 && 'text-muted-foreground',
              invalid && 'border-destructive'
            )}
          >
            <span className='flex items-center gap-2'>
              <Icons.search className='size-4' aria-hidden='true' />
              {value.length > 0 ? `Đã chọn ${value.length} người` : 'Tìm và chọn nhân viên...'}
            </span>
            <Icons.chevronsUpDown className='size-4 opacity-60' aria-hidden='true' />
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-(--radix-popover-trigger-width) p-0' align='start'>
          <Command>
            <CommandInput placeholder='Tìm tên nhân viên...' />
            <CommandList className='max-h-72'>
              {isPending ? (
                <div className='text-muted-foreground p-4 text-center text-sm'>Đang tải...</div>
              ) : isError ? (
                <div className='flex items-center justify-center gap-2 p-4 text-sm'>
                  Không tải được danh sách
                  <Button size='sm' variant='outline' onClick={() => refetch()}>
                    Thử lại
                  </Button>
                </div>
              ) : (
                <>
                  <CommandEmpty>Không tìm thấy nhân viên</CommandEmpty>
                  {groups.map((group) =>
                    group.users.length > 0 ? (
                      <CommandGroup key={group.label} heading={group.label}>
                        <CommandItem
                          value={`__all__${group.label}`}
                          onSelect={() => toggleGroup(group.users)}
                          className='text-primary'
                        >
                          <Icons.checks className='size-4' aria-hidden='true' />
                          {group.users.every((user) => selected.has(user.id))
                            ? `Bỏ chọn tất cả ${group.label}`
                            : `Chọn tất cả ${group.label} (${group.users.length})`}
                        </CommandItem>
                        {group.users.map((user) => (
                          <CommandItem
                            key={user.id}
                            value={`${user.fullName} ${user.id}`}
                            onSelect={() => toggle(user.id)}
                          >
                            <span
                              className={cn(
                                'flex size-4 items-center justify-center rounded-sm border',
                                selected.has(user.id)
                                  ? 'bg-primary border-primary text-primary-foreground'
                                  : 'border-input'
                              )}
                            >
                              {selected.has(user.id) && (
                                <Icons.check className='size-3' aria-hidden='true' />
                              )}
                            </span>
                            {user.fullName}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    ) : null
                  )}
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {value.length > 0 && (
        <div className='flex max-h-28 flex-wrap gap-1.5 overflow-y-auto'>
          {value.map((id) => (
            <Badge key={id} variant='secondary' className='gap-1 py-1 pr-1 pl-2.5 font-normal'>
              {nameById.get(id) ?? `#${id}`}
              <button
                type='button'
                disabled={disabled}
                aria-label={`Bỏ ${nameById.get(id) ?? id}`}
                onClick={() => toggle(id)}
                className='hover:bg-foreground/10 rounded-full p-0.5'
              >
                <Icons.close className='size-3' aria-hidden='true' />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
