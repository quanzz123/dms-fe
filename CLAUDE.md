# Nhựt Tùng DMS – Quy tắc cho AI agent

File này là nguồn sự thật cho agent khi viết code trong repo. Mọi quy tắc bên dưới được rút ra từ code hiện có. Khi không chắc, **đọc code mẫu trong repo trước, không đoán**.

## 0. Nguyên tắc chống "bịa code"

1. **Không dùng thứ chưa xác minh là có.** Trước khi import một hàm, component, hook, hằng số, endpoint hay field API, phải `Grep`/`Glob` để xác nhận nó tồn tại và đọc chữ ký thật.
2. **Không bịa endpoint hoặc field API.** Chỉ dùng endpoint và field có trong `features/<tên>/api/types.ts`, hoặc do người dùng cung cấp (JSON response, tài liệu). Thiếu thì hỏi, không tự thêm field.
3. **Không bịa phiên bản hoặc API thư viện.** Đối chiếu `package.json`. Thư viện có thay đổi lớn (zod 4, TanStack Router/Query/Form, Tailwind v4, React 19) thì đọc code đang dùng trong repo hoặc skill ở `.claude/skills/`, không viết theo trí nhớ phiên bản cũ.
4. **Tìm bản có sẵn trước khi viết mới.** Kiểm tra theo thứ tự: `src/shared/utils` → `src/lib` → `src/components/ui` → `src/hooks` → `utils.ts` của feature. Chỉ tạo mới khi không có.
5. **Bắt chước feature mẫu**, không tự phát minh cấu trúc. Feature mẫu cho code mới: `src/features/return-warranty` (danh sách + sheet chi tiết + search schema) và `src/features/brands` (có mutation + form).
6. **Làm xong phải chạy `npx tsc --noEmit -p .`** (hoặc `bun run typecheck`) và báo kết quả thật. Chưa mở app trên trình duyệt thì nói rõ là chưa kiểm tra giao diện, không khẳng định "đã chạy đúng".
7. **Không sửa ngoài phạm vi được yêu cầu.** Phát hiện vấn đề khác thì báo lại, không tự refactor.

## 1. Tổng quan và tech stack

Ứng dụng quản trị nội bộ (CMS/DMS) cho Nhựt Tùng: khách hàng, nhân viên, đơn hàng, giao hàng, tuyến đi, trả hàng/bảo hành... Giao tiếp backend qua REST API thật. Không có mock data.

| Hạng mục        | Công nghệ (theo `package.json`)                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| Framework       | TanStack Start `^1.141` + Nitro, React `^19`                                                          |
| Routing         | TanStack Router (file-based) + `@tanstack/zod-adapter`                                                |
| Dữ liệu         | TanStack Query `^5.95`, Axios `^1.18`                                                                 |
| Bảng / Form     | TanStack Table `^8.21`, TanStack Form `^1.28`                                                         |
| Validate        | zod `^4.3`                                                                                            |
| UI              | Tailwind CSS `^4.2`, shadcn/Radix (`src/components/ui`), `sonner` (toast), `vaul`, `recharts`, `kbar` |
| Ngày            | `date-fns ^4` (hầu hết format dùng `@/shared/utils`)                                                  |
| Lint / format   | oxlint, oxfmt                                                                                         |
| Package manager | bun hoặc yarn (có cả `bun.lock` và `yarn.lock`)                                                       |

Ngôn ngữ giao diện, thông báo lỗi và comment trong code đều là **tiếng Việt**. Identifier là tiếng Anh.

## 2. Cấu trúc thư mục và luồng dữ liệu

```
src/
├── routes/          # Chỉ định nghĩa route (createFileRoute). Mỏng, không chứa logic nghiệp vụ
│   └── _dashboard/  # Mọi trang quản trị nằm ở đây; `_dashboard` là pathless layout nên URL không có chữ dashboard (/overview, /customers...)
├── features/<tên>/  # Toàn bộ logic của một nghiệp vụ
│   ├── api/         # types.ts, service.ts, queries.ts, mutations.ts
│   ├── components/  # Component riêng của feature (listing, table, dialog, badge...)
│   ├── constants/   # Hằng số/label chỉ dùng trong feature (có thể là constants.ts)
│   ├── schemas/     # zod schema: search.ts (search params của route + type z.infer), schema cho form
│   └── utils.ts     # Hàm tiện ích chỉ thuộc feature (không trùng với shared)
├── shared/utils/    # Hàm dùng chung nhiều feature: date, currency, string
├── components/      # Component dùng chung: ui/ (shadcn), layout/, forms/, detail/, modal/, icons
├── constants/index.ts  # Enum dùng chung nhiều feature (RETURN_STATUS, ROUTE_STATUS, ...)
├── lib/             # api-client, api-error, query-client, parsers, utils (cn)
├── hooks/           # use-data-table, use-debounce, ...
├── config/          # env, nav-config, data-table
└── routeTree.gen.ts # Tự sinh. Không sửa tay
```

Luồng dữ liệu một trang danh sách:

```
URL search params ──(validateSearch: zodValidator(schema))──► route
route ─► <FeatureListing> ─► <FeatureTable>
FeatureTable: useSearch → params → useQuery(xxxQueryOptions(params))
queries.ts → service.ts → apiClient (tự bóc {success,data}) → backend
click dòng → useExpandedRow → panel chi tiết mở ngay dưới dòng (useQuery chi tiết theo id)
ghi dữ liệu: useMutation(xxxMutation) → onSettled invalidate queryKey của feature
```

- `apiClient<T>()` trong `src/lib/api-client.ts` **đã bóc** envelope `{ success, data }`, nên `service.ts` trả thẳng `T`.
- Filter/phân trang/sort nằm trên **URL**, không để trong `useState`.
- `routes/_dashboard.tsx` đặt `ssr: false` và guard bằng access token. Không tạo logic phụ thuộc `window` ở phạm vi module ngoài `_dashboard`.
- Route mới đặt trong `src/routes/_dashboard/`. Id route là `/_dashboard/xxx/`, nhưng URL, `Link to`, `redirect`, `useNavigate({ from })` dùng đường dẫn không có tiền tố (`/xxx/`).

## 3. Quy ước code

**Chung**

- Alias `@/` trỏ tới `src/`. Import xuyên feature/shared dùng `@/...`; trong cùng feature dùng đường dẫn tương đối.
- TypeScript `strict`. Không dùng `any` (oxlint cảnh báo). Dùng `unknown` rồi thu hẹp kiểu.
- ID là `number` (đã chuyển từ string/uuid). Giá trị từ URL/`<select>` là string thì chuyển đổi ở biên (coerce trong search schema hoặc `Number(...)`).
- Enum từ backend khai báo dạng `as const` object + type suy ra, không dùng `enum` của TS và không dùng magic number/string:

```ts
export const ROUTE_STATUS = { ENDED: 'ended', IN_PROGRESS: 'in_progress' } as const;
export type RouteStatus = (typeof ROUTE_STATUS)[keyof typeof ROUTE_STATUS];
```

Enum dùng ở nhiều feature đặt trong `src/constants/index.ts`; enum riêng một feature đặt trong `constants` của feature đó. Label hiển thị là `Record<Enum, string>` (xem `return-warranty/constants`).

- Status `active/inactive` dùng chuỗi, không dùng `0/1`.

**Đặt tên**

- File và thư mục: `kebab-case` (`return-detail-dialog.tsx`). Component: `PascalCase`. Hàm/biến: `camelCase`. Hằng số: `UPPER_SNAKE_CASE`.
- Query key: `xxxKeys` (`all`, `lists`, `list(filters)`, `details`, `detail(id)`). Query options: `xxxQueryOptions`. Mutation: `createXxxMutation`...
- Search schema: `xxxSearchSchema` và type `XxxSearch`.

**Async và lỗi**

- Đọc dữ liệu: `useQuery(xxxQueryOptions(...))`. Khi `isPending` vẫn render bảng thật với dữ liệu rỗng và `isLoading` (xem phần Giao diện); `isError` hiện khung lỗi kèm nút "Thử lại", theo mẫu `ReturnWarrantyTable`.
- Query phụ thuộc điều kiện dùng `enabled`. Danh sách phân trang dùng `placeholderData: keepPreviousData`.
- Ghi dữ liệu: `mutationOptions` + `onSettled: invalidate` bằng `getQueryClient().invalidateQueries({ queryKey: xxxKeys.all })`.
- Lỗi API: dùng `getApiErrorMessage` / `getApiErrorCode` trong `@/lib/api-error` và hiển thị bằng `toast` của `sonner`. Không tự parse `error.response`.
- Search params: schema dùng `.catch(...)` để giá trị sai trên URL không làm vỡ route (xem `return-warranty/schemas/search.ts`, `delivery/schemas/search.ts`). Đọc trong component bằng `useSearch({ strict: false }) as Partial<XxxSearch>`, không ép kiểu từng field.

**Định dạng giá trị hiển thị**

- Ngày/giờ/tiền/slug: **dùng `@/shared/utils`**. Không tạo `Intl.DateTimeFormat`/`Intl.NumberFormat` mới trong feature nếu đã có hàm tương đương. Các hàm có sẵn: `formatDate` (dd/MM/yyyy), `formatDateTime` (dd/MM/yyyy HH:mm), `formatShortDateTime`, `formatDayMonth`, `formatTime`, `toDateParam` (YYYY-MM-DD), `formatVnd`, `formatCompactAmount`, `toSlug`. Giá trị rỗng/sai trả về `—`.
- Hàm format mới dùng được cho ≥2 feature thì đặt vào `shared/utils`, không đặt vào feature.
- **Ô nhập đồng nhất:** input, textarea, select và nút mở popover dạng ô (chọn ngày, giờ, người…) dùng chung viền `border-input`, nền `bg-card`, `shadow-xs`, cao `h-10`. Nút `variant='outline'` đã có sẵn kiểu đó, nên **không thêm `shadow-none` hay đổi viền riêng**. Ngày + giờ của một mốc (hạn, hẹn gửi) nhập bằng **một ô** `DateTimeField` (`features/mission/components/ui/date-time-field.tsx`), không tách hai ô.

**Style**

- Prettier-like theo `.oxfmtrc.json`: 2 space, `;`, nháy đơn (cả JSX), `trailingComma: none`, `arrowParens: always`, `endOfLine: lf`. Chạy `format` thay vì chỉnh tay.
- Class Tailwind gộp bằng `cn()` từ `@/lib/utils`. Tailwind v4: không dùng cú pháp v3 đã bỏ.
- Form và nội dung mở thêm dùng `Dialog` ở giữa màn hình, không dùng `Sheet` trượt từ cạnh. Nội dung dài dùng
  `DialogContent className={cn(DIALOG_FIXED_LAYOUT, 'sm:max-w-lg')}` với `DialogFixedHeader`, `DialogBody`, `DialogFixedFooter`
  (xem `sales-employee-kpi-dialog.tsx`, `sale-routes/components/stop-detail-sheet.tsx`).

**Giao diện** (marketplace-cms là bản chuẩn)

- Màu chỉ dùng token theme (`bg-card`, `bg-muted`, `text-muted-foreground`, `border-border`, `primary`, `destructive`) hoặc
  palette Tailwind cho màu trạng thái (`emerald`, `amber`, `red`, `blue`; badge thì qua `StatusBadge`). Không dùng mã hex (`bg-[#...]`), `bg-white`.
- Cỡ chữ theo thang Tailwind (`text-xs/sm/base/lg...`); `text-[15px]` cho bảng, toolbar, ô nhập. Bo góc `rounded-md`/`rounded-lg`, không `rounded-[12px]`.
- Không dùng `tracking-*`, `uppercase` (trừ `first-letter:uppercase` để viết hoa chữ đầu câu).
- Bố cục: sidebar trắng, nền trang `bg-muted`, nội dung (toolbar, bảng, panel, thẻ) là khối trắng `bg-card rounded-lg border`.
- Trang danh sách không có tab bên trong: trang có nhiều danh sách thì mỗi danh sách là một route con và một mục con
  trên sidebar (`items` trong `nav-config.ts`, ví dụ `/employees/sales`, `/notifications/system`); route cha `route.tsx`
  giữ `validateSearch` chung, `index.tsx` chuyển hướng về trang con đầu.
- Nút hành động của trang (Tạo…, Xuất…, Lấy từ POS) truyền qua `pageAction` của `PageContainer`: hiện ở cuối hàng bộ lọc
  (`FilterBar`), sát phải; hàng tiêu đề chỉ có tên trang.
- Mọi trang có bộ lọc phải bỏ lọc được: truyền `onClearAll` (về bộ lọc ban đầu của trang) và `isFiltered` (từ khoá, ngày,
  bộ lọc phụ, kỳ khác mặc định) cho `FilterBar` để hiện nút "Xoá lọc". Khoảng ngày dùng `DateRangeFilter`
  (`@/components/date-range-filter`, có nút ✕ bỏ ngày), không tự vẽ Popover + Calendar.
- Ô nhập, select, nút cùng cao 40px (mặc định của `Input`, `SelectTrigger`, `Button`). Không ghi đè `h-9`/`h-8` trong toolbar.
- Bảng: `DataTable` vẽ một khung trắng gồm bảng + thanh phân trang ở đáy; dòng cao `h-16`; ô 2 dòng dùng `CellStack`.
  Bấm dòng để mở panel chi tiết ngay dưới (`useExpandedRow` + `renderSubComponent`), không có trang chi tiết riêng.
  Link từ trang khác mở sẵn một dòng bằng search param `expanded`.
- Ghim cột: cột `actions` tự ghim bên phải. Cột nhận diện dòng (tên khách, tên nhân viên, mã đơn, mã phiếu) ghim bên trái
  bằng `meta: { pinned: 'left' }`. Chỉ ghim 1 cột, hoặc thêm cột hẹp đứng trước nó (ô chọn, số thứ tự); cột hẹp đó phải có
  `size` đúng bằng chiều rộng thật (gồm đệm ô `px-3`), vì cột ghim sau dính ở vị trí bằng tổng `size` các cột trước.
  Bảng nhỏ trong panel (ghi chú, lượt thăm, KPI, đánh giá) không ghim.
- Cột Thao tác: dùng `RowActionsMenu` (`@/components/row-actions-menu`), một nút ba chấm có viền, canh giữa (tiêu đề cột
  cũng canh giữa), bấm mở menu; thao tác đỏ (huỷ, khoá, xoá) xếp sau, có kẻ ngăn. Dòng không có thao tác thì để trống,
  không vẽ "—". Không đặt nhiều nút chữ / icon cạnh nhau trong ô.
- Badge trạng thái: luôn dùng `StatusBadge` với `tone` (`success`, `info`, `warning`, `danger`, `other`), không chấm tròn phía trước,
  không tự viết class màu cho badge.
- Đang tải lần đầu: truyền `isLoading` cho `DataTable` (toolbar, tiêu đề cột, phân trang vẫn thật, các dòng là ô giữ chỗ).
  Kiểu ô giữ chỗ theo id cột hoặc `meta.skeleton` (`stack`, `text`, `badge`, `number`, `avatar`, `images`, `actions`).
  Không vẽ skeleton bằng các khối xám tự chế.
- Panel chi tiết (mở dưới dòng bảng) theo một format, component ở `@/components/detail/detail-panel`:
  - `DetailPanel` > `DetailPanelBody` > `DetailTabs`: luôn có thanh tab, kể cả khi chỉ 1 tab. Tab đầu là **Thông tin**;
    mỗi bảng/danh sách con là một tab riêng, nhãn có số đếm (`Người nhận (3)`, `Điểm ghé (12)`).
  - Tab Thông tin: `DetailInfoLayout` > `DetailSection title='Thông tin'` > `DetailInfoList` + `DetailInfoRow`
    (line item: nhãn có dấu hai chấm bên trái, giá trị bên phải, kẻ ngang giữa các dòng, trống hiện `—`).
    Cột trái (rộng hơn, 3/5) chứa mọi thông tin chữ: các dòng, Nội dung, lịch sử, số liệu (`DetailStat`).
    `aside` (cột phải, 2/5) chỉ cho phần nhìn: bản đồ, ảnh, tệp đính kèm; không có thì bỏ `aside` (một cột).
  - Nút thao tác truyền qua `actions` của `DetailInfoLayout`: nằm cuối tab, dưới cả hai cột, canh phải. Nút đỏ
    (`destructive`: Huỷ, Xoá, Từ chối, Ngừng) đứng trước (bên trái), nút xanh (`default`: Cập nhật, Tạo, Gửi) sau.
    Nút sửa ghi là **Cập nhật**. Không đặt nút ở tiêu đề mục hay thanh riêng trên đầu panel.
  - Không lặp lại thông tin đã có trên dòng của bảng (tên, mã, trạng thái).
  - Đang tải `DetailPanelSkeleton`, lỗi `DetailPanelError`, danh sách đang tải `DetailListSkeleton`.
  Không lồng card trong card. Thẻ số liệu trên trang dùng `StatCard`.
- Tab của trang dùng `TabsBar` (kiểu gạch chân). Xem ảnh dùng `ImageSliderModal` (toàn màn hình, nền đen).

## 4. Điều tuyệt đối KHÔNG làm

- ❌ Bịa endpoint, field, enum value, tên component hoặc hook chưa grep thấy.
- ❌ Đưa mock data hoặc dữ liệu giả vào code (đã gỡ ở các feature như return-warranty).
- ❌ Sửa tay `src/routeTree.gen.ts`, `.tanstack/**`, `.output/**`, lockfile.
- ❌ Định nghĩa `zod` search schema ngay trong file route. Đặt trong `features/<tên>/schemas/search.ts`.
- ❌ Viết lại hàm format ngày/tiền/slug trong feature khi `@/shared/utils` đã có.
- ❌ Gọi `axios`/`fetch` trực tiếp trong component. Đi qua `service.ts` → `apiClient`.
- ❌ Đặt state filter/phân trang trong `useState` khi trang đã dùng URL search params.
- ❌ Render modal (ví dụ `ImageSliderModal`) **bên ngoài** `DialogContent` khi nó mở từ trong một Dialog khác. Đặt modal con bên trong `DialogContent` của dialog cha.
- ❌ Truy cập `row.original.order.code` kiểu không an toàn với field API có thể `null`. Kiểu type phải phản ánh đúng (`X | null`) và dùng `?.`.
- ❌ Dùng `any`, `@ts-ignore`, `as unknown as` để "cho qua" lỗi kiểu mà chưa tìm nguyên nhân.
- ❌ Thêm thư viện mới vào `package.json` khi chưa được đồng ý.
- ❌ Dùng `console.log` (chỉ cho phép `warn`/`error`).
- ❌ Thêm nút/handler giả. Nếu chưa có API, để rõ là chưa nối và báo lại, không tự bịa API.
- ❌ Commit, push hoặc xóa file khi chưa được yêu cầu.
- ❌ Tuyên bố "đã sửa xong" khi `tsc` còn lỗi hoặc chưa chạy.

## 5. Blueprint (mẫu chuẩn để bắt chước)

**`api/service.ts`**

```ts
import { apiClient } from '@/lib/api-client';
import type { ReturnRequestDetail, ReturnRequestFilters, ReturnRequestListResponse } from './types';

export async function getReturnRequests(
  filters: ReturnRequestFilters = {}
): Promise<ReturnRequestListResponse> {
  return apiClient<ReturnRequestListResponse>({
    method: 'GET',
    url: 'admin/return-requests',
    params: filters
  });
}

export async function getReturnRequest(id: number): Promise<ReturnRequestDetail> {
  return apiClient<ReturnRequestDetail>({ method: 'GET', url: `admin/return-requests/${id}` });
}
```

**`api/queries.ts`**

```ts
export const returnKeys = {
  all: ['return-warranty'] as const,
  lists: () => [...returnKeys.all, 'list'] as const,
  list: (filters: ReturnRequestFilters) => [...returnKeys.lists(), filters] as const,
  details: () => [...returnKeys.all, 'detail'] as const,
  detail: (id: number) => [...returnKeys.details(), id] as const
};

export const returnRequestsQueryOptions = (filters: ReturnRequestFilters = {}) =>
  queryOptions({
    queryKey: returnKeys.list(filters),
    queryFn: () => getReturnRequests(filters),
    placeholderData: keepPreviousData
  });
```

**`api/mutations.ts`** (theo `features/brands/api/mutations.ts`)

```ts
const invalidateBrands = () => getQueryClient().invalidateQueries({ queryKey: brandKeys.all });

export const createBrandMutation = mutationOptions({
  mutationFn: (data: CreateBrandPayload) => createBrand(data),
  onSettled: invalidateBrands
});
```

**`schemas/search.ts`** (xem `features/return-warranty/schemas/search.ts`)

```ts
export const returnSearchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  perPage: z.number().int().min(1).max(100).catch(10),
  search: z.string().optional().catch(undefined),
  status: z.enum(RETURN_STATUS).optional().catch(undefined)
});
export type ReturnSearch = z.infer<typeof returnSearchSchema>;
```

**Route** (mỏng, chỉ gắn schema + layout)

```tsx
export const Route = createFileRoute('/_dashboard/return/')({
  validateSearch: zodValidator(returnSearchSchema),
  head: () => ({ meta: [{ title: 'Bảng điều khiển: Trả hàng/BH' }] }),
  component: ReturnWarrantyPage
});
```

Trang mới phải thêm mục vào `src/config/nav-config.ts` nếu cần hiện trên sidebar. `routeTree.gen.ts` sẽ tự cập nhật khi chạy dev/build.

**Bảng danh sách** (xem `return-warranty-table/index.tsx`)

- `useSearch({ strict: false }) as Partial<XxxSearch>` → tính `params` (`limit`, `offset = (page-1)*perPage`).
- `useQuery(xxxQueryOptions(params))` → truyền `data ?? EMPTY_RESPONSE` và `isLoading={query.isPending}`; `isError` thì khung lỗi + "Thử lại".
- `useDataTable` (phân trang đồng bộ URL) + `DataTable` + `onRowClick` → `useExpandedRow().toggle`, `renderSubComponent` trả panel chi tiết.
- Cột tách riêng trong `columns.tsx` với `getXxxColumns()`.

**Format hiển thị**

```ts
import { formatDateTime, formatVnd } from '@/shared/utils';
```

## 6. Lệnh và quy trình

Chạy từ thư mục gốc (dùng `bun run` hoặc `yarn`, cả hai đều được):

| Việc                      | Lệnh                                                      |
| ------------------------- | --------------------------------------------------------- |
| Chạy dev                  | `bun run dev` (`vite dev`, port theo `VITE_PORT`)         |
| Build                     | `bun run build`                                           |
| Typecheck                 | `bun run typecheck` hoặc `npx tsc --noEmit -p .`          |
| Lint / sửa lint           | `bun run lint` / `bun run lint:fix`                       |
| Format / kiểm tra         | `bun run format` / `bun run format:check`                 |
| Kiểm tra hợp đồng API CMS | `bun run cms:contract` (`scripts/cms-contract-audit.mjs`) |
| React doctor              | `bun run doctor`                                          |

- Repo **chưa có test runner** (không có script `test`). Không bịa lệnh test. Xác minh bằng typecheck, lint, `cms:contract` và build.
- Cấu hình môi trường: copy `.env.example` thành `.env` (`VITE_API_BASE_URL`, `VITE_API_TIMEOUT_MS`, `VITE_PORT`). Đọc qua `src/config/env.ts`, không đọc `import.meta.env` rải rác.
- `noUnusedLocals` đang tắt trong `tsconfig`, nên **tự dọn import thừa** sau khi sửa (có thể kiểm tra bằng `npx tsc --noEmit -p . --noUnusedLocals`, và lỗi cũ không thuộc phạm vi sửa thì không đụng).
- Commit message theo Conventional Commits, ví dụ: `feat(return): integrate api for detail return order`, `fix(ui): ...`, `refactor: ...`. Chỉ commit khi được yêu cầu.
- Nhánh: các nhánh `feat/*` được merge vào `dev` (theo lịch sử git). Nhánh chính là `main`. Hỏi người dùng nếu cần xác nhận nhánh đích.

## 7. Checklist trước khi báo hoàn thành

- [ ] Mọi import, hàm, field API tôi dùng đều đã grep xác nhận tồn tại.
- [ ] Không tạo hàm trùng với `@/shared/utils`, `@/lib`, `@/components/ui`.
- [ ] Search schema nằm ở `features/<tên>/schemas/search.ts`, route chỉ import.
- [ ] Giá trị `null`/rỗng từ API đã được xử lý (`?.`, `?? '—'`).
- [ ] `npx tsc --noEmit -p .` sạch, và tôi báo đúng kết quả.
- [ ] Nói rõ phần nào chưa kiểm tra (trình duyệt, API thật).

---

## 8. Nguyên tắc hành vi chung (từ rule.md)

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
