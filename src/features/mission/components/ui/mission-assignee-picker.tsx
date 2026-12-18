import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { USER_ROLE, type UserRole } from '@/constants';
import { cn } from '@/lib/utils';
import type { MissionUser } from '../../api/types';
import { MISSION_USER_ROLE_LABEL } from '../../constants';

const ALL_ROLES = 'all';
const SELECTED_ONLY = 'selected';
const ROLE_FILTER_OPTIONS: UserRole[] = [USER_ROLE.SALE, USER_ROLE.DRIVER];

interface MissionAssigneePickerProps {
  value: number[];
  onChange: (ids: number[]) => void;
  users: MissionUser[];
  // Người đã có sẵn trong nhiệm vụ: người mới chọn thêm có chữ "Mới thêm"
  initialIds?: number[];
  // Người đã hoàn thành: nền xám, ghi "Đã hoàn thành" và không cho bỏ chọn
  completedIds?: number[];
  isPending?: boolean;
  invalid?: boolean;
  className?: string;
}

// Chọn người nhận: tìm + lọc vai trò, thanh số đã chọn (chọn tất cả / bỏ chọn), danh sách một cột có checkbox.
// Danh sách là vùng cuộn duy nhất, cao theo khung chứa (className của khung quyết định chiều cao)
export function MissionAssigneePicker({
  value,
  onChange,
  users,
  initialIds = [],
  completedIds = [],
  isPending,
  invalid,
  className
}: MissionAssigneePickerProps) {
  const [keyword, setKeyword] = useState('');
  const [role, setRole] = useState<string>(ALL_ROLES);

  const isLocked = (id: number) => completedIds.includes(id);
  const selectedCount = value.length;

  const filteredUsers = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return users.filter(
      (user) =>
        (role === ALL_ROLES ||
          (role === SELECTED_ONLY ? value.includes(user.id) : user.role === role)) &&
        (!query || user.fullName.toLowerCase().includes(query))
    );
  }, [users, keyword, role, value]);

  const toggle = (id: number) => {
    if (isLocked(id)) return;
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  };

  // Chọn tất cả người đang hiện trong danh sách (theo tìm kiếm và bộ lọc)
  const selectVisible = () => {
    const added = filteredUsers
      .map((user) => user.id)
      .filter((id) => !value.includes(id) && !isLocked(id));
    onChange([...value, ...added]);
  };
  // Bỏ chọn mọi người, trừ người không đổi được (đã hoàn thành)
  const clearSelection = () => onChange(value.filter(isLocked));

  const canSelectVisible = filteredUsers.some(
    (user) => !value.includes(user.id) && !isLocked(user.id)
  );
  const canClear = value.some((id) => !isLocked(id));

  return (
    <div
      className={cn(
        'flex min-h-0 flex-col overflow-hidden rounded-lg border',
        invalid && 'border-destructive',
        className
      )}
    >
      <div className='flex flex-wrap gap-2 border-b p-3'>
        <Input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder='Tìm tên nhân viên...'
          aria-label='Tìm nhân viên'
          className='min-w-40 flex-1'
        />
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className='w-40' aria-label='Lọc người nhận'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_ROLES}>Tất cả vai trò</SelectItem>
            {ROLE_FILTER_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {MISSION_USER_ROLE_LABEL[option]}
              </SelectItem>
            ))}
            <SelectItem value={SELECTED_ONLY}>Đã chọn ({selectedCount})</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className='bg-muted/40 flex items-center justify-between gap-2 border-b px-3 py-1.5'>
        <span className='text-sm'>
          Đã chọn <span className='font-semibold'>{selectedCount}</span> người
        </span>
        <div className='flex items-center gap-1'>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            className='text-primary'
            disabled={!canSelectVisible}
            onClick={selectVisible}
          >
            Chọn tất cả
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            disabled={!canClear}
            onClick={clearSelection}
          >
            Bỏ chọn
          </Button>
        </div>
      </div>

      {isPending ? (
        <p className='text-muted-foreground py-6 text-center text-sm'>Đang tải nhân viên...</p>
      ) : filteredUsers.length === 0 ? (
        <p className='text-muted-foreground py-6 text-center text-sm'>Không tìm thấy nhân viên</p>
      ) : (
        <ul className='min-h-0 flex-1 divide-y overflow-y-auto'>
          {filteredUsers.map((user) => {
            const checked = value.includes(user.id);
            const locked = isLocked(user.id);
            const note = completedIds.includes(user.id)
              ? 'Đã hoàn thành'
              : checked && initialIds.length > 0 && !initialIds.includes(user.id)
                ? 'Mới thêm'
                : null;
            return (
              <li key={user.id}>
                <label
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 transition-colors',
                    locked ? 'bg-muted cursor-not-allowed' : 'hover:bg-muted/50 cursor-pointer',
                    checked && !locked && 'bg-primary/5'
                  )}
                >
                  <Checkbox
                    checked={checked}
                    disabled={locked}
                    onCheckedChange={() => toggle(user.id)}
                  />
                  <span className='min-w-0 flex-1 truncate text-sm font-medium'>
                    {user.fullName}
                  </span>
                  {note && (
                    <span
                      className={cn(
                        'shrink-0 text-xs',
                        note === 'Mới thêm' ? 'text-primary' : 'text-muted-foreground'
                      )}
                    >
                      {note}
                    </span>
                  )}
                  <span className='text-muted-foreground w-24 shrink-0 text-right text-xs'>
                    {MISSION_USER_ROLE_LABEL[user.role]}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
