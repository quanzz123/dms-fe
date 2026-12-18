// Tải file từ một đường dẫn: dùng thẻ <a> thay cho window.open để không bị chặn popup khi gọi sau một request
export function downloadFile(url: string, fileName?: string): void {
  const link = document.createElement('a');
  link.href = url;
  if (fileName) link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}
