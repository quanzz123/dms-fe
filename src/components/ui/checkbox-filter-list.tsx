import { Checkbox } from '@/components/ui/checkbox';

export interface CheckboxFilterOption {
  value: string;
  label: string;
}

interface CheckboxFilterListProps {
  options: CheckboxFilterOption[];
  selected: string[];
  onChange: (values: string[]) => void;
  // Nhãn ô chọn tất cả
  allLabel?: string;
}

// Danh sách checkbox cho bộ lọc chọn nhiều giá trị, có ô "Tất cả" (chỉ được tick khi đã chọn đủ mọi mục)
export function CheckboxFilterList({
  options,
  selected,
  onChange,
  allLabel = 'Tất cả'
}: CheckboxFilterListProps) {
  const allSelected = options.length > 0 && selected.length === options.length;

  return (
    <div className='rounded-md border p-1'>
      <label className='hover:bg-accent flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm font-medium'>
        <Checkbox
          checked={allSelected}
          onCheckedChange={(checked) =>
            onChange(checked === true ? options.map((option) => option.value) : [])
          }
        />
        {allLabel}
      </label>
      {options.map((option) => (
        <label
          key={option.value}
          className='hover:bg-accent flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm'
        >
          <Checkbox
            checked={selected.includes(option.value)}
            onCheckedChange={(checked) =>
              onChange(
                checked === true
                  ? [...selected, option.value]
                  : selected.filter((item) => item !== option.value)
              )
            }
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
