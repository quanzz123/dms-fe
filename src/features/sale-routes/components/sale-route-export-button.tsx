import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Icons } from '@/components/icons';
import { EXCEL_EXPORT_TYPE } from '../constants';
import { useRouteExport } from '../hooks/use-route-export';

// Chọn loại file là xuất ngay theo bộ lọc hiện tại; tiến độ hiện ở toast, xong thì tự tải file
export function SaleRouteExportButton() {
  const { exportFile, isExporting } = useRouteExport();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline' isLoading={isExporting}>
          <Icons.download className='size-4' />
          Xuất Excel
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem
          disabled={isExporting}
          onSelect={() => exportFile(EXCEL_EXPORT_TYPE.SUMMARY)}
        >
          Xuất tổng quan
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={isExporting}
          onSelect={() => exportFile(EXCEL_EXPORT_TYPE.DETAIL)}
        >
          Xuất chi tiết
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
