// Chuẩn hoá để so khớp khi tìm kiếm: bỏ dấu, không phân biệt hoa thường, gộp ký tự lặp liên tiếp
// ('Nguyễn Văn Thắng' -> 'nguyen van thang', 'gggg' -> 'g')
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(.)\1+/g, '$1');
}

// Chuỗi tìm kiếm khớp khi là phần đầu của tên hoặc phần đầu của một từ trong tên
export function matchesNamePrefix(name: string, keyword: string): boolean {
  const normalizedKeyword = normalizeSearchText(keyword);
  if (!normalizedKeyword) return true;
  // Thêm khoảng trắng đầu để từ khoá luôn phải khớp từ đầu một từ, không khớp giữa từ
  return ` ${normalizeSearchText(name)}`.includes(` ${normalizedKeyword}`);
}

// Bỏ dấu tiếng Việt, ví dụ: 'Áo Thun Nam' -> 'ao-thun-nam'
export function toSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
