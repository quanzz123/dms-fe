interface SettingsSectionProps {
  title: string;
  description?: string;
  /** Vùng hành động (nút) ở góc phải header */
  actions?: React.ReactNode;
  children: React.ReactNode;
}

// Khối nội dung dùng chung cho các tab cài đặt
export function SettingsSection({ title, description, actions, children }: SettingsSectionProps) {
  return (
    <section className='rounded-lg border border-border bg-card p-4'>
      {actions ? (
        <div className='flex items-center justify-between gap-3'>
          <h2 className='text-base font-semibold'>{title}</h2>
          <div className='flex items-center gap-2'>{actions}</div>
        </div>
      ) : (
        <h2 className='text-base font-semibold'>{title}</h2>
      )}
      {description && <p className='text-muted-foreground mt-1 text-sm'>{description}</p>}
      <div className='mt-4'>{children}</div>
    </section>
  );
}
