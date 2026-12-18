import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [{ title: 'Giới thiệu' }]
  }),
  component: AboutPage
});

function AboutPage() {
  return (
    <div className='min-h-screen px-4 py-12 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-3xl'>
        <div className='mb-12 text-center'>
          <h1 className='text-foreground text-3xl font-bold sm:text-4xl'>Giới thiệu</h1>
          <p className='text-muted-foreground mt-4 text-lg'>Tổng quan về hệ thống quản trị</p>
        </div>
        <div className='space-y-8'>
          <section className='bg-card rounded-2xl border p-8 shadow-sm'>
            <h2 className='text-foreground mb-4 text-xl font-semibold'>Nhựt Tùng DMS</h2>
            <p className='text-muted-foreground text-lg leading-relaxed'>
              Nhựt Tùng DMS là hệ thống quản lý phân phối dành cho đội ngũ vận hành, tập trung vào
              quản lý khách hàng, nhân viên bán hàng và các quy trình nội bộ trong một giao diện
              thống nhất.
            </p>
          </section>
          <section className='bg-card rounded-2xl border p-8 shadow-sm'>
            <h2 className='text-foreground mb-4 text-xl font-semibold'>Mục tiêu vận hành</h2>
            <p className='text-muted-foreground text-lg leading-relaxed'>
              Hệ thống được thiết kế để giúp thao tác quản trị rõ ràng, giảm thời gian xử lý thủ
              công và đảm bảo dữ liệu được đồng bộ với API backend.
            </p>
          </section>
          <section className='bg-card rounded-2xl border p-8 shadow-sm'>
            <h2 className='text-foreground mb-4 text-xl font-semibold'>Quyền riêng tư dữ liệu</h2>
            <p className='text-muted-foreground text-lg leading-relaxed'>
              Chúng tôi coi trọng quyền riêng tư và bảo mật dữ liệu. Thông tin người dùng chỉ được
              xử lý cho các chức năng quản trị cần thiết và tuân theo các nguyên tắc bảo vệ dữ liệu
              phù hợp.
            </p>
          </section>
        </div>
        <div className='mt-12 text-center'>
          <p className='text-muted-foreground text-sm'>Nhựt Tùng DMS</p>
        </div>
      </div>
    </div>
  );
}
