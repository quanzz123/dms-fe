<h1 align="center">Nhựt Tùng DMS</h1>

<div align="center">TanStack Start · React 19 · TypeScript · Vite · Tailwind CSS v4 · Shadcn UI</div>

<br />

## Tổng quan

Nhựt Tùng DMS là ứng dụng quản trị nội bộ (frontend) dùng để quản lý khách hàng, nhân viên bán hàng, đơn hàng, giao hàng và các dữ liệu vận hành.

Ứng dụng giao tiếp với backend qua API thật, dùng Axios client có xác thực, các module tính năng có kiểu dữ liệu rõ ràng và giao diện dashboard tối ưu cho các thao tác quản trị lặp lại.

### Công nghệ

| Hạng mục        | Công nghệ                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| Framework       | [TanStack Start](https://tanstack.com/start)                                                          |
| Ngôn ngữ        | [TypeScript](https://www.typescriptlang.org)                                                          |
| Build           | [Vite 7](https://vite.dev)                                                                            |
| Triển khai      | [Nitro](https://nitro.build) (Node.js server)                                                         |
| Giao diện       | [Tailwind CSS v4](https://tailwindcss.com) + [Shadcn UI](https://ui.shadcn.com)                       |
| Routing         | [TanStack Router](https://tanstack.com/router) (file-based, type-safe)                                |
| Dữ liệu         | [TanStack Query](https://tanstack.com/query)                                                          |
| Bảng            | [TanStack Table](https://tanstack.com/table)                                                          |
| Form            | [TanStack Form](https://tanstack.com/form) + [Zod](https://zod.dev)                                   |
| Biểu đồ         | [Recharts](https://recharts.org)                                                                      |
| Command palette | [kbar](https://kbar.vercel.app/)                                                                      |
| Lint / Format   | [OxLint](https://oxc.rs/docs/guide/usage/linter) / [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) |

## Cấu trúc thư mục

```plaintext
src/
├── routes/        # Route theo file của TanStack Router
├── components/    # Component dùng chung (ui, layout, themes, kbar)
├── features/      # Các module tính năng (api, components, schemas)
├── lib/           # Tiện ích lõi (api client, query client, parsers)
├── hooks/         # Custom hooks
├── config/        # Cấu hình điều hướng, infobar, bảng dữ liệu
├── styles/        # CSS toàn cục và theme
└── types/         # Kiểu TypeScript dùng chung
```

## Bắt đầu

Yêu cầu: [Bun](https://bun.sh) hoặc [Yarn](https://yarnpkg.com).

```bash
git clone <repository-url>
cd nhut-tung-dms-cms-frontend
cp .env.example .env
```

Cài đặt và chạy bằng Bun:

```bash
bun install
bun run dev
```

Hoặc bằng Yarn:

```bash
yarn install
yarn dev
```

### Biến môi trường

| Biến                  | Mô tả                    | Mặc định                |
| --------------------- | ------------------------ | ----------------------- |
| `VITE_API_BASE_URL`   | Địa chỉ API backend      | `http://localhost:3310` |
| `VITE_API_TIMEOUT_MS` | Timeout của request (ms) | `30000`                 |
| `VITE_PORT`           | Cổng chạy dev server     | `8080`                  |

### Lệnh thường dùng

| Bun                    | Yarn                | Tác dụng                    |
| ---------------------- | ------------------- | --------------------------- |
| `bun run dev`          | `yarn dev`          | Chạy môi trường phát triển  |
| `bun run build`        | `yarn build`        | Build production            |
| `bun run start`        | `yarn start`        | Chạy bản build bằng Node.js |
| `bun run typecheck`    | `yarn typecheck`    | Kiểm tra kiểu TypeScript    |
| `bun run lint`         | `yarn lint`         | Kiểm tra lint (OxLint)      |
| `bun run format`       | `yarn format`       | Định dạng code (Oxfmt)      |
| `bun run cms:contract` | `yarn cms:contract` | Kiểm tra hợp đồng API       |

## Triển khai

Ứng dụng build bằng Nitro ra `.output/`:

```bash
bun run build && bun run start
# hoặc
yarn build && yarn start
```

Repo có sẵn các file triển khai:

- `Dockerfile` để build image.
- `docker-compose.blue-green.yml` cho triển khai blue-green.
- `ecosystem.config.cjs` để chạy bằng PM2 (cổng 3112).
- Endpoint `/api/health` để kiểm tra tình trạng dịch vụ.
