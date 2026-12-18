import { type Row, type Table as TanstackTable, flexRender } from '@tanstack/react-table';
import type * as React from 'react';
import { Fragment, useEffect, useRef, useState } from 'react';

import { DataTablePagination } from '@/components/ui/table/data-table-pagination';
import { DataTableSkeletonRows } from '@/components/ui/table/data-table-skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { getCommonPinningStyles } from '@/lib/data-table';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

const ACTIONS_COLUMN_ID = 'actions';

// Viền của dòng đang mở vẽ bằng box-shadow inset trên từng ô, vì border trên <tr> không hiển thị
// ổn định khi bảng dùng border-collapse
// Viền vàng (amber-400) cùng tông với nền dòng đang mở (row-active)
const EXPANDED_EDGE_COLOR = 'oklch(0.828 0.189 84.429)';
const EXPANDED_EDGE = {
  top: `inset 0 1px 0 ${EXPANDED_EDGE_COLOR}`,
  bottom: `inset 0 -1px 0 ${EXPANDED_EDGE_COLOR}`,
  left: `inset 1px 0 0 ${EXPANDED_EDGE_COLOR}`,
  right: `inset -1px 0 0 ${EXPANDED_EDGE_COLOR}`
};

function joinShadows(...shadows: Array<string | false | undefined>) {
  return shadows.filter(Boolean).join(', ');
}

interface DataTableProps<TData> extends React.ComponentProps<'div'> {
  table: TanstackTable<TData>;
  actionBar?: React.ReactNode;
  renderSubComponent?: (props: { row: Row<TData> }) => React.ReactNode;
  onRowClick?: (row: Row<TData>) => void;
  // Tổng số dòng khi phân trang phía server (mặc định đếm các dòng của trang hiện tại)
  totalRows?: number;
  // Số dòng đã chọn, dùng khi bảng giữ lựa chọn qua nhiều trang
  selectedCount?: number;
  // true: bảng cao theo số dòng, chỉ cuộn ngang (dùng cho bảng nằm trong panel/dialog);
  // false: bảng của trang: cả trang cuộn, tiêu đề cột dính đầu màn hình, phân trang dính đáy
  fitContent?: boolean;
  hidePagination?: boolean;
  // Đang tải lần đầu: giữ toolbar, tiêu đề cột và phân trang thật, chỉ thay các dòng bằng ô giữ chỗ
  isLoading?: boolean;
  // Câu hiện trong bảng khi không có dòng nào (mặc định "Không có kết quả.")
  emptyMessage?: React.ReactNode;
  // Hàng tổng ở đầu phần thân bảng (khi có dữ liệu): nội dung theo id cột, cột không khai báo để trống
  summaryRow?: Record<string, React.ReactNode>;
}

export function DataTable<TData>({
  table,
  actionBar,
  renderSubComponent,
  onRowClick,
  totalRows,
  selectedCount,
  fitContent = false,
  hidePagination = false,
  isLoading = false,
  emptyMessage = 'Không có kết quả.',
  summaryRow,
  children
}: DataTableProps<TData>) {
  const hasActionsColumn = Boolean(table.getColumn(ACTIONS_COLUMN_ID));
  // Cột có meta.pinned = 'left' (theo đúng thứ tự khai báo), ví dụ tên khách, mã đơn
  const leftPinnedKey = table
    .getAllLeafColumns()
    .filter((column) => column.columnDef.meta?.pinned === 'left')
    .map((column) => column.id)
    .join(',');

  // Cột nhận diện ghim bên trái, cột thao tác ghim bên phải để không bị cuộn mất khi bảng rộng
  useEffect(() => {
    const left = leftPinnedKey ? leftPinnedKey.split(',') : [];
    table.setColumnPinning((prev) => {
      const right = hasActionsColumn
        ? prev.right?.includes(ACTIONS_COLUMN_ID)
          ? prev.right
          : [...(prev.right ?? []), ACTIONS_COLUMN_ID]
        : (prev.right ?? []);
      const sameLeft = (prev.left ?? []).join(',') === leftPinnedKey;
      return sameLeft && right === prev.right ? prev : { left, right };
    });
  }, [table, hasActionsColumn, leftPinnedKey]);

  // Bảng trong trang (không fitContent): cả trang cuộn dọc, hàng tiêu đề cột là một bảng riêng dính ở
  // đầu màn hình (sticky top-0), phân trang + thanh cuộn ngang dính ở đáy màn hình. Bảng thân cuộn ngang
  // trong khung riêng nên tiêu đề không thể dính theo trang trực tiếp; bề rộng từng cột của tiêu đề lấy
  // từ một hàng tiêu đề ẩn trong bảng thân để hai bảng luôn thẳng cột.
  // Bảng fitContent (bảng con trong panel/dialog): một bảng duy nhất cao theo số dòng, chỉ cuộn ngang.
  const stickyLayout = !fitContent;
  const viewportRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const bodyTableRef = useRef<HTMLTableElement>(null);
  const ghostRowRef = useRef<HTMLTableRowElement>(null);
  const [viewportWidth, setViewportWidth] = useState<number>();
  const [layout, setLayout] = useState<{
    widths: number[];
    tableWidth: number;
    overflowX: boolean;
  }>({ widths: [], tableWidth: 0, overflowX: false });
  const visibleColumnKey = table
    .getVisibleLeafColumns()
    .map((column) => column.id)
    .join(',');

  // Đo lại khi khung, bảng thân hoặc một cột đổi kích thước
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const measure = () => {
      setViewportWidth(viewport.clientWidth);
      if (!stickyLayout) return;
      const cells = Array.from(ghostRowRef.current?.children ?? []);
      const widths = cells.map((cell) => cell.getBoundingClientRect().width);
      const tableWidth = bodyTableRef.current?.getBoundingClientRect().width ?? 0;
      const overflowX = viewport.scrollWidth > viewport.clientWidth + 1;
      setLayout((prev) =>
        prev.tableWidth === tableWidth &&
        prev.overflowX === overflowX &&
        prev.widths.length === widths.length &&
        prev.widths.every((width, index) => width === widths[index])
          ? prev
          : { widths, tableWidth, overflowX }
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    if (bodyTableRef.current) observer.observe(bodyTableRef.current);
    for (const cell of Array.from(ghostRowRef.current?.children ?? [])) observer.observe(cell);
    return () => observer.disconnect();
  }, [stickyLayout, visibleColumnKey]);

  // Thanh lọc (children) dính ở đầu trang khi cuộn; tiêu đề bảng dính ngay bên dưới nên cần chiều cao của nó
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [toolbarHeight, setToolbarHeight] = useState(0);
  const hasToolbar = Boolean(children);
  useEffect(() => {
    const toolbar = toolbarRef.current;
    if (!toolbar) return;
    const measure = () => setToolbarHeight(toolbar.getBoundingClientRect().height);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(toolbar);
    return () => observer.disconnect();
  }, [stickyLayout, hasToolbar]);

  // Cuộn ngang bảng thân kéo theo tiêu đề và thanh cuộn ở đáy (và ngược lại)
  const syncScroll = (source: HTMLElement) => {
    for (const element of [viewportRef.current, headRef.current, barRef.current]) {
      if (element && element !== source && element.scrollLeft !== source.scrollLeft) {
        element.scrollLeft = source.scrollLeft;
      }
    }
  };

  const renderHeaderRows = (variant: 'visible' | 'ghost' | 'single') =>
    table.getHeaderGroups().map((headerGroup, groupIndex, groups) => (
      <TableRow
        key={headerGroup.id}
        ref={variant === 'ghost' && groupIndex === groups.length - 1 ? ghostRowRef : undefined}
        // Dòng tiêu đề giữ nguyên nền table-head, không đổi màu khi rê chuột như dòng dữ liệu
        className={cn('hover:bg-transparent', variant === 'ghost' && 'border-0')}
      >
        {headerGroup.headers.map((header) => {
          const style = getCommonPinningStyles({ column: header.column, isHeader: true });
          return (
            <TableHead
              key={header.id}
              colSpan={header.colSpan}
              className={cn(
                variant === 'ghost' && 'h-0 py-0',
                header.column.columnDef.meta?.align === 'right' && 'text-right [&>button]:ml-auto'
              )}
              style={variant === 'visible' ? { ...style, width: undefined } : style}
            >
              {header.isPlaceholder ? null : variant === 'ghost' ? (
                <div className='h-0 overflow-hidden'>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </div>
              ) : (
                flexRender(header.column.columnDef.header, header.getContext())
              )}
            </TableHead>
          );
        })}
      </TableRow>
    ));

  // Bảng của trang: hàng tổng nằm trong khối tiêu đề dính nên luôn hiện khi cuộn; bảng fitContent thì nằm đầu thân bảng
  const hasSummary = Boolean(summaryRow) && !isLoading && table.getRowModel().rows.length > 0;
  const summaryRowElement = hasSummary && summaryRow && (
    <TableRow className='hover:bg-muted bg-muted font-medium'>
      {table.getVisibleLeafColumns().map((column) => {
        const pinningStyles = getCommonPinningStyles({ column });
        return (
          <TableCell
            key={column.id}
            className={cn(
              'bg-muted h-12',
              column.columnDef.meta?.align === 'right' && 'text-right tabular-nums'
            )}
            style={{
              ...pinningStyles,
              width: stickyLayout ? undefined : pinningStyles.width,
              background: undefined
            }}
          >
            {summaryRow[column.id]}
          </TableCell>
        );
      })}
    </TableRow>
  );

  const bodyContent = (
    <TableBody className='[&_tr:last-child]:border-b' aria-busy={isLoading || undefined}>
      {isLoading ? (
        <DataTableSkeletonRows table={table} />
      ) : table.getRowModel().rows?.length ? (
        <>
          {!stickyLayout && summaryRowElement}
          {table.getRowModel().rows.map((row) => {
            const subComponent = renderSubComponent?.({ row });

            return (
              <Fragment key={row.id}>
                <TableRow
                  data-state={row.getIsSelected() && 'selected'}
                  className={cn(
                    // outline-none: không vẽ viền focus của trình duyệt quanh dòng (bị cột ghim che thành vệt đứt); bàn phím vẫn thấy dòng đang focus qua nền hover
                    'group/row focus-visible:bg-row-hover aria-expanded:bg-row-active aria-expanded:hover:bg-row-active outline-none',
                    onRowClick && 'cursor-pointer'
                  )}
                  role={onRowClick ? 'button' : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-expanded={renderSubComponent ? Boolean(subComponent) : undefined}
                  onClick={(event) => {
                    if (!onRowClick || isInteractiveTarget(event.target)) return;
                    onRowClick(row);
                  }}
                  onKeyDown={(event) => {
                    if (!onRowClick || event.target !== event.currentTarget) return;
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onRowClick(row);
                    }
                  }}
                >
                  {row.getVisibleCells().map((cell, index, cells) => {
                    const pinningStyles = getCommonPinningStyles({ column: cell.column });
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          // Chiều cao dòng thống nhất cho mọi bảng (vừa 2 dòng chữ hoặc ảnh 40px)
                          'h-14',
                          cell.column.columnDef.meta?.align === 'right' &&
                            'text-right tabular-nums',
                          cell.column.getIsPinned() &&
                            !cell.column.columnDef.meta?.transparentPinned &&
                            'bg-card group-hover/row:bg-row-hover group-aria-expanded/row:bg-row-active transition-colors'
                        )}
                        style={{
                          ...pinningStyles,
                          // Dòng đang mở: viền bao cả dòng và panel chi tiết bên dưới
                          boxShadow: subComponent
                            ? joinShadows(
                                EXPANDED_EDGE.top,
                                index === 0 && EXPANDED_EDGE.left,
                                index === cells.length - 1 && EXPANDED_EDGE.right,
                                pinningStyles.boxShadow
                              )
                            : pinningStyles.boxShadow,
                          // để class nền ở trên (hover/selected) có hiệu lực thay vì nền inline
                          background: undefined
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    );
                  })}
                </TableRow>
                {subComponent && (
                  <TableRow className='bg-card hover:bg-card'>
                    <TableCell
                      colSpan={row.getVisibleCells().length}
                      className='p-0 align-top whitespace-normal'
                      style={{
                        width: 0,
                        boxShadow: joinShadows(
                          EXPANDED_EDGE.left,
                          EXPANDED_EDGE.right,
                          EXPANDED_EDGE.bottom
                        )
                      }}
                    >
                      {/* Panel chi tiết rộng đúng phần nhìn thấy của bảng và dính mép trái, không giãn
                        theo bề rộng bảng khi bảng nhiều cột */}
                      <div
                        className='sticky left-0'
                        style={{ width: viewportWidth, maxWidth: viewportWidth }}
                      >
                        {subComponent}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </>
      ) : (
        <TableRow>
          <TableCell
            colSpan={table.getAllColumns().length}
            className='text-muted-foreground h-24 text-center'
          >
            {emptyMessage}
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  );

  const pagination = !hidePagination && (
    <DataTablePagination
      table={table}
      totalRows={totalRows}
      selectedCount={selectedCount}
      isLoading={isLoading}
      className='border-t'
    />
  );

  return (
    <div className='flex min-w-0 flex-col space-y-4'>
      {stickyLayout && children ? (
        // Nền xám che các dòng cuộn qua bên dưới; khoảng cách tới bảng nằm trong pb-4 (mb-0 bỏ space-y)
        // để tiêu đề bảng dính sát ngay dưới mà không bị thanh lọc đè lên
        <div ref={toolbarRef} className='bg-muted sticky top-0 z-20 -mt-3 mb-0 pt-3 pb-4'>
          {children}
        </div>
      ) : (
        children
      )}
      {stickyLayout ? (
        // overflow-clip (không phải overflow-hidden) để các phần sticky bám theo cửa sổ, không bị khung giữ lại
        <div className='bg-card min-w-0 overflow-clip rounded-lg border'>
          <div
            ref={headRef}
            className='bg-table-head sticky z-10 overflow-hidden border-b'
            style={{ top: stickyLayout && children ? toolbarHeight : 0 }}
            onWheel={(event) => {
              if (event.deltaX && viewportRef.current)
                viewportRef.current.scrollLeft += event.deltaX;
            }}
          >
            <Table
              style={
                layout.tableWidth ? { width: layout.tableWidth, tableLayout: 'fixed' } : undefined
              }
            >
              {layout.widths.length > 0 && (
                <colgroup>
                  {layout.widths.map((width, index) => (
                    <col key={index} style={{ width }} />
                  ))}
                </colgroup>
              )}
              <TableHeader className='[&_tr]:border-b-0'>{renderHeaderRows('visible')}</TableHeader>
              {summaryRowElement && <TableBody>{summaryRowElement}</TableBody>}
            </Table>
          </div>
          <div
            ref={viewportRef}
            className='overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
            onScroll={(event) => syncScroll(event.currentTarget)}
          >
            <Table ref={bodyTableRef}>
              {/* Hàng tiêu đề ẩn, cao 0: giữ bề rộng cột theo cả nhãn tiêu đề và để đo cho bảng tiêu đề */}
              <TableHeader aria-hidden='true' className='invisible [&_tr]:border-0'>
                {renderHeaderRows('ghost')}
              </TableHeader>
              {bodyContent}
            </Table>
          </div>
          <div className='bg-card sticky bottom-0 z-10'>
            {layout.overflowX && (
              <div
                ref={barRef}
                aria-hidden='true'
                className='overflow-x-auto overflow-y-hidden border-t'
                onScroll={(event) => syncScroll(event.currentTarget)}
              >
                <div style={{ width: layout.tableWidth, height: 1 }} />
              </div>
            )}
            {pagination}
          </div>
        </div>
      ) : (
        <div className='bg-card flex min-w-0 flex-col overflow-hidden rounded-lg border'>
          <div ref={viewportRef} className='flex w-full min-w-0 overflow-hidden'>
            <ScrollArea className='h-full w-full'>
              <Table>
                <TableHeader className='bg-table-head'>{renderHeaderRows('single')}</TableHeader>
                {bodyContent}
              </Table>
              <ScrollBar orientation='horizontal' />
            </ScrollArea>
          </div>
          {pagination}
        </div>
      )}
      {actionBar && table.getFilteredSelectedRowModel().rows.length > 0 && actionBar}
    </div>
  );
}

// Radix Dialog/AlertDialog/Select/Popover/DropdownMenu render their content in a portal
// attached to document.body, outside the row's DOM subtree — but React still bubbles the
// synthetic click event up through the row, since portals stay in the React tree. `closest()`
// can't see that from the row's own DOM, so we also exclude clicks landing in any of these
// portaled overlays by their data-slot marker.
const INTERACTIVE_TARGET_SELECTOR = [
  'button',
  'a',
  'input',
  'select',
  'textarea',
  '[data-row-click-ignore]',
  '[data-slot="dialog-content"]',
  '[data-slot="dialog-overlay"]',
  '[data-slot="alert-dialog-content"]',
  '[data-slot="popover-content"]',
  '[data-slot="select-content"]',
  '[data-slot="dropdown-menu-content"]',
  '[data-slot="dropdown-menu-sub-content"]',
  '[data-slot="context-menu-content"]',
  '[data-slot="context-menu-sub-content"]'
].join(', ');

function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest(INTERACTIVE_TARGET_SELECTOR));
}
